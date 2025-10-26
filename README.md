# SuiNova - Decentralized Social Profile Platform

A decentralized social profile platform built on Sui blockchain with Walrus Site integration, featuring zkLogin authentication and sponsored transactions.

## 🌟 Features

### ✅ Required Features
- **On-chain Profiles**: Decentralized profile storage on Sui blockchain
- **SuiNS Integration**: `.sui` domain redirection to Walrus Site objects
- **Walrus Site**: Each profile can be converted to a full Walrus Site
- **Slot NFT System**: NFT-based link slot expansion mechanism

### 🚀 Recommended Features
- **Flatland Approach**: Each object ID/NFT gets its own page
- **Mysten dApp Kit**: Wallet connection and RPC queries
- **zkLogin Integration**: Passwordless authentication with Google OAuth
- **Sponsored Transactions**: Gas-free transactions using Enoki
- **Walrus Storage**: Decentralized metadata storage for links

### ✨ Slot NFT Mechanism
- **Base Free Links**: All users start with 2 free links
- **SlotNFT System**: Each SlotNFT adds 1 extra link slot
- **Examples**:
  - 0 NFTs → 2 links (free)
  - 1 NFT → 3 links (2 + 1)
  - 3 NFTs → 5 links (2 + 3)
  - 5 NFTs → 7 links (2 + 5)
- **Max Cap**: 20 links total (to prevent abuse)
- **Mint SlotNFT**: One-click NFT minting through the UI
- **On-chain Verification**: Link limits enforced by smart contract

### 🎁 Reward Box System
- **Daily Rewards**: Mint and open reward boxes to earn XP
- **XP Distribution**:
  - 70% Low (0-30 XP)
  - 25% Medium (31-70 XP)
  - 5% High (71-100 XP)
- **Jackpot Prize**: ≥90 XP → Automatic SlotNFT reward! (≈5% chance)
- **On-chain Randomness**: Pseudo-random using blockchain timestamp
- **Profile XP**: Accumulated XP displayed on profile
- **One-Click Claim**: Mint and open boxes directly from profile page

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

## 🎯 Slot NFT System

### Overview
The Slot NFT system provides a tiered link management mechanism:

### Link Limits
- **Base Free**: 2 links for everyone
- **SlotNFT Bonus**: +1 link per NFT
- **Formula**: Total Links = 2 + (NFT Count)
- **Max Cap**: 20 links total

### How to Mint SlotNFT

#### Via UI (Recommended)
1. Navigate to **Settings** page
2. Look for the SlotNFT status banner
3. Click **"Mint SlotNFT"** button
4. Approve transaction in your wallet
5. Your link limit will automatically update

#### Via Smart Contract
```typescript
// Using Sui SDK
import { TransactionBlock } from '@mysten/sui.js/transactions';

const txb = new TransactionBlock();
txb.moveCall({
  target: `${PACKAGE_ID}::profile::mint_slot_nft`,
  arguments: [],
});

await signAndExecuteTransaction({ transaction: txb });
```

### Frontend Integration

#### Check if User Has SlotNFT
```typescript
import slotNFTService from './services/slotNFTService';

// Check ownership
const hasNFT = await slotNFTService.hasSlotNFT(userAddress);

// Get full status
const status = await slotNFTService.getNFTStatus(userAddress, currentLinkCount);
console.log(status);
// {
//   hasNFT: true/false,
//   limit: 2 or 20,
//   currentCount: number,
//   remaining: number,
//   canAdd: true/false,
//   message: "Status message"
// }
```

#### Enforce Link Limits
```typescript
// Before adding a link
if (nftStatus && !nftStatus.canAdd) {
  alert(`Link limit reached! ${nftStatus.message}`);
  return;
}

// Add the link
await profileService.addLink({...});
```

## 🗂️ Walrus Storage Integration

