# SQLite Setup for Ariya App

This guide will help you switch your Ariya application from PostgreSQL to SQLite, which requires no server setup and is very easy to use for development.

## Why Use SQLite?

- No server installation required
- Zero configuration needed
- Single file database
- Perfect for development and small applications
- Built-in with many systems
- TypeORM supports SQLite out of the box

## Step 1: Update Environment Variables

Update your `.env` file to use SQLite instead of PostgreSQL:

```env
# Database Configuration (SQLite)
DB_TYPE=sqlite
DB_NAME=ariya_dev.db
DB_SYNCHRONIZE=true  # This will create tables automatically

# Remove PostgreSQL-specific variables
# Comment out or remove these:
# DB_HOST=localhost
# DB_PORT=5432
# DB_USERNAME=postgres
# DB_PASSWORD=alexis1612
# DATABASE_URL=postgresql://...

# Keep other environment variables the same:
NODE_ENV=development
PORT=3000
JWT_SECRET=THIS_IS_A_VERY_LONG_SECRET_KEY_FOR_JWT_TOKENS_MUST_BE_AT_LEAST_32_CHARS_LONG
# ... keep other variables
```

## Step 2: Update Your Application Configuration

Update your `src/app.module.ts` to handle both PostgreSQL and SQLite configurations:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// ... other imports

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: process.env.DB_TYPE === 'sqlite' ? 'sqlite' : 'postgres',
      ...(process.env.DB_TYPE === 'sqlite' 
        ? { 
            database: process.env.DB_NAME || 'ariya_dev.db',
            synchronize: process.env.DB_SYNCHRONIZE === 'true'
          } 
        : {
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT, 10) || 5432,
            username: process.env.DB_USERNAME || 'postgres',
            password: process.env.DB_PASSWORD || 'your-db-password',
            database: process.env.DB_NAME || 'ariya_dev',
            synchronize: process.env.DB_SYNCHRONIZE === 'true',
            ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
          }),
      entities: [
        // ... your entities
      ],
      autoLoadEntities: true,
    }),
    // ... rest of your module configuration
  ],
  // ... rest of module
})
export class AppModule {}
```

## Step 3: Install SQLite Dependencies (if not already installed)

Your current package.json shows that `sqlite3` is already included as a dependency, so no additional installation is needed.

## Step 4: Create a Migration Script (Optional)

If you want to automate the database type switching, create this script:

```javascript
// switch-to-sqlite.js
const fs = require('fs');
const path = require('path');

// Read the current .env file
let envContent = fs.readFileSync('.env', 'utf8');

// Replace PostgreSQL configuration with SQLite
envContent = envContent.replace(/DB_TYPE=.*/, 'DB_TYPE=sqlite');
envContent = envContent.replace(/DB_HOST=.*/g, '#DB_HOST=localhost');
envContent = envContent.replace(/DB_PORT=.*/g, '#DB_PORT=5432');
envContent = envContent.replace(/DB_USERNAME=.*/g, '#DB_USERNAME=postgres');
envContent = envContent.replace(/DB_PASSWORD=.*/g, '#DB_PASSWORD=alexis1612');
envContent = envContent.replace(/DATABASE_URL=.*/g, '#DATABASE_URL=postgresql://...');

// Add SQLite configuration
if (!envContent.includes('DB_NAME=')) {
  envContent += '\nDB_NAME=ariya_dev.db';
}
if (!envContent.includes('DB_SYNCHRONIZE=')) {
  envContent += '\nDB_SYNCHRONIZE=true';
}

// Write the updated content back to .env
fs.writeFileSync('.env', envContent);
console.log('Environment file updated for SQLite');
console.log('Database file will be created as ariya_dev.db');
```

## Step 5: Run Your Application

After updating your environment variables:

```bash
npm run start:dev
```

The application will create a file named `ariya_dev.db` in your project root, and all your data will be stored in this single file.

## Managing Your SQLite Database

- The database is stored in the file `ariya_dev.db` in your project root
- You can view and edit this file using tools like:
  - DB Browser for SQLite: https://sqlitebrowser.org/
  - SQLite Studio: https://sqlitestudio.pl/
  - VS Code with SQLite extensions
- The file can be easily backed up by copying it
- For deployment, just ensure this file is persistent

## Advantages for Development

- Instant setup with no configuration
- No need to install or run a database server
- Fast and lightweight
- Perfect isolation between development and production environments
- Easy to reset (just delete the .db file)

## Important Notes

- SQLite is not recommended for high-concurrency production applications
- PostgreSQL is more suitable for production, but SQLite is great for development
- For production, consider switching back to PostgreSQL or a cloud database
- The database file should be added to your .gitignore for development teams
- Back up your data before switching back to PostgreSQL

## Switching Back to PostgreSQL

When you want to switch back to PostgreSQL (for production or testing), just update your `.env` file with the PostgreSQL configuration:

```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ariya_dev
DB_USERNAME=postgres
DB_PASSWORD=your-postgres-password
```