# PostgreSQL Setup Guide for Ariya App

## Option 1: Using Docker (Recommended)

1. Make sure Docker is installed on your system
2. Run the following command to start PostgreSQL and the application:

```bash
docker-compose up -d
```

3. The PostgreSQL database will be available at localhost:5432
4. The application will be available at http://localhost:3000

## Option 2: Local PostgreSQL Installation

1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Follow the installation wizard with default settings
3. During installation, set a password for the 'postgres' user
4. After installation, create the database:

```bash
createdb -U postgres ariya_dev
```

5. Update the .env file with your actual PostgreSQL password
6. Install dependencies and start the application:

```bash
npm install
npm run start:dev
```

## Environment Variables

Make sure your .env file has the following variables set correctly:

```
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_actual_postgres_password
DB_NAME=ariya_dev
DATABASE_URL=postgresql://postgres:your_actual_postgres_password@localhost:5432/ariya_dev
```

## Database Migrations

Since this is a development setup using synchronize=true, the database schema will be created automatically. For production, use TypeORM migrations:

```bash
# To generate a migration
npx typeorm migration:generate -d src/config/typeorm.config.ts src/migrations/InitialSchema

# To run migrations
npx typeorm migration:run -d src/config/typeorm.config.ts
```