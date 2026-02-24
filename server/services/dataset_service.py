from repositories.dataset_repository import DatasetRepository
from services.role_service import RoleService
from app.logger import get_logger

logger = get_logger(__name__)


class DatasetService:
    def __init__(self):
        self._repo = DatasetRepository()
        self._role_service = RoleService()

    def get_datasets_for_role(self, user_role: str) -> list[dict]:
        """Return dataset metadata visible to the given role."""
        all_datasets = self._repo.get_active_datasets()
        visible = []
        for ds in all_datasets:
            if RoleService.has_access(user_role, ds['REQUIRED_ROLE']):
                visible.append({
                    'datasetId': ds['DATASET_ID'],
                    'displayName': ds['DISPLAY_NAME'],
                    'description': ds['DESCRIPTION'],
                    'requiredRole': ds['REQUIRED_ROLE'],
                })
        return visible

    def get_dataset_data(self, dataset_id: str, user_role: str, page: int = 1, page_size: int = 100) -> dict:
        """Fetch paginated data for a dataset, enforcing RBAC."""
        ds = self._repo.get_dataset_by_id(dataset_id)
        if not ds:
            raise ValueError(f"Dataset not found: {dataset_id}")

        if not RoleService.has_access(user_role, ds['REQUIRED_ROLE']):
            raise PermissionError(f"Role '{user_role}' does not have access to dataset '{dataset_id}'")

        rows = self._repo.execute_dataset_query(ds['SOURCE_QUERY'])

        total_rows = len(rows)
        start = (page - 1) * page_size
        end = start + page_size
        page_rows = rows[start:end]

        columns = list(page_rows[0].keys()) if page_rows else []

        serialized = []
        for row in page_rows:
            serialized.append({k: _serialize_value(v) for k, v in row.items()})

        return {
            'datasetId': dataset_id,
            'displayName': ds['DISPLAY_NAME'],
            'columns': columns,
            'rows': serialized,
            'totalRows': total_rows,
            'page': page,
            'pageSize': page_size,
            'totalPages': max(1, -(-total_rows // page_size)),
        }

    def get_all_dataset_data(self, dataset_id: str, user_role: str) -> list[dict]:
        """Fetch all rows for CSV download, enforcing RBAC."""
        ds = self._repo.get_dataset_by_id(dataset_id)
        if not ds:
            raise ValueError(f"Dataset not found: {dataset_id}")

        if not RoleService.has_access(user_role, ds['REQUIRED_ROLE']):
            raise PermissionError(f"Role '{user_role}' does not have access to dataset '{dataset_id}'")

        rows = self._repo.execute_dataset_query(ds['SOURCE_QUERY'])
        return [{k: _serialize_value(v) for k, v in row.items()} for row in rows]

    def get_overview_metrics(self, user_role: str) -> dict:
        """Return summary metrics for the overview page (executive only)."""
        if not RoleService.has_access(user_role, 'executive'):
            raise PermissionError("Overview metrics require executive role")

        from app.snowflake_client import SnowflakeClient
        client = SnowflakeClient()

        summary = client.execute_query(
            "SELECT "
            "  SUM(REVENUE) AS TOTAL_REVENUE, "
            "  SUM(PROFIT) AS TOTAL_PROFIT, "
            "  SUM(UNITS_SOLD) AS TOTAL_UNITS, "
            "  COUNT(DISTINCT ORDER_DATE) AS WEEKS_OF_DATA, "
            "  ROUND(SUM(PROFIT) / NULLIF(SUM(REVENUE), 0) * 100, 1) AS PROFIT_MARGIN_PCT "
            "FROM DASHBOARD_POC.APP.SAMPLE_SALES_DATA",
            summary="overview summary metrics",
        )

        weekly = client.execute_query(
            "SELECT ORDER_DATE, SUM(REVENUE) AS REVENUE, SUM(PROFIT) AS PROFIT, SUM(UNITS_SOLD) AS UNITS "
            "FROM DASHBOARD_POC.APP.SAMPLE_SALES_DATA "
            "GROUP BY ORDER_DATE ORDER BY ORDER_DATE",
            summary="overview weekly trend",
        )

        metrics = summary[0] if summary else {}

        return {
            'totalRevenue': _serialize_value(metrics.get('TOTAL_REVENUE', 0)),
            'totalProfit': _serialize_value(metrics.get('TOTAL_PROFIT', 0)),
            'totalUnits': _serialize_value(metrics.get('TOTAL_UNITS', 0)),
            'weeksOfData': _serialize_value(metrics.get('WEEKS_OF_DATA', 0)),
            'profitMarginPct': _serialize_value(metrics.get('PROFIT_MARGIN_PCT', 0)),
            'weeklyTrend': [
                {
                    'date': str(row['ORDER_DATE']),
                    'revenue': _serialize_value(row['REVENUE']),
                    'profit': _serialize_value(row['PROFIT']),
                    'units': _serialize_value(row['UNITS']),
                }
                for row in weekly
            ],
        }


def _serialize_value(v):
    """Convert Snowflake types (Decimal, date, etc.) to JSON-safe primitives."""
    import decimal
    import datetime

    if isinstance(v, decimal.Decimal):
        return float(v)
    if isinstance(v, (datetime.date, datetime.datetime)):
        return str(v)
    return v
