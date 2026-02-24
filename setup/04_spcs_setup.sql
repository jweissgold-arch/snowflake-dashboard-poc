-- =============================================================================
-- 04: Snowpark Container Services (SPCS) Setup
-- Run this as ACCOUNTADMIN or a role with the necessary privileges.
-- Replace placeholder values (YOUR_ACCOUNT, etc.) before running.
-- =============================================================================

USE DATABASE DASHBOARD_POC;
USE SCHEMA APP;

-- ---------------------------------------------------------------------------
-- 1. Create an image repository to store the Docker image
-- ---------------------------------------------------------------------------
CREATE IMAGE REPOSITORY IF NOT EXISTS DASHBOARD_POC.APP.APP_REPO;

-- View the repository URL (you'll need this for docker push)
SHOW IMAGE REPOSITORIES IN SCHEMA DASHBOARD_POC.APP;
-- The REPOSITORY_URL column gives you: <account>.registry.snowflakecomputing.com/dashboard_poc/app/app_repo

-- ---------------------------------------------------------------------------
-- 2. Create a compute pool for the container
-- ---------------------------------------------------------------------------
CREATE COMPUTE POOL IF NOT EXISTS DASHBOARD_POOL
    MIN_NODES = 1
    MAX_NODES = 1
    INSTANCE_FAMILY = CPU_X64_XS
    AUTO_SUSPEND_SECS = 300
    AUTO_RESUME = TRUE;

-- Grant usage on the compute pool to the app role
GRANT USAGE ON COMPUTE POOL DASHBOARD_POOL TO ROLE DASHBOARD_APP_ROLE;

-- ---------------------------------------------------------------------------
-- 3. Create a stage to hold the service spec (snowday.yaml)
-- ---------------------------------------------------------------------------
CREATE STAGE IF NOT EXISTS DASHBOARD_POC.APP.SPCS_STAGE
    DIRECTORY = (ENABLE = TRUE)
    ENCRYPTION = (TYPE = 'SNOWFLAKE_SSE');

-- Upload snowday.yaml to this stage:
-- PUT file://path/to/snowday.yaml @DASHBOARD_POC.APP.SPCS_STAGE AUTO_COMPRESS=FALSE OVERWRITE=TRUE;

-- ---------------------------------------------------------------------------
-- 4. Create the SPCS service
-- ---------------------------------------------------------------------------
-- Before running this, ensure:
--   a) The Docker image has been built and pushed to the image repository
--   b) The snowday.yaml has been uploaded to the stage
--
-- CREATE SERVICE DASHBOARD_POC.APP.DASHBOARD_APP
--     IN COMPUTE POOL DASHBOARD_POOL
--     FROM @DASHBOARD_POC.APP.SPCS_STAGE
--     SPECIFICATION_FILE = 'snowday.yaml'
--     MIN_INSTANCES = 1
--     MAX_INSTANCES = 1;

-- ---------------------------------------------------------------------------
-- 5. Grant access to the service endpoint
-- ---------------------------------------------------------------------------
-- GRANT USAGE ON SERVICE DASHBOARD_POC.APP.DASHBOARD_APP TO ROLE DASHBOARD_APP_ROLE;

-- ---------------------------------------------------------------------------
-- 6. Check service status
-- ---------------------------------------------------------------------------
-- SHOW SERVICES IN SCHEMA DASHBOARD_POC.APP;
-- SELECT SYSTEM$GET_SERVICE_STATUS('DASHBOARD_POC.APP.DASHBOARD_APP');
-- SELECT SYSTEM$GET_SERVICE_LOGS('DASHBOARD_POC.APP.DASHBOARD_APP', 0, 'dashboard-ui', 100);
