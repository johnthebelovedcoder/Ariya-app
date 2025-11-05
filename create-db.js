const { Client } = require('pg');
require('dotenv').config();

// Function to create a new database
async function createDatabase(newDbName) {
  // Connect to the default postgres database first
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'alexis1612',
    database: 'postgres', // Connect to default postgres database to create new databases
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL server');

    // Check if the database already exists
    const dbExistsResult = await client.query(
      'SELECT 1 FROM pg_catalog.pg_database WHERE datname = $1',
      [newDbName]
    );

    if (dbExistsResult.rowCount > 0) {
      console.log(`Database '${newDbName}' already exists`);
      return false;
    } else {
      // Create the new database
      // Note: database names cannot be parameterized, so we need to be careful about injection
      // In a real scenario, validate the database name format to ensure it's safe
      const createDbQuery = `CREATE DATABASE "${newDbName}"`;
      await client.query(createDbQuery);
      console.log(`Database '${newDbName}' created successfully`);
      return true;
    }
  } catch (err) {
    console.error('Error creating database:', err);
    throw err;
  } finally {
    await client.end();
  }
}

// Function to drop a database (for cleanup if needed)
async function dropDatabase(dbName) {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'alexis1612',
    database: 'postgres', // Connect to default postgres database to drop databases
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL server');

    // Drop the database
    const dropDbQuery = `DROP DATABASE IF EXISTS "${dbName}"`;
    await client.query(dropDbQuery);
    console.log(`Database '${dbName}' dropped successfully`);
  } catch (err) {
    console.error('Error dropping database:', err);
    throw err;
  } finally {
    await client.end();
  }
}

// Main function
async function main() {
  if (process.argv.length < 3) {
    console.log('Usage: node create-db.js <create|drop> <database-name>');
    process.exit(1);
  }

  const action = process.argv[2];
  const dbName = process.argv[3];

  if (!dbName) {
    console.log('Please provide a database name');
    process.exit(1);
  }

  // Validate database name - only allow alphanumeric characters, hyphens, and underscores
  const validDbNamePattern = /^[a-zA-Z][a-zA-Z0-9_-]*$/;
  if (!validDbNamePattern.test(dbName)) {
    console.log('Database name can only contain alphanumeric characters, hyphens, and underscores, and must start with a letter');
    process.exit(1);
  }

  try {
    if (action === 'create') {
      await createDatabase(dbName);
      console.log(`Database '${dbName}' is ready for use.`);
      console.log(`To use this database, update your .env file with: DB_NAME=${dbName}`);
    } else if (action === 'drop') {
      await dropDatabase(dbName);
    } else {
      console.log('Action must be either "create" or "drop"');
      process.exit(1);
    }
  } catch (error) {
    console.error('Operation failed:', error.message);
    process.exit(1);
  }
}

// Export functions for potential use in other modules
module.exports = {
  createDatabase,
  dropDatabase
};

if (require.main === module) {
  main();
}