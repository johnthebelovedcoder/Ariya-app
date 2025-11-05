const { Client } = require('pg');
require('dotenv').config();

// Function to test database connection with different possible passwords
async function testConnection(passwords) {
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT, 10) || 5432;
  const user = process.env.DB_USERNAME || 'postgres';
  
  for (const password of passwords) {
    console.log(`Trying to connect with password: '${password}'`);
    
    const client = new Client({
      host,
      port,
      user,
      password,
      database: 'postgres',
    });

    try {
      await client.connect();
      console.log(`✅ Successfully connected with password: '${password}'`);
      await client.end();
      return password;
    } catch (err) {
      console.log(`❌ Failed to connect with password: '${password}' - ${err.message}`);
      try {
        await client.end();
      } catch (endErr) {
        // Ignore errors when closing the client
      }
    }
  }
  
  console.log('❌ Could not connect with any of the tested passwords');
  return null;
}

// Common default passwords for PostgreSQL
const commonPasswords = [
  'postgres',           // Default installation
  'password',           // Common default
  '',                   // Empty password
  'alexis1612',        // From your .env file
  'your-db-password',  // From your docker-compose file
  'admin',             // Common admin password
  'root',              // Common root password
  '123456',            // Common simple password
];

console.log('Testing database connection with common passwords...\n');
testConnection(commonPasswords)
  .then((successPassword) => {
    if (successPassword) {
      console.log(`\n✅ Connection successful with password: '${successPassword}'`);
      console.log(`Now you can create a database using: node create-db.js create <database-name>`);
    } else {
      console.log('\n❌ Could not connect with any of the common passwords.');
      console.log('You might need to reset your PostgreSQL password or check your PostgreSQL installation.');
    }
  })
  .catch((err) => {
    console.error('An error occurred:', err.message);
  });