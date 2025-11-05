# PostgreSQL Setup Script for Ariya App

# Create .env file with PostgreSQL configuration
@"
NODE_ENV=development
PORT=3000
JWT_SECRET=THIS_IS_A_VERY_LONG_SECRET_KEY_FOR_JWT_TOKENS_MUST_BE_AT_LEAST_32_CHARS_LONG
JWT_REFRESH_SECRET=THIS_IS_A_VERY_LONG_SECRET_KEY_FOR_REFRESH_TOKENS_MUST_BE_AT_LEAST_32_CHARS_LONG
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password  # Change this to your actual PostgreSQL password
DB_NAME=ariya_dev
DB_SYNCHRONIZE=false
REDIS_HOST=localhost
REDIS_PORT=6379
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
S3_BUCKET_NAME=your-s3-bucket-name
SENDGRID_API_KEY=your-sendgrid-api-key
STRIPE_SECRET_KEY=your-stripe-secret-key
PAYSTACK_SECRET_KEY=sk_test_1234567890123456789012345678901234567890
OPENAI_API_KEY=your-openai-api-key
DATABASE_URL=postgresql://postgres:your_postgres_password@localhost:5432/ariya_dev
FRONTEND_URL=http://localhost:3000
"@ | Out-File -FilePath .env -Encoding utf8

Write-Host "Created .env file with PostgreSQL configuration. Please edit it with your actual database credentials."

# Install PostgreSQL dependencies
Write-Host "Installing PostgreSQL Node.js dependencies..."
npm install pg
npm install -D @types/pg

Write-Host "PostgreSQL setup configuration complete!"
Write-Host "Now install PostgreSQL from https://www.postgresql.org/download/windows/"
Write-Host "After installation, create the database with: createdb -U postgres ariya_dev"