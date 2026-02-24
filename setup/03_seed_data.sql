-- =============================================================================
-- 03: Seed Data
-- Populates demo sales data and default dataset configuration.
-- =============================================================================

USE DATABASE DASHBOARD_POC;
USE SCHEMA APP;

-- ---------------------------------------------------------------------------
-- Seed USER_ROLES (add your Snowflake username here)
-- ---------------------------------------------------------------------------
-- Replace 'YOUR_ADMIN_USER' with your actual Snowflake username
INSERT INTO USER_ROLES (USERNAME, ROLE) VALUES
    ('YOUR_ADMIN_USER', 'executive');

-- Any user not in this table defaults to 'analyst' on the server side.

-- ---------------------------------------------------------------------------
-- Seed SAMPLE_SALES_DATA
-- ---------------------------------------------------------------------------
TRUNCATE TABLE IF EXISTS SAMPLE_SALES_DATA;

INSERT INTO SAMPLE_SALES_DATA (ORDER_DATE, REGION, PRODUCT_CATEGORY, PRODUCT_NAME, UNITS_SOLD, REVENUE, COST, PROFIT) VALUES
    ('2025-01-06', 'North America', 'Electronics', 'Wireless Headphones', 120, 5988.00, 3600.00, 2388.00),
    ('2025-01-06', 'North America', 'Electronics', 'USB-C Hub', 85, 2542.50, 1275.00, 1267.50),
    ('2025-01-06', 'North America', 'Home & Kitchen', 'Air Purifier', 45, 6745.50, 4050.00, 2695.50),
    ('2025-01-06', 'Europe', 'Electronics', 'Wireless Headphones', 98, 4890.20, 2940.00, 1950.20),
    ('2025-01-06', 'Europe', 'Electronics', 'USB-C Hub', 62, 1854.60, 930.00, 924.60),
    ('2025-01-06', 'Europe', 'Home & Kitchen', 'Air Purifier', 33, 4945.50, 2970.00, 1975.50),
    ('2025-01-06', 'APAC', 'Electronics', 'Wireless Headphones', 150, 7485.00, 4500.00, 2985.00),
    ('2025-01-06', 'APAC', 'Home & Kitchen', 'Robot Vacuum', 28, 8399.72, 5600.00, 2799.72),
    ('2025-01-13', 'North America', 'Electronics', 'Wireless Headphones', 135, 6739.65, 4050.00, 2689.65),
    ('2025-01-13', 'North America', 'Electronics', 'USB-C Hub', 92, 2751.60, 1380.00, 1371.60),
    ('2025-01-13', 'North America', 'Home & Kitchen', 'Air Purifier', 52, 7793.40, 4680.00, 3113.40),
    ('2025-01-13', 'North America', 'Home & Kitchen', 'Robot Vacuum', 30, 8999.70, 6000.00, 2999.70),
    ('2025-01-13', 'Europe', 'Electronics', 'Wireless Headphones', 105, 5239.50, 3150.00, 2089.50),
    ('2025-01-13', 'Europe', 'Home & Kitchen', 'Air Purifier', 38, 5694.30, 3420.00, 2274.30),
    ('2025-01-13', 'APAC', 'Electronics', 'Wireless Headphones', 165, 8233.50, 4950.00, 3283.50),
    ('2025-01-13', 'APAC', 'Electronics', 'USB-C Hub', 78, 2332.20, 1170.00, 1162.20),
    ('2025-01-20', 'North America', 'Electronics', 'Wireless Headphones', 128, 6389.12, 3840.00, 2549.12),
    ('2025-01-20', 'North America', 'Electronics', 'USB-C Hub', 88, 2631.60, 1320.00, 1311.60),
    ('2025-01-20', 'North America', 'Home & Kitchen', 'Air Purifier', 48, 7192.80, 4320.00, 2872.80),
    ('2025-01-20', 'Europe', 'Electronics', 'Wireless Headphones', 110, 5489.00, 3300.00, 2189.00),
    ('2025-01-20', 'Europe', 'Home & Kitchen', 'Robot Vacuum', 22, 6599.78, 4400.00, 2199.78),
    ('2025-01-20', 'APAC', 'Electronics', 'Wireless Headphones', 142, 7087.80, 4260.00, 2827.80),
    ('2025-01-20', 'APAC', 'Home & Kitchen', 'Air Purifier', 55, 8239.50, 4950.00, 3289.50),
    ('2025-01-27', 'North America', 'Electronics', 'Wireless Headphones', 140, 6990.20, 4200.00, 2790.20),
    ('2025-01-27', 'North America', 'Home & Kitchen', 'Robot Vacuum', 35, 10499.65, 7000.00, 3499.65),
    ('2025-01-27', 'Europe', 'Electronics', 'Wireless Headphones', 115, 5738.50, 3450.00, 2288.50),
    ('2025-01-27', 'Europe', 'Electronics', 'USB-C Hub', 70, 2093.00, 1050.00, 1043.00),
    ('2025-01-27', 'APAC', 'Electronics', 'Wireless Headphones', 160, 7984.00, 4800.00, 3184.00),
    ('2025-01-27', 'APAC', 'Home & Kitchen', 'Robot Vacuum', 32, 9599.68, 6400.00, 3199.68),
    ('2025-02-03', 'North America', 'Electronics', 'Wireless Headphones', 145, 7235.05, 4350.00, 2885.05),
    ('2025-02-03', 'North America', 'Electronics', 'USB-C Hub', 95, 2840.50, 1425.00, 1415.50),
    ('2025-02-03', 'North America', 'Home & Kitchen', 'Air Purifier', 58, 8691.30, 5220.00, 3471.30),
    ('2025-02-03', 'Europe', 'Electronics', 'Wireless Headphones', 120, 5988.00, 3600.00, 2388.00),
    ('2025-02-03', 'Europe', 'Home & Kitchen', 'Air Purifier', 42, 6293.10, 3780.00, 2513.10),
    ('2025-02-03', 'APAC', 'Electronics', 'Wireless Headphones', 170, 8483.00, 5100.00, 3383.00),
    ('2025-02-03', 'APAC', 'Home & Kitchen', 'Robot Vacuum', 38, 11399.62, 7600.00, 3799.62),
    ('2025-02-10', 'North America', 'Electronics', 'Wireless Headphones', 132, 6590.28, 3960.00, 2630.28),
    ('2025-02-10', 'North America', 'Home & Kitchen', 'Air Purifier', 50, 7492.50, 4500.00, 2992.50),
    ('2025-02-10', 'North America', 'Home & Kitchen', 'Robot Vacuum', 33, 9899.67, 6600.00, 3299.67),
    ('2025-02-10', 'Europe', 'Electronics', 'Wireless Headphones', 108, 5389.20, 3240.00, 2149.20),
    ('2025-02-10', 'Europe', 'Electronics', 'USB-C Hub', 68, 2033.20, 1020.00, 1013.20),
    ('2025-02-10', 'APAC', 'Electronics', 'Wireless Headphones', 155, 7734.50, 4650.00, 3084.50),
    ('2025-02-10', 'APAC', 'Home & Kitchen', 'Air Purifier', 48, 7192.80, 4320.00, 2872.80),
    ('2025-02-17', 'North America', 'Electronics', 'Wireless Headphones', 150, 7489.50, 4500.00, 2989.50),
    ('2025-02-17', 'North America', 'Electronics', 'USB-C Hub', 100, 2990.00, 1500.00, 1490.00),
    ('2025-02-17', 'North America', 'Home & Kitchen', 'Air Purifier', 55, 8239.50, 4950.00, 3289.50),
    ('2025-02-17', 'Europe', 'Electronics', 'Wireless Headphones', 125, 6237.50, 3750.00, 2487.50),
    ('2025-02-17', 'Europe', 'Home & Kitchen', 'Robot Vacuum', 25, 7499.75, 5000.00, 2499.75),
    ('2025-02-17', 'APAC', 'Electronics', 'Wireless Headphones', 175, 8732.50, 5250.00, 3482.50),
    ('2025-02-17', 'APAC', 'Home & Kitchen', 'Air Purifier', 52, 7793.40, 4680.00, 3113.40),
    ('2025-02-24', 'North America', 'Electronics', 'Wireless Headphones', 138, 6889.62, 4140.00, 2749.62),
    ('2025-02-24', 'North America', 'Home & Kitchen', 'Robot Vacuum', 36, 10799.64, 7200.00, 3599.64),
    ('2025-02-24', 'Europe', 'Electronics', 'Wireless Headphones', 118, 5888.20, 3540.00, 2348.20),
    ('2025-02-24', 'Europe', 'Electronics', 'USB-C Hub', 75, 2242.50, 1125.00, 1117.50),
    ('2025-02-24', 'APAC', 'Electronics', 'Wireless Headphones', 162, 8083.80, 4860.00, 3223.80),
    ('2025-02-24', 'APAC', 'Home & Kitchen', 'Robot Vacuum', 40, 11999.60, 8000.00, 3999.60);

