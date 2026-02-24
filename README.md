# Snowflake Dashboard POC

A lightweight dashboard application hosted on Snowflake via Snowpark Container Services (SPCS). Built with React + Flask, it provides configurable dataset browsing, CSV download, and role-based access control (RBAC).

## Architecture

```
┌─────────────────────────────────────────────────┐
│               Snowflake SPCS Container          │
│                                                 │
│   Nginx (:3000)  ──▶  React SPA (static)       │
│       │                                         │
│       └──▶  /socket.io/ ──▶  Flask (:5000)      │
│                                   │             │
│                                   ▼             │
│                          Snowflake Database      │
│                   (USER_ROLES, DASHBOARD_DATASETS,│
│                    SAMPLE_SALES_DATA)            │
└─────────────────────────────────────────────────┘
```

**Frontend:** React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui + Recharts  
**Backend:** Flask + Flask-SocketIO + snowflake-connector-python  
**Hosting:** Snowpark Container Services (SPCS) via Docker  
**Auth:** Snowflake OAuth (SPCS) / password (local dev)

## Features

- **Overview Dashboard** (executive only) -- metric cards and weekly revenue/profit chart
- **Data Explorer** (all roles) -- browse any configured dataset with pagination, search, and CSV download
- **RBAC** -- executive role sees everything; analyst role sees only permitted datasets and pages
- **Dark/Light Mode** -- toggle via header button
- **Config-Driven Datasets** -- add new datasets by inserting rows into `DASHBOARD_DATASETS`

## Project Structure

```
├── setup/                    # SQL scripts to set up Snowflake objects
│   ├── 01_database_setup.sql # Database, schema, warehouse, role
│   ├── 02_create_tables.sql  # USER_ROLES, DASHBOARD_DATASETS, SAMPLE_SALES_DATA
│   ├── 03_seed_data.sql      # Demo data and dataset configuration
│   └── 04_spcs_setup.sql     # Image repo, compute pool, service
├── client/                   # React frontend
│   ├── src/                  # Entry point (main.tsx, App.tsx)
│   ├── components/           # Sidebar, theme toggle, shadcn/ui
│   ├── pages/                # Overview + Data Explorer pages
│   ├── store/                # App state (user, role, datasets)
│   ├── lib/                  # Socket.IO client, utilities
│   └── hooks/                # Custom React hooks
├── server/                   # Flask backend
│   ├── app/                  # Flask factory, config, SocketIO, Snowflake client
│   ├── services/             # Business logic (dataset, role, CSV)
│   └── repositories/         # Data access layer
├── Dockerfile                # Multi-stage build
├── snowday.yaml              # SPCS service spec
└── .github/workflows/        # CI/CD pipeline
```

## Local Development

### Prerequisites

- Node.js 18+
- Python 3.11+
- A Snowflake account (or use mock mode)

### 1. Clone and install

```bash
git clone https://github.com/jweissgold-arch/snowflake-dashboard-poc.git
cd snowflake-dashboard-poc
```

**Frontend:**

```bash
cd client
npm install
```

**Backend:**

```bash
cd server
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure environment

Copy the example env file and fill in your Snowflake credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
SNOWFLAKE_ACCOUNT=your_account
SNOWFLAKE_USER=your_user
SNOWFLAKE_PASSWORD=your_password_or_programmatic_access_token
SNOWFLAKE_DATABASE=DASHBOARD_POC
SNOWFLAKE_SCHEMA=APP
SNOWFLAKE_WAREHOUSE=DASHBOARD_WH
SNOWFLAKE_ROLE=DASHBOARD_APP_ROLE
```

**Programmatic Access Token:** You can use a Snowflake programmatic access token as the password value. Generate one from Snowsight under your user profile.

### 3. Set up Snowflake objects

Run the SQL scripts in order in a Snowflake worksheet (or via SnowSQL/Snow CLI):

```bash
# Using Snow CLI:
snow sql -f setup/01_database_setup.sql
snow sql -f setup/02_create_tables.sql
snow sql -f setup/03_seed_data.sql
```

Edit `setup/03_seed_data.sql` to replace `YOUR_ADMIN_USER` with your Snowflake username to get the executive role.

### 4. Run locally

**Terminal 1 -- Backend:**

```bash
cd server
source venv/bin/activate
python run.py
```

Flask starts on http://localhost:5000.

**Terminal 2 -- Frontend:**

```bash
cd client
npm run dev
```

Vite starts on http://localhost:5173 and proxies `/socket.io` to Flask.

### Mock Mode (no Snowflake needed)

To develop without a Snowflake connection, add to your `.env`:

```env
USE_MOCK_DATA=true
```

This returns hardcoded sample data for all endpoints.

## Snowflake Deployment (SPCS)

### 1. Run SQL setup scripts

Execute `setup/01_database_setup.sql` through `setup/04_spcs_setup.sql` in your Snowflake account as ACCOUNTADMIN.

### 2. Build and push the Docker image

```bash
# Get your registry URL
# Format: <account>.registry.snowflakecomputing.com/dashboard_poc/app/app_repo

# Login to the Snowflake registry
docker login <account>.registry.snowflakecomputing.com

# Build for linux/amd64 (required by SPCS)
docker buildx build --platform linux/amd64 \
  -t <account>.registry.snowflakecomputing.com/dashboard_poc/app/app_repo/dashboard-ui:latest \
  --push .
```

### 3. Upload the service spec

```sql
PUT file://snowday.yaml @DASHBOARD_POC.APP.SPCS_STAGE AUTO_COMPRESS=FALSE OVERWRITE=TRUE;
```

### 4. Create and start the service

```sql
CREATE SERVICE DASHBOARD_POC.APP.DASHBOARD_APP
    IN COMPUTE POOL DASHBOARD_POOL
    FROM @DASHBOARD_POC.APP.SPCS_STAGE
    SPECIFICATION_FILE = 'snowday.yaml'
    MIN_INSTANCES = 1
    MAX_INSTANCES = 1;
```

### 5. Access the app

```sql
SHOW ENDPOINTS IN SERVICE DASHBOARD_POC.APP.DASHBOARD_APP;
```

The `ingress_url` column shows the public URL for your app.

### 6. Grant access to users

```sql
GRANT USAGE ON SERVICE DASHBOARD_POC.APP.DASHBOARD_APP TO ROLE DASHBOARD_APP_ROLE;
GRANT ROLE DASHBOARD_APP_ROLE TO USER some_user;
```

### CI/CD (GitHub Actions)

The repo includes `.github/workflows/deploy-to-snowflake.yml` which automatically builds and deploys on push to `main`. Configure these GitHub secrets:

| Secret | Description |
|--------|-------------|
| `SNOWFLAKE_ACCOUNT` | Your Snowflake account identifier |
| `SNOWFLAKE_USER` | Service account username |
| `SNOWFLAKE_PRIVATE_KEY` | RSA private key for JWT auth |

## RBAC

Roles are managed via the `USER_ROLES` table:

```sql
-- Grant executive access
INSERT INTO DASHBOARD_POC.APP.USER_ROLES (USERNAME, ROLE) VALUES ('JSMITH', 'executive');

-- Users not in this table default to 'analyst'
```

| Role | Overview Page | Data Explorer | Datasets |
|------|:---:|:---:|---|
| **Executive** | Yes | Yes | All datasets |
| **Analyst** | No | Yes | Only datasets where `REQUIRED_ROLE = 'analyst'` |

## Adding New Datasets

Insert a row into `DASHBOARD_DATASETS`:

```sql
INSERT INTO DASHBOARD_POC.APP.DASHBOARD_DATASETS
    (DATASET_ID, DISPLAY_NAME, DESCRIPTION, SOURCE_QUERY, REQUIRED_ROLE, SORT_ORDER)
VALUES (
    'my_new_dataset',
    'My New Dataset',
    'Description of what this dataset contains.',
    'SELECT * FROM MY_DATABASE.MY_SCHEMA.MY_TABLE ORDER BY CREATED_AT DESC',
    'analyst',  -- or 'executive' for restricted access
    5
);
```

The dataset will appear in the Data Explorer immediately (no code changes or redeployment needed).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, Recharts |
| Backend | Python 3.11, Flask, Flask-SocketIO |
| Database | Snowflake |
| Hosting | Snowpark Container Services (SPCS) |
| Container | Docker (Nginx + Gunicorn + Supervisor) |
| CI/CD | GitHub Actions |
