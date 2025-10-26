# Walrus LinkTree Deployment Guide

This guide will help you deploy your Walrus LinkTree application to Walrus Sites and configure SuiNS integration.

## Prerequisites

1. **Node.js 18+** installed
2. **Sui CLI** installed and configured
3. **Walrus Site Builder** installed
4. **Sui wallet** with testnet SUI tokens

## Step 1: Smart Contract Deployment

### 1.1 Deploy the Move Contract

```bash
# Navigate to contracts directory
cd contracts

# Build the contract
sui move build

# Deploy to testnet
sui client publish --gas-budget 100000000

# Note down the package ID from the output
```

### 1.2 Update Configuration

Update the following files with your deployed package ID:

1. **src/utils/sui.ts** - Replace `PACKAGE_ID` constant
2. **env.example** - Copy to `.env` and update `VITE_PACKAGE_ID`
3. **ws-resources.json** - Update with your profile object ID

## Step 2: Frontend Deployment

### 2.1 Build the Application

```bash
# Install dependencies
npm install

# Build for production
npm run build
```

### 2.2 Deploy to Walrus Sites

```bash
# Use the deployment script
./scripts/deploy.sh

# Or manually:
site-builder deploy ./dist --epochs 1
```

### 2.3 Test Your Deployment

1. Copy the B36 URL from the deployment output
2. Open the URL in your browser
3. Test wallet connection and profile creation
4. Verify profile display functionality

## Step 3: SuiNS Integration

### 3.1 Register SuiNS Domain

1. Visit [SuiNS Testnet](https://testnet.suins.io/)
2. Connect your wallet
3. Search for your desired domain (e.g., `myname.sui`)
4. Register the domain (costs testnet SUI)

### 3.2 Configure Domain

1. In SuiNS portal, go to your domain settings
2. Set the target to your Walrus Sites object ID
3. Save the configuration

### 3.3 Access Your Site

Your site will be available at: `https://yourdomain.trwal.app/`

## Step 4: Production Configuration

### 4.1 Environment Variables

Create a `.env` file with production values:

```env
VITE_SUI_NETWORK=mainnet
VITE_PACKAGE_ID=0xYOUR_MAINNET_PACKAGE_ID
VITE_SITE_NAME=Your Site Name
VITE_SITE_DESCRIPTION=Your site description
```

### 4.2 Mainnet Deployment

1. Deploy contract to Sui mainnet
2. Update package ID in configuration
3. Deploy frontend to Walrus Sites
4. Register SuiNS domain on mainnet

## Troubleshooting

### Common Issues

1. **Build Errors**
   - Check Node.js version (18+ required)
   - Clear node_modules and reinstall
   - Verify all dependencies are installed

2. **Wallet Connection Issues**
   - Ensure wallet is connected to correct network
   - Check wallet permissions
   - Verify dApp Kit configuration

3. **Contract Deployment Issues**
   - Check Sui CLI configuration
   - Ensure sufficient gas budget
   - Verify Move.toml configuration

4. **Walrus Sites Issues**
   - Check site-builder installation
   - Verify build output directory
   - Check network connectivity

### Getting Help

- **Sui Documentation**: https://docs.sui.io/
- **Walrus Sites Docs**: https://docs.wal.app/walrus-sites/
- **SuiNS Documentation**: https://docs.suins.io/
- **Discord Community**: Join Sui Discord for support

## Security Considerations

1. **Private Keys**: Never commit private keys to version control
2. **Environment Variables**: Use `.env` files for sensitive data
3. **Smart Contract**: Audit your Move contracts before mainnet deployment
4. **Access Control**: Implement proper access controls in your contracts

## Performance Optimization

1. **Image Optimization**: Compress avatar images before upload
2. **Bundle Size**: Use code splitting for better performance
3. **Caching**: Implement proper caching strategies
4. **CDN**: Consider using CDN for static assets

## Monitoring and Analytics

1. **Error Tracking**: Implement error tracking (Sentry, etc.)
2. **Analytics**: Add analytics to track usage
3. **Performance Monitoring**: Monitor site performance
4. **User Feedback**: Collect user feedback for improvements

## Next Steps

After successful deployment:

1. **Test Thoroughly**: Test all functionality on testnet
2. **Gather Feedback**: Get feedback from users
3. **Optimize**: Optimize based on usage patterns
4. **Scale**: Plan for scaling as user base grows
5. **Maintain**: Regular updates and maintenance

## Support

For technical support:
- Create an issue in the repository
- Join the Sui Discord community
- Check the documentation links above
