from app.snowflake_client import SnowflakeClient
from app.logger import get_logger

logger = get_logger(__name__)


class DatasetRepository:
    def __init__(self):
        self._client = SnowflakeClient()

    def get_active_datasets(self) -> list[dict]:
        """Return all active dataset definitions ordered by SORT_ORDER."""
        return self._client.execute_query(
            "SELECT DATASET_ID, DISPLAY_NAME, DESCRIPTION, SOURCE_QUERY, REQUIRED_ROLE, SORT_ORDER "
            "FROM DASHBOARD_DATASETS WHERE IS_ACTIVE = TRUE ORDER BY SORT_ORDER",
            summary="fetch active datasets",
        )

    def get_dataset_by_id(self, dataset_id: str) -> dict | None:
        rows = self._client.execute_query(
            "SELECT DATASET_ID, DISPLAY_NAME, DESCRIPTION, SOURCE_QUERY, REQUIRED_ROLE "
            "FROM DASHBOARD_DATASETS WHERE DATASET_ID = %s AND IS_ACTIVE = TRUE",
            params=(dataset_id,),
            summary=f"fetch dataset {dataset_id}",
        )
        return rows[0] if rows else None

    def execute_dataset_query(self, source_query: str, limit: int = 5000) -> list[dict]:
        """Execute the dataset's source query and return results."""
        wrapped = f"SELECT * FROM ({source_query}) AS q LIMIT {limit}"
        return self._client.execute_query(wrapped, summary="execute dataset query")