### Save Link Metadata
```typescript
import { saveToWalrus } from './services/walrusService';

const metadata = {
  title: "My Link",
  url: "https://example.com",
  description: "Description",
  icon: "🌐",
  color: "#D4AF37",
  timestamp: Date.now(),
  profile_id: profileId
};

const blobId = await saveToWalrus(metadata);
console.log('Blob stored at:', blobId);
```

### Retrieve Link Metadata
```typescript
import { readFromWalrus } from './services/walrusService';

const metadata = await readFromWalrus(blobId);
console.log('Retrieved metadata:', metadata);
```

### Batch Operations
```typescript
import { batchSaveToWalrus, batchReadFromWalrus } from './services/walrusService';

// Save multiple links
const blobIds = await batchSaveToWalrus([metadata1, metadata2, metadata3]);

// Read multiple links
const metadataList = await batchReadFromWalrus(blobIds);
```

## 🔧 Smart Contract Functions

### Profile Management
```move
// Create profile
public fun create_profile(name: String, bio: String, avatar_url: String, cover_image_url: String, ctx: &mut TxContext)

// Add link (requires ProfileCap)
public fun add_link(cap: &mut ProfileCap, profile: &mut Profile, title: String, url: String, description: String, icon: String, color: String, ctx: &mut TxContext)

// Remove link
public fun remove_link(cap: &mut ProfileCap, profile: &mut Profile, link_id: u64, ctx: &mut TxContext)
```

### SlotNFT Functions
```move
// Mint SlotNFT
public fun mint_slot_nft(ctx: &mut TxContext)

// Check NFT ownership
public fun has_slot_nft(nft: &SlotNFT, owner: address): bool

// Get NFT info
public fun get_slot_nft_info(nft: &SlotNFT): (address, u64, u64)
```

### RewardBox Functions
```move
// Mint a reward box
public fun mint_reward_box(ctx: &mut TxContext)

// Open box and claim rewards
public fun open_reward_box(box: RewardBox, profile: &mut Profile, ctx: &mut TxContext)

// Get box info
public fun get_reward_box_info(box: &RewardBox): (address, bool, u64, u64)

// Get profile XP
public fun get_profile_xp(profile: &Profile): u64
```

## 🎁 Reward Box Usage

### Frontend Integration

#### Check Unopened Boxes
```typescript
import rewardBoxService from './services/rewardBoxService';

// Get unopened boxes
const boxes = await rewardBoxService.getUnopenedRewardBoxes(userAddress);
console.log(`${boxes.length} boxes ready to open!`);

// Get stats
const stats = await rewardBoxService.getRewardStats(userAddress);
// {
//   totalBoxes: 5,
//   unopenedBoxes: 2,
//   openedBoxes: 3,
//   totalXPEarned: 150,
//   hasUnopened: true
// }
```

#### Mint and Open Box
```typescript
// Mint a new box
await rewardBoxService.mintRewardBox(signAndExecuteTransaction);

// Open the box
const result = await rewardBoxService.openRewardBox(
  boxId,
  profileId,
  signAndExecuteTransaction
);

console.log('XP earned:', result.xp_earned);
if (result.slot_nft_rewarded) {
  console.log('🎉 Jackpot! SlotNFT rewarded!');
}
```

#### Use RewardBox Component
```typescript
import RewardBox from './components/RewardBox';

<RewardBox 
  profileId={profileId}
  currentXP={profileXP}
  onXPUpdate={(newXP) => setProfileXP(newXP)}
/>
```

### Reward Probabilities

| XP Range | Probability | Rarity | SlotNFT Chance |
|----------|-------------|--------|----------------|
| 0-30 XP  | 70% | Common ✨ | 0% |
| 31-70 XP | 25% | Rare ⭐ | 0% |
| 71-89 XP | ~4% | Epic 🔥 | 0% |
| 90-100 XP | ~1% | Legendary 💎 | 100% (Jackpot!) |

---

Built with ❤️ on Sui blockchain
# hackathon-sui
# hackathon-sui
