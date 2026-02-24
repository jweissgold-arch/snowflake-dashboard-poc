"""
Socket.IO Server Setup and Event Handlers
Transport layer ONLY -- no business logic.

Architecture:
    Socket.IO handlers (this file)
           |
    Services (business logic + RBAC)
           |
    Repositories (data access)
"""
import sys
import time
import functools
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from flask_socketio import SocketIO, emit
from flask import request

from .config import get_config, Config
from .logger import get_logger

logger = get_logger(__name__)

config = get_config()
socketio = SocketIO(
    cors_allowed_origins=config.CORS_ORIGINS,
    async_mode='threading',
    logger=False,
    engineio_logger=False,
)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def log_route(route_name):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            start_time = time.time()
            logger.info("Route called: %s", route_name)
            try:
                result = func(*args, **kwargs)
                elapsed_ms = (time.time() - start_time) * 1000
                logger.info("Route returned: %s [%.0f ms]", route_name, elapsed_ms)
                return result
            except Exception as e:
                elapsed_ms = (time.time() - start_time) * 1000
                logger.error("Route error: %s [%.0f ms]: %s", route_name, elapsed_ms, e, exc_info=True)
                raise
        return wrapper
    return decorator


def init_socketio(app):
    socketio.init_app(app)
    return socketio


# ---------------------------------------------------------------------------
# Lazy-loaded services
# ---------------------------------------------------------------------------

_role_service = None
_dataset_service = None
_csv_service = None


def get_role_service():
    global _role_service
    if _role_service is None:
        from services.role_service import RoleService
        _role_service = RoleService()
    return _role_service


def get_dataset_service():
    global _dataset_service
    if _dataset_service is None:
        from services.dataset_service import DatasetService
        _dataset_service = DatasetService()
    return _dataset_service


def get_csv_service():
    global _csv_service
    if _csv_service is None:
        from services.csv_service import CsvService
        _csv_service = CsvService()
    return _csv_service


# ---------------------------------------------------------------------------
# User / role resolution
# ---------------------------------------------------------------------------

def get_current_user() -> str:
    if Config.IS_SNOWFLAKE_DEPLOYMENT:
        user = request.headers.get(Config.SNOWFLAKE_USER_HEADER)
        if user:
            return user
        if Config.SNOWFLAKE_USER:
            return Config.SNOWFLAKE_USER
        return 'Unknown User'
    else:
        if Config.SNOWFLAKE_USER:
            return Config.SNOWFLAKE_USER
        return Config.LOCAL_USER_PLACEHOLDER


def resolve_user_role(username: str) -> str:
    if Config.USE_MOCK_DATA:
        return 'executive'
    try:
        return get_role_service().resolve_role(username)
    except Exception as e:
        logger.warning("Failed to resolve role for %s, defaulting to analyst: %s", username, e)
        return 'analyst'


# ---------------------------------------------------------------------------
# Socket.IO Event Handlers
# ---------------------------------------------------------------------------

@socketio.on('connect')
@log_route('connect')
def handle_connect(*args, **kwargs):
    user = get_current_user()
    role = resolve_user_role(user)
    logger.info("User connected: %s (role=%s)", user, role)
    emit('server:connected', {
        'version': config.VERSION,
        'environment': config.ENVIRONMENT,
        'message': 'Connected',
        'user': user,
        'role': role,
    })


@socketio.on('disconnect')
@log_route('disconnect')
def handle_disconnect(*args, **kwargs):
    pass


@socketio.on('client:request_datasets')
@log_route('request_datasets')
def handle_request_datasets(*args, **kwargs):
    """Return dataset metadata filtered by the caller's role."""
    try:
        user = get_current_user()
        role = resolve_user_role(user)

        if Config.USE_MOCK_DATA:
            emit('server:datasets', _mock_datasets(role))
            return

        datasets = get_dataset_service().get_datasets_for_role(role)
        emit('server:datasets', datasets)
    except Exception as e:
        logger.error("Error in request_datasets: %s", e, exc_info=True)
        emit('server:error', {'event': 'datasets', 'error': str(e)})


@socketio.on('client:request_dataset_data')
@log_route('request_dataset_data')
def handle_request_dataset_data(payload=None):
    """Return paginated rows for a specific dataset."""
    try:
        user = get_current_user()
        role = resolve_user_role(user)
        dataset_id = (payload or {}).get('dataset_id')
        page = int((payload or {}).get('page', 1))
        page_size = int((payload or {}).get('page_size', 100))

        if not dataset_id:
            emit('server:error', {'event': 'dataset_data', 'error': 'Missing dataset_id'})
            return

        if Config.USE_MOCK_DATA:
            emit('server:dataset_data', _mock_dataset_data(dataset_id, page, page_size))
            return

        data = get_dataset_service().get_dataset_data(dataset_id, role, page, page_size)
        emit('server:dataset_data', data)
    except PermissionError as e:
        emit('server:error', {'event': 'dataset_data', 'error': str(e)})
    except Exception as e:
        logger.error("Error in request_dataset_data: %s", e, exc_info=True)
        emit('server:error', {'event': 'dataset_data', 'error': str(e)})


@socketio.on('client:request_csv_download')
@log_route('request_csv_download')
def handle_request_csv_download(payload=None):
    """Generate and return CSV data for a dataset."""
    try:
        user = get_current_user()
        role = resolve_user_role(user)
        dataset_id = (payload or {}).get('dataset_id')

        if not dataset_id:
            emit('server:error', {'event': 'csv_download', 'error': 'Missing dataset_id'})
            return

        if Config.USE_MOCK_DATA:
            emit('server:csv_download_data', _mock_csv(dataset_id))
            return

        rows = get_dataset_service().get_all_dataset_data(dataset_id, role)
        csv_data = get_csv_service().rows_to_csv(rows)
        emit('server:csv_download_data', {
            'dataset_id': dataset_id,
            'csv_data': csv_data,
        })
    except PermissionError as e:
        emit('server:error', {'event': 'csv_download', 'error': str(e)})
    except Exception as e:
        logger.error("Error in request_csv_download: %s", e, exc_info=True)
        emit('server:error', {'event': 'csv_download', 'error': str(e)})


@socketio.on('client:request_overview')
@log_route('request_overview')
def handle_request_overview(*args, **kwargs):
    """Return overview metrics (executive only)."""
    try:
        user = get_current_user()
        role = resolve_user_role(user)

        if Config.USE_MOCK_DATA:
            emit('server:overview_data', _mock_overview())
            return

        data = get_dataset_service().get_overview_metrics(role)
        emit('server:overview_data', data)
    except PermissionError as e:
        emit('server:error', {'event': 'overview', 'error': str(e)})
    except Exception as e:
        logger.error("Error in request_overview: %s", e, exc_info=True)
        emit('server:error', {'event': 'overview', 'error': str(e)})


# ---------------------------------------------------------------------------
# Mock data helpers (USE_MOCK_DATA=true)
# ---------------------------------------------------------------------------

def _mock_datasets(role: str) -> list[dict]:
    from services.role_service import RoleService
    all_ds = [
        {'datasetId': 'sales_summary', 'displayName': 'Sales Summary', 'description': 'Weekly sales aggregated by region and category.', 'requiredRole': 'analyst'},
        {'datasetId': 'sales_detail', 'displayName': 'Sales Detail', 'description': 'Detailed product-level sales data.', 'requiredRole': 'analyst'},
        {'datasetId': 'regional_performance', 'displayName': 'Regional Performance', 'description': 'Revenue and profit margins by region.', 'requiredRole': 'executive'},
        {'datasetId': 'product_rankings', 'displayName': 'Product Rankings', 'description': 'Products ranked by total revenue.', 'requiredRole': 'executive'},
    ]
    return [d for d in all_ds if RoleService.has_access(role, d['requiredRole'])]


def _mock_dataset_data(dataset_id: str, page: int, page_size: int) -> dict:
    sample_rows = [
        {'ORDER_DATE': '2025-01-06', 'REGION': 'North America', 'PRODUCT_CATEGORY': 'Electronics', 'UNITS_SOLD': 120, 'REVENUE': 5988.00, 'PROFIT': 2388.00},
        {'ORDER_DATE': '2025-01-06', 'REGION': 'Europe', 'PRODUCT_CATEGORY': 'Electronics', 'UNITS_SOLD': 98, 'REVENUE': 4890.20, 'PROFIT': 1950.20},
        {'ORDER_DATE': '2025-01-06', 'REGION': 'APAC', 'PRODUCT_CATEGORY': 'Electronics', 'UNITS_SOLD': 150, 'REVENUE': 7485.00, 'PROFIT': 2985.00},
        {'ORDER_DATE': '2025-01-13', 'REGION': 'North America', 'PRODUCT_CATEGORY': 'Home & Kitchen', 'UNITS_SOLD': 52, 'REVENUE': 7793.40, 'PROFIT': 3113.40},
        {'ORDER_DATE': '2025-01-13', 'REGION': 'Europe', 'PRODUCT_CATEGORY': 'Home & Kitchen', 'UNITS_SOLD': 38, 'REVENUE': 5694.30, 'PROFIT': 2274.30},
        {'ORDER_DATE': '2025-01-20', 'REGION': 'APAC', 'PRODUCT_CATEGORY': 'Electronics', 'UNITS_SOLD': 142, 'REVENUE': 7087.80, 'PROFIT': 2827.80},
        {'ORDER_DATE': '2025-01-27', 'REGION': 'North America', 'PRODUCT_CATEGORY': 'Home & Kitchen', 'UNITS_SOLD': 35, 'REVENUE': 10499.65, 'PROFIT': 3499.65},
        {'ORDER_DATE': '2025-02-03', 'REGION': 'APAC', 'PRODUCT_CATEGORY': 'Home & Kitchen', 'UNITS_SOLD': 38, 'REVENUE': 11399.62, 'PROFIT': 3799.62},
    ]
    total = len(sample_rows)
    start = (page - 1) * page_size
    end = start + page_size
    sliced = sample_rows[start:end]
    return {
        'datasetId': dataset_id,
        'displayName': dataset_id.replace('_', ' ').title(),
        'columns': list(sample_rows[0].keys()),
        'rows': sliced,
        'totalRows': total,
        'page': page,
        'pageSize': page_size,
        'totalPages': max(1, -(-total // page_size)),
    }


def _mock_csv(dataset_id: str) -> dict:
    data = _mock_dataset_data(dataset_id, 1, 1000)
    from services.csv_service import CsvService
    csv_data = CsvService.rows_to_csv(data['rows'])
    return {'dataset_id': dataset_id, 'csv_data': csv_data}


def _mock_overview() -> dict:
    return {
        'totalRevenue': 284502.79,
        'totalProfit': 113450.31,
        'totalUnits': 5412,
        'weeksOfData': 8,
        'profitMarginPct': 39.9,
        'weeklyTrend': [
            {'date': '2025-01-06', 'revenue': 42851.02, 'profit': 17186.02, 'units': 621},
            {'date': '2025-01-13', 'revenue': 44951.85, 'profit': 17821.15, 'units': 695},
            {'date': '2025-01-20', 'revenue': 41432.60, 'profit': 16537.60, 'units': 593},
            {'date': '2025-01-27', 'revenue': 43305.03, 'profit': 17005.03, 'units': 552},
            {'date': '2025-02-03', 'revenue': 49730.97, 'profit': 19855.97, 'units': 648},
            {'date': '2025-02-10', 'revenue': 43332.15, 'profit': 18041.65, 'units': 594},
            {'date': '2025-02-17', 'revenue': 49192.65, 'profit': 19362.15, 'units': 682},
            {'date': '2025-02-24', 'revenue': 44903.76, 'profit': 17638.76, 'units': 529},
        ],
    }
