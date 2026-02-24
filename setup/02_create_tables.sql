-- =============================================================================
-- 02: Application Tables
-- Run this against DASHBOARD_POC.APP
-- =============================================================================

USE DATABASE DASHBOARD_POC;
USE SCHEMA APP;

-- Maps Snowflake usernames to application-level roles
CREATE TABLE IF NOT EXISTS USER_ROLES (
    USERNAME        VARCHAR NOT NULL PRIMARY KEY,
    ROLE            VARCHAR NOT NULL DEFAULT 'analyst',  -- 'executive' | 'analyst'
    CREATED_AT      TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

-- Configurable datasets exposed by the dashboard
CREATE TABLE IF NOT EXISTS DASHBOARD_DATASETS (
    DATASET_ID      VARCHAR NOT NULL PRIMARY KEY,
    DISPLAY_NAME    VARCHAR NOT NULL,
    DESCRIPTION     VARCHAR,
    SOURCE_QUERY    VARCHAR NOT NULL,       -- SQL query to fetch the data
    REQUIRED_ROLE   VARCHAR DEFAULT 'analyst',  -- minimum role: 'analyst' or 'executive'
    SORT_ORDER      INTEGER DEFAULT 0,
    IS_ACTIVE       BOOLEAN DEFAULT TRUE,
    CREATED_AT      TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP()
);

-- Sample data table for the demo
CREATE TABLE IF NOT EXISTS SAMPLE_SALES_DATA (
    ORDER_DATE      DATE NOT NULL,
    REGION          VARCHAR NOT NULL,
    PRODUCT_CATEGORY VARCHAR NOT NULL,
    PRODUCT_NAME    VARCHAR NOT NULL,
    UNITS_SOLD      INTEGER NOT NULL,
    REVENUE         NUMBER(12,2) NOT NULL,
    COST            NUMBER(12,2) NOT NULL,
    PROFIT          NUMBER(12,2) NOT NULL
);
