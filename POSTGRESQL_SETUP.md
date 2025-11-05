# PostgreSQL Database Setup for Ariya App

This guide will help you configure your PostgreSQL database for the Ariya application.

## Step 1: Set up PostgreSQL Authentication

If you haven't already, you'll need to ensure that your PostgreSQL installation allows connections with the credentials specified in your `.env` file. 

1. Connect to PostgreSQL as a superuser:
   ```bash
   psql -U postgres
   ```
   (You may need to enter the postgres user password when prompted)

2. Set the password to match what's in your .env file:
   ```sql
   ALTER USER postgres PASSWORD 'alexis1612';
   ```

3. Exit PostgreSQL:
   ```sql
   \q
   ```

## Step 2: Create a New Database

Once authentication is working, create a new database for your application:

1. Connect using the credentials in your .env file:
   ```bash
   psql -U postgres -h localhost -p 5432 -W
   ```
   (When prompted, enter the password 'alexis1612')

2. Create a new database:
   ```sql
   CREATE DATABASE ariya_new;
   \c ariya_new  -- Connect to the new database
   \q            -- Exit
   ```

## Step 3: Update Environment Variables

After creating the database, update your `.env` file with the correct database name:

```
# Database Configuration
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ariya_new  # Change this to your new database name
DB_USERNAME=postgres
DB_PASSWORD=alexis1612  # Make sure this matches your PostgreSQL password
DB_SYNCHRONIZE=true  # Set to false in production
```

## Step 4: Update Database URL

Update your DATABASE_URL in the .env file to reflect the new database name:

```
DATABASE_URL=postgresql://postgres:alexis1612@localhost:5432/ariya_new
```

## Step 5: Test the Connection

Test that your application can connect to the new database by running:

```bash
npm run start:dev
```

Your application should start without database connection errors.

## Alternative: Using Docker (Recommended)

If you decide to use Docker instead, make sure Docker Desktop is installed and running, then:

1. Update your docker-compose.yml as needed
2. Run: `docker-compose up -d`
3. The database will be created automatically based on the environment variables

## Troubleshooting

- If you still get authentication errors, verify that the password in your .env file matches what's set in PostgreSQL
- Check that PostgreSQL is running: `netstat -an | findstr 5432`
- Make sure the database name in your .env file exists in PostgreSQL
- Restart your development server after making changes to the .env file

## Production Notes

- In production, never use 'alexis1612' as your password
- Set DB_SYNCHRONIZE=false in production to prevent automatic schema changes
- Use stronger passwords and consider using environment-specific configuration files