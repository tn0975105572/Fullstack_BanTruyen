#!/bin/bash

# Generate Prisma client based on the schema
echo "Generating Prisma client..."
npx prisma generate

# Run database migrations
echo "Running database migrations..."
npx prisma migrate dev --name "comic-store-setup"

echo "Prisma setup completed successfully!"