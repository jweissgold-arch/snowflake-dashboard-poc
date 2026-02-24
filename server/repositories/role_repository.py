from app.snowflake_client import SnowflakeClient
from app.logger import get_logger

logger = get_logger(__name__)


class RoleRepository:
    def __init__(self):
        self._client = SnowflakeClient()

    def get_role_for_user(self, username: str) -> str | None:
        """Look up the app role for a Snowflake username. Returns None if not found."""
        rows = self._client.execute_query(
            "SELECT ROLE FROM USER_ROLES WHERE UPPER(USERNAME) = UPPER(%s)",
            params=(username,),
            summary=f"get role for {username}",
        )
        if rows:
            return rows[0]["ROLE"]
        return None
