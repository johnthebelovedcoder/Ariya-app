# Cloud Database Setup with ElephantSQL

This guide will help you set up your Ariya application with a cloud-based PostgreSQL database using ElephantSQL, which is easier than installing PostgreSQL locally.

## Why Use a Cloud Database?

- No local installation required
- Automatic backups and maintenance
- Free tier available
- Accessible from anywhere
- High availability

## Step 1: Create an ElephantSQL Account

1. Go to https://www.elephantsql.com/
2. Click "Create account" or "Get Started"
3. Choose the "Tiney Turtle" free plan (5 MB, up to 5 connections)
4. Create your database instance with a unique name (e.g., "ariya-db")

## Step 2: Get Your Database URL

1. After creating your instance, click on it in your dashboard
2. Copy the URL shown on the page - it will look like:
   `postgres://username:password@hostname:port/database_name`

## Step 3: Update Your Environment Variables

Replace the database configuration in your `.env` file with the ElephantSQL credentials:

```env
# Database Configuration (ElephantSQL)
DB_TYPE=postgres
DB_HOST=your-elephantsql-hostname.elephantsql.com
DB_PORT=5432
DB_NAME=your-database-name
DB_USERNAME=your-username
DB_PASSWORD=your-password
DB_SYNCHRONIZE=true  # Set to false in production

# Update the DATABASE_URL as well
DATABASE_URL=postgres://your-username:your-password@your-elephantsql-hostname.elephantsql.com:5432/your-database-name
```

## Step 4: Update docker-compose.yml (Optional)

If you're still using Docker, update the environment variables in docker-compose.yml:

```yaml
  app:
    build:
      context: .
      dockerfile: Dockerfile.dev
    container_name: ariya_app
    ports:
      - "3000:3000"
    environment:
      - DB_HOST=your-elephantsql-hostname.elephantsql.com
      - DB_PORT=5432
      - DB_USERNAME=your-username
      - DB_PASSWORD=your-password
      - DB_NAME=your-database-name
    restart: unless-stopped
```

## Step 5: Run Your Application

After updating your environment variables:

```bash
npm run start:dev
```

Your application should now connect to the cloud database without needing a local PostgreSQL installation.

## Alternative Cloud Database Options

1. **Railway** - Modern platform that's very easy to set up
   - Visit https://railway.app/
   - Create a new project and add a PostgreSQL plugin
   - Connect directly via environment variables

2. **Supabase** - PostgreSQL-based with additional features like auth and storage
   - Visit https://supabase.io/
   - Create a new project
   - Get connection details from Project Settings > Database

3. **Aiven for PostgreSQL** - Professional cloud database service
   - Visit https://aiven.io/
   - Free tier available
   - Good for production applications

## Important Notes

- The free ElephantSQL tier has limitations (5 MB storage, 5 connections)
- For development, this is usually sufficient
- For production, consider upgrading to a paid tier or using other providers
- Your data is securely stored in the cloud
- Make sure to keep your credentials secure and don't commit them to version control

## Troubleshooting

- If you get connection errors, double-check that your firewall allows outbound connections
- Make sure you're using the correct database name and credentials from ElephantSQL
- Verify that your application is using the updated environment variables by restarting it