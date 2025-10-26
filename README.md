# Sui LinkTree - Walrus Site Integration

A decentralized LinkTree platform built on Sui blockchain with Walrus Site integration, featuring zkLogin authentication and sponsored transactions.

## 🌟 Features

### ✅ Required Features
- **On-chain LinkTree**: Decentralized profile storage on Sui blockchain
- **SuiNS Integration**: `.sui` domain redirection to Walrus Site objects
- **Walrus Site**: Each profile can be converted to a full Walrus Site

### 🚀 Recommended Features
- **Flatland Approach**: Each object ID/NFT gets its own page
- **Mysten dApp Kit**: Wallet connection and RPC queries
- **zkLogin Integration**: Passwordless authentication with Google OAuth
- **Sponsored Transactions**: Gas-free transactions using Enoki

## 🏗️ Architecture

### Smart Contracts
- **Profile Contract**: Manages user profiles and links
- **Walrus Site Contract**: Converts profiles to full websites
- **Registry Contracts**: Track all profiles and sites

### Frontend
- **React + TypeScript**: Modern web application
- **Tailwind CSS**: Professional Web3 styling
- **Mysten dApp Kit**: Sui blockchain integration
- **Dynamic Components**: Interactive UI elements

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Sui CLI
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd hackathon
```

2. **Install dependencies**
```bash
npm install
```

3. **Deploy contracts**
```bash
./scripts/deploy-contracts.sh testnet
```

4. **Start development server**
```bash
npm run dev
```

## 📦 Contract Deployment

The deployment script automatically:
- Builds Move contracts
- Deploys to specified network
- Extracts contract addresses
- Updates environment configuration
- Creates `.env.local` file

```bash
# Deploy to testnet (default)
./scripts/deploy-contracts.sh testnet

# Deploy to mainnet
./scripts/deploy-contracts.sh mainnet
```

## 🔧 Configuration

### Environment Variables

Create `.env.local` file:

```env
# Sui Network
REACT_APP_SUI_NETWORK=testnet
REACT_APP_SUI_RPC_URL=https://fullnode.testnet.sui.io:443

# Contract Addresses
REACT_APP_PACKAGE_ID=0x...
REACT_APP_PROFILE_REGISTRY_ID=0x...
REACT_APP_SITE_REGISTRY_ID=0x...

# zkLogin (Optional)
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
REACT_APP_GOOGLE_CLIENT_SECRET=your_google_client_secret
REACT_APP_GOOGLE_REDIRECT_URI=http://localhost:3000/auth/callback

# Enoki Sponsored Transactions (Optional)
REACT_APP_ENOKI_API_KEY=your_enoki_api_key
REACT_APP_SPONSOR_ADDRESS=your_sponsor_address
```

## 🔐 Authentication

### Wallet Connection
- **Sui Wallet**: Official Sui wallet extension
- **Suiet**: Popular Sui wallet
- **Martian**: Multi-chain wallet with Sui support

### zkLogin Integration
1. Configure Google OAuth credentials
2. Set up zkLogin parameters
3. Enable passwordless authentication

```typescript
// Example zkLogin usage
const zkLoginUser = await zkLoginService.createZkLoginUser(jwt)
const address = zkLoginUser.address
```

## 💰 Sponsored Transactions

Enable gas-free transactions using Enoki:

```typescript
// Check eligibility
const isEligible = await sponsoredTxService.isEligibleForSponsoredTx(address)

// Execute sponsored transaction
const result = await sponsoredTxService.executeSponsoredTx(txb, address, signAndExecute)
```

## 🌐 Walrus Site Integration

### Convert Profile to Site
```typescript
// Convert existing profile to Walrus Site
const result = await walrusSiteService.convertProfileToSite(profileId, capId, signAndExecute)
```

### Set Custom Domain
```typescript
// Set .sui domain for site
await walrusSiteService.setSiteDomain(siteId, capId, "myname.sui", signAndExecute)
```

### Site URLs
- **Generated URL**: `https://site-{id}.wal.app`
- **Custom Domain**: `https://myname.sui`

## 📱 ic Fields

The platform supports Sui's dynamic fields for:
- **NFT Gallery**: Display NFT collections
- **Token Balance**: Show token holdings
- **Social Links**: Connect social platforms
- **Custom Blocks**: Flexible content sections
- **Verification**: Identity verification badges
- **Analytics**: Profile engagement metrics

## 🎨 UI Components

### Loading Screen
- Animated Sui logo
- Progress indicators
- Professional Web3 styling

### Logo Carousel
- Infinite scrolling Web3 project logos
- Hover effects and animations
- Social proof display

### Dynamic Fields Showcase
- Interactive field demonstrations
- Real-time updates
- Click-to-explore functionality

## 🔗 Integration Links

- **Walrus Sites**: https://docs.wal.app/walrus-sites/intro.html
- **Sui Move**: https://docs.sui.io/build/move
- **dApp Kit**: https://sdk.mystenlabs.com/dapp-kit
- **zkLogin**: https://github.com/MystenLabs/sui-move-community-modules/tree/main/module_5
- **Enoki**: https://docs.enoki.mystenlabs.com/ts-sdk/examples
- **Flatland Example**: https://github.com/MystenLabs/example-walrus-sites/tree/main/flatland

## 🛠️ Development

### Project Structure
```
src/
├── components/          # React components
├── contexts/           # React contexts
├── services/           # Blockchain services
├── pages/              # Application pages
└── types/              # TypeScript types

contracts/
├── sources/            # Move contracts
└── Move.toml          # Move configuration
```

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 🧪 Testing

### Contract Testing
```bash
cd contracts
sui move test
```

### Frontend Testing
```bash
npm run test
```

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📞 Support

- **Documentation**: Check the docs folder
- **Issues**: Create GitHub issue
- **Discord**: Join Sui Discord community

---

Built with ❤️ on Sui blockchain# sui-hackathon
# sui-hackathon
# hackathon-sui
# hackathon-sui