-- ---------------------------------------------------------------------------
-- Seed DASHBOARD_DATASETS
-- ---------------------------------------------------------------------------
TRUNCATE TABLE IF EXISTS DASHBOARD_DATASETS;

INSERT INTO DASHBOARD_DATASETS (DATASET_ID, DISPLAY_NAME, DESCRIPTION, SOURCE_QUERY, REQUIRED_ROLE, SORT_ORDER, IS_ACTIVE) VALUES
    (
        'sales_summary',
        'Sales Summary',
        'Weekly sales aggregated by region and product category.',
        'SELECT ORDER_DATE, REGION, PRODUCT_CATEGORY, SUM(UNITS_SOLD) AS TOTAL_UNITS, SUM(REVENUE) AS TOTAL_REVENUE, SUM(PROFIT) AS TOTAL_PROFIT FROM DASHBOARD_POC.APP.SAMPLE_SALES_DATA GROUP BY ORDER_DATE, REGION, PRODUCT_CATEGORY ORDER BY ORDER_DATE DESC, REGION, PRODUCT_CATEGORY',
        'analyst',
        1,
        TRUE
    ),
    (
        'sales_detail',
        'Sales Detail',
        'Detailed sales data at the product level with cost and profit.',
        'SELECT * FROM DASHBOARD_POC.APP.SAMPLE_SALES_DATA ORDER BY ORDER_DATE DESC, REGION, PRODUCT_CATEGORY, PRODUCT_NAME',
        'analyst',
        2,
        TRUE
    ),
    (
        'regional_performance',
        'Regional Performance',
        'Revenue and profit margins by region. Executive-only dataset.',
        'SELECT REGION, SUM(REVENUE) AS TOTAL_REVENUE, SUM(PROFIT) AS TOTAL_PROFIT, ROUND(SUM(PROFIT) / NULLIF(SUM(REVENUE), 0) * 100, 1) AS PROFIT_MARGIN_PCT, SUM(UNITS_SOLD) AS TOTAL_UNITS FROM DASHBOARD_POC.APP.SAMPLE_SALES_DATA GROUP BY REGION ORDER BY TOTAL_REVENUE DESC',
        'executive',
        3,
        TRUE
    ),
    (
        'product_rankings',
        'Product Rankings',
        'Products ranked by total revenue. Executive-only dataset.',
        'SELECT PRODUCT_NAME, PRODUCT_CATEGORY, SUM(UNITS_SOLD) AS TOTAL_UNITS, SUM(REVENUE) AS TOTAL_REVENUE, SUM(PROFIT) AS TOTAL_PROFIT, ROUND(SUM(PROFIT) / NULLIF(SUM(REVENUE), 0) * 100, 1) AS PROFIT_MARGIN_PCT FROM DASHBOARD_POC.APP.SAMPLE_SALES_DATA GROUP BY PRODUCT_NAME, PRODUCT_CATEGORY ORDER BY TOTAL_REVENUE DESC',
        'executive',
        4,
        TRUE
    );
