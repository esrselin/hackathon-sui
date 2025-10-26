#!/bin/bash

# Walrus LinkTree Deployment Script
# This script helps deploy the application to Walrus Sites

set -e

echo "🚀 Starting Walrus LinkTree deployment..."

# Check if required tools are installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install Node.js and npm first."
    exit 1
fi

if ! command -v site-builder &> /dev/null; then
    echo "❌ site-builder is not installed. Please install it first:"
    echo "   npm install -g @walrus/site-builder"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the project
echo "🔨 Building the project..."
npm run build

# Check if build was successful
if [ ! -d "dist" ]; then
    echo "❌ Build failed. dist directory not found."
    exit 1
fi

# Deploy to Walrus Sites
echo "🌐 Deploying to Walrus Sites..."
site-builder deploy ./dist --epochs 1

echo "✅ Deployment completed successfully!"
echo ""
echo "📝 Next steps:"
echo "1. Copy the B36 URL from the deployment output"
echo "2. Test your site with the provided URL"
echo "3. Configure SuiNS domain if needed"
echo "4. Update ws-resources.json with your object ID"
echo ""
echo "🔗 Useful links:"
echo "- Walrus Sites Docs: https://docs.wal.app/walrus-sites/"
echo "- SuiNS Registration: https://testnet.suins.io/"
echo "- Sui Testnet Explorer: https://suiexplorer.com/"
