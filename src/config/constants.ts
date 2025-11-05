export const jwtConstants = {
  secret: process.env.JWT_SECRET || 'default_secret_key_for_development',
};

export const databaseConstants = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'ariya_db',
};

export const appConstants = {
  port: parseInt(process.env.PORT, 10) || 3000,
  environment: process.env.NODE_ENV || 'development',
};

export const paymentConstants = {
  commission: {
    customer: 0.03, // 3% from customer
    vendor: 0.07,   // 7% from vendor
  },
  currency: 'NGN',
};