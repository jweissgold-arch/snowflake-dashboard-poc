-- =============================================================================
-- 01: Database, Schema, and Warehouse Setup
-- Run this as ACCOUNTADMIN or a role with CREATE DATABASE privileges.
-- =============================================================================

-- Create the database
CREATE DATABASE IF NOT EXISTS DASHBOARD_POC;

-- Create the application schema
CREATE SCHEMA IF NOT EXISTS DASHBOARD_POC.APP;

-- Create a warehouse for the app (XS is sufficient for a lightweight dashboard)
CREATE WAREHOUSE IF NOT EXISTS DASHBOARD_WH
    WAREHOUSE_SIZE = 'X-SMALL'
    AUTO_SUSPEND = 60
    AUTO_RESUME = TRUE
    INITIALLY_SUSPENDED = TRUE;

-- Create a role for the application
CREATE ROLE IF NOT EXISTS DASHBOARD_APP_ROLE;

-- Grant privileges to the app role
GRANT USAGE ON DATABASE DASHBOARD_POC TO ROLE DASHBOARD_APP_ROLE;
GRANT USAGE ON SCHEMA DASHBOARD_POC.APP TO ROLE DASHBOARD_APP_ROLE;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA DASHBOARD_POC.APP TO ROLE DASHBOARD_APP_ROLE;
GRANT ALL PRIVILEGES ON FUTURE TABLES IN SCHEMA DASHBOARD_POC.APP TO ROLE DASHBOARD_APP_ROLE;
GRANT USAGE ON WAREHOUSE DASHBOARD_WH TO ROLE DASHBOARD_APP_ROLE;

-- Grant the app role to your user (replace YOUR_USERNAME)
-- GRANT ROLE DASHBOARD_APP_ROLE TO USER YOUR_USERNAME;
