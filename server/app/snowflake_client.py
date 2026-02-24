import os
import time
import snowflake.connector
from .config import Config
from .logger import get_logger

logger = get_logger(__name__)


class SnowflakeClient:
    """Singleton client for Snowflake connections."""
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(SnowflakeClient, cls).__new__(cls)
        return cls._instance

    def get_login_token(self):
        token_path = '/snowflake/session/token'
        if not os.path.exists(token_path):
            return None
        with open(token_path, 'r') as f:
            return f.read().strip()

    def get_connection_params(self):
        spcs_token = self.get_login_token()

        if spcs_token:
            params = {
                "account": Config.SNOWFLAKE_ACCOUNT,
                "host": Config.SNOWFLAKE_HOST,
                "authenticator": "oauth",
                "token": spcs_token,
                "warehouse": Config.SNOWFLAKE_WAREHOUSE,
                "database": Config.SNOWFLAKE_DATABASE,
                "schema": Config.SNOWFLAKE_SCHEMA,
            }
        elif Config.SNOWFLAKE_USER and Config.SNOWFLAKE_PASSWORD:
            params = {
                "account": Config.SNOWFLAKE_ACCOUNT,
                "user": Config.SNOWFLAKE_USER,
                "password": Config.SNOWFLAKE_PASSWORD,
                "warehouse": Config.SNOWFLAKE_WAREHOUSE,
                "database": Config.SNOWFLAKE_DATABASE,
                "schema": Config.SNOWFLAKE_SCHEMA,
            }
            if Config.SNOWFLAKE_HOST:
                params["host"] = Config.SNOWFLAKE_HOST
            if Config.SNOWFLAKE_ROLE:
                params["role"] = Config.SNOWFLAKE_ROLE
        else:
            raise Exception(
                "SnowflakeClient: No authentication configuration available. "
                "Set SNOWFLAKE_USER and SNOWFLAKE_PASSWORD for local testing, "
                "or ensure /snowflake/session/token exists for SPCS deployment."
            )

        return {k: v for k, v in params.items() if v is not None}

    def get_connection(self):
        connection_params = self.get_connection_params()
        try:
            return snowflake.connector.connect(**connection_params)
        except Exception as e:
            logger.error("Error connecting to Snowflake: %s", e, exc_info=True)
            raise e

    def execute_query(self, query, params=None, summary=None):
        query_description = summary or query.strip()[:50].replace('\n', ' ')
        logger.info("Executing query: %s...", query_description)

        start_time = time.time()
        conn = self.get_connection()
        try:
            cursor = conn.cursor(snowflake.connector.DictCursor)
            try:
                cursor.execute(query, params)
                results = cursor.fetchall()
                elapsed_ms = (time.time() - start_time) * 1000
                logger.info("Query returned %d rows [%.0f ms]", len(results), elapsed_ms)
                return results
            finally:
                cursor.close()
        finally:
            conn.close()
