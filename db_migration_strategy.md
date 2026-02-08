# Database Configuration for Containerized Deployment

## Current State
The application currently uses SQLite (todo_app.db) for data storage, which is not ideal for containerized deployments due to:
- File-based storage doesn't work well with container lifecycles
- Potential data loss when containers are recreated
- Scaling limitations

## Proposed Solution
Migrate to PostgreSQL for production/containerized deployments while maintaining SQLite for development.

## Implementation Steps

### 1. Update database connection logic
Modify the database module to accept environment variables for database configuration:

```python
import os
from sqlmodel import create_engine
from sqlalchemy import Engine

# Use PostgreSQL for production/deployment, SQLite for development
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./todo_app.db")

if "postgres" in DATABASE_URL:
    # PostgreSQL configuration
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
else:
    # SQLite configuration (fallback)
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
```

### 2. Environment Variables
The following environment variables should be configured:
- `DATABASE_URL`: Full database connection string (e.g., postgresql://user:password@host:port/database)
- `POSTGRES_DB`: Database name (default: todoapp)
- `POSTGRES_USER`: Database user (default: user)
- `POSTGRES_PASSWORD`: Database password (should be set securely)

### 3. Data Persistence
With the docker-compose.yml configuration, PostgreSQL data will be persisted in a named volume (`postgres_data`), ensuring data survives container restarts/recreations.

### 4. Migration Strategy
For existing SQLite data, a migration script would be needed to transfer data to PostgreSQL. For new deployments, this isn't necessary.

### 5. Backup Strategy
Consider implementing automated backups using pg_dump for PostgreSQL data in production environments.