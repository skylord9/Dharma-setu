---
name: dharma-database-ops
description: Manages Dharma Setu database lifecycle, including schema migrations, SQLite vs PostgreSQL driver validation, automated backups and retention pruning, data seeding, disaster recovery audits, and repository patterns.
---

# 🗄️ Dharma Database Operations Skill

Use this skill when modifying database schemas, troubleshooting database drivers (SQLite / PostgreSQL), running or restoring backups, or migrating seed data.

## Database Architecture

Dharma Setu supports a dual-driver database layer configured in `backend/db.js`:
- **Development/Local:** SQLite (`backend/data/dharmasetu.db`), operating with synchronous WAL mode.
- **Production:** PostgreSQL connection pool initialized via `DATABASE_URL=postgresql://...`.
- **Repository Pattern:** Business logic communicates through `backend/repositories/index.js`, abstracting queries from storage engines.

---

## 🚀 Key Commands

```bash
# 1. Run database schema migration
npm run db:migrate

# 2. Reset database and run fresh migration
npm run db:reset

# 3. Seed database with initial catalog data from JSON fixtures
npm run db:seed

# 4. Trigger database snapshot & retention pruning (keeps latest 10)
npm run db:backup

# 5. Run automated disaster recovery & schema verification audit
node backend/scripts/disaster-recovery.js
```

---

## 🛠️ Operational Runbooks

### 1. Adding a New Table or Schema Change
1. Update `backend/scripts/schema.sql` with new table definitions and constraints.
2. In `backend/scripts/migrate.js`, add corresponding SQLite table creation statements.
3. Create or update the corresponding repository in `backend/repositories/<entity>Repo.js`.
4. Run `npm run db:migrate`.
5. Run `npm test` to ensure repository queries pass.

### 2. Backup & Disaster Recovery
- Backups are stored in `backend/backups/`.
- SQLite backup files follow `dharmasetu_<timestamp>.db`.
- JSON collection snapshots follow `backup_<timestamp>.json`.
- PostgreSQL exports create `postgres_backup_<timestamp>.sql` via `pg_dump`.
- Backups older than the latest 10 files are automatically pruned to prevent disk exhaustion.

### 3. Verifying Database Health
Run:
```bash
node backend/scripts/disaster-recovery.js
```
Verifies:
- Database connectivity & read/write access.
- Backup integrity and freshness.
- Critical table row counts (`temples`, `poojas`, `users`, `yatras`).
- Security environment flags.
