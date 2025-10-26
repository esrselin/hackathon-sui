#!/bin/bash

# Deploy SuiNova Contracts
# This script deploys the Move contracts to Sui blockchain

set -e

echo "🚀 Deploying SuiNova Contracts..."

# Check if sui CLI is installed
if ! command -v sui &> /dev/null; then
    echo "❌ Sui CLI not found. Please install it first."
    echo "Visit: https://docs.sui.io/build/install"
    exit 1
fi

# Set network (default to testnet)
NETWORK=${1:-testnet}
echo "📡 Deploying to: $NETWORK"

# Change to contracts directory
cd contracts

# Build the contracts
echo "🔨 Building Move contracts..."
sui move build

# Deploy the contracts
echo "🚀 Deploying contracts to $NETWORK..."
DEPLOY_RESULT=$(sui client publish --gas-budget 100000000 --json)

# Extract package ID from deployment result
PACKAGE_ID=$(echo $DEPLOY_RESULT | jq -r '.objectChanges[] | select(.type == "published") | .packageId')

if [ "$PACKAGE_ID" = "null" ] || [ -z "$PACKAGE_ID" ]; then
    echo "❌ Failed to extract package ID from deployment result"
    echo "Deployment result: $DEPLOY_RESULT"
    exit 1
fi

echo "✅ Contracts deployed successfully!"
echo "📦 Package ID: $PACKAGE_ID"

# Extract object IDs
PROFILE_MODULE_ID=$(echo $DEPLOY_RESULT | jq -r '.objectChanges[] | select(.type == "created" and .objectType | contains("Profile")) | .objectId')

echo "📋 Module IDs:"
echo "   Profile Module: $PROFILE_MODULE_ID"

# Create environment file
echo "📝 Creating environment configuration..."
cd ..

cat > .env.local << EOF
# Sui Network Configuration
REACT_APP_SUI_NETWORK=$NETWORK
REACT_APP_SUI_RPC_URL=https://fullnode.$NETWORK.sui.io:443

# Contract Addresses
REACT_APP_PACKAGE_ID=$PACKAGE_ID
REACT_APP_PROFILE_MODULE_ID=$PROFILE_MODULE_ID

# SuiNova Configuration
REACT_APP_SUINOVA_PACKAGE_ID=$PACKAGE_ID
REACT_APP_PROFILE_MODULE_ID=$PROFILE_MODULE_ID

# zkLogin Configuration (Optional)
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
REACT_APP_GOOGLE_CLIENT_SECRET=your_google_client_secret
REACT_APP_GOOGLE_REDIRECT_URI=http://localhost:3000/auth/callback

# Enoki Sponsored Transactions (Optional)
REACT_APP_ENOKI_API_KEY=your_enoki_api_key
REACT_APP_SPONSOR_ADDRESS=your_sponsor_address
EOF

echo "✅ Environment configuration created in .env.local"

# Update the service files with the new package ID
echo "🔄 Updating service files with new package ID..."

# Update suiService.ts
sed -i.bak "s/PACKAGE_ID = '0x0'/PACKAGE_ID = '$PACKAGE_ID'/" src/services/suiService.ts
sed -i.bak "s/PROFILE_MODULE_ID = '0x0'/PROFILE_MODULE_ID = '$PROFILE_MODULE_ID'/" src/services/suiService.ts

# Update suinovaService.ts (if exists)
if [ -f "src/services/suinovaService.ts" ]; then
    sed -i.bak "s/PACKAGE_ID = process.env.REACT_APP_SUINOVA_PACKAGE_ID || '0x0'/PACKAGE_ID = '$PACKAGE_ID'/" src/services/suinovaService.ts
    sed -i.bak "s/PROFILE_MODULE_ID = process.env.REACT_APP_PROFILE_MODULE_ID || '0x0'/PROFILE_MODULE_ID = '$PROFILE_MODULE_ID'/" src/services/suinovaService.ts
fi

echo "✅ Service files updated"

# Clean up backup files
rm -f src/services/*.bak

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Update your .env.local file with your API keys"
echo "2. Start the development server: npm run dev"
echo "3. Test the application with the deployed contracts"
echo ""
echo "🔗 Contract addresses:"
echo "   Package ID: $PACKAGE_ID"
echo "   Profile Module: $PROFILE_MODULE_ID"
echo ""
echo "📖 Documentation:"
echo "   - Sui Move: https://docs.sui.io/build/move"
echo "   - SuiNova: https://github.com/your-repo/suinova"
echo "   - dApp Kit: https://sdk.mystenlabs.com/dapp-kit"
