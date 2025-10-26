interface LogoItem {
  name: string
  logo: string
  url: string
  isImage?: boolean
}

export default function LogoCarousel() {
  // DeFi Coins & Tokens with emoji fallbacks
  const logos: LogoItem[] = [
    { 
      name: 'SUI', 
      logo: '💧', 
      url: 'https://sui.io',
      isImage: false
    },
    { 
      name: 'Bitcoin', 
      logo: '₿', 
      url: 'https://bitcoin.org',
      isImage: false
    },
    { 
      name: 'Ethereum', 
      logo: '⟠', 
      url: 'https://ethereum.org',
      isImage: false
    },
    { 
      name: 'USDC', 
      logo: '💵', 
      url: 'https://www.circle.com/usdc',
      isImage: false
    },
    { 
      name: 'USDT', 
      logo: '💰', 
      url: 'https://tether.to',
      isImage: false
    },
    { 
      name: 'Uniswap', 
      logo: '🦄', 
      url: 'https://uniswap.org',
      isImage: false
    },
    { 
      name: 'Chainlink', 
      logo: '🔗', 
      url: 'https://chain.link',
      isImage: false
    },
    { 
      name: 'Aave', 
      logo: '👻', 
      url: 'https://aave.com',
      isImage: false
    },
    { 
      name: 'Compound', 
      logo: '🏛️', 
      url: 'https://compound.finance',
      isImage: false
    },
    { 
      name: 'MakerDAO', 
      logo: '🏦', 
      url: 'https://makerdao.com',
      isImage: false
    },
    { 
      name: 'Curve', 
      logo: '📈', 
      url: 'https://curve.fi',
      isImage: false
    },
    { 
      name: 'Lido', 
      logo: '🔱', 
      url: 'https://lido.fi',
      isImage: false
    },
    { 
      name: 'Polygon', 
      logo: '🟣', 
      url: 'https://polygon.technology',
      isImage: false
    },
    { 
      name: 'Avalanche', 
      logo: '🔴', 
      url: 'https://avax.network',
      isImage: false
    },
    { 
      name: 'Solana', 
      logo: '◎', 
      url: 'https://solana.com',
      isImage: false
    },
    { 
      name: 'Cosmos', 
      logo: '⚛️', 
      url: 'https://cosmos.network',
      isImage: false
    },
    { 
      name: 'PancakeSwap', 
      logo: '🥞', 
      url: 'https://pancakeswap.finance',
      isImage: false
    },
    { 
      name: 'Arbitrum', 
      logo: '🔷', 
      url: 'https://arbitrum.io',
      isImage: false
    },
    { 
      name: 'Optimism', 
      logo: '🔴', 
      url: 'https://optimism.io',
      isImage: false
    },
    { 
      name: 'The Graph', 
      logo: '📊', 
      url: 'https://thegraph.com',
      isImage: false
    }
  ]

  // Multiple duplicates for continuous seamless scroll
  const duplicatedLogos = [...logos, ...logos, ...logos, ...logos]

  return (
    <div className="relative overflow-hidden py-8">
      {/* Gradient overlays */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#0E0E10] to-transparent z-10"></div>
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#0E0E10] to-transparent z-10"></div>
      
      {/* Carousel container */}
      <div className="flex gap-x-8 pr-8 animate-scroll">
        {duplicatedLogos.map((logo, index) => (
          <a
            key={`${logo.name}-${index}`}
            href={logo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 group relative"
            title={`Visit ${logo.name}`}
          >
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-[#1F1F23] to-[#1B263B] flex items-center justify-center border border-[#D4AF37]/20 hover:border-[#D4AF37]/50 transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-[#D4AF37]/20 overflow-hidden">
              {logo.isImage ? (
                <img 
                  src={logo.logo} 
                  alt={logo.name}
                  className="w-8 h-8 object-contain group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    // Fallback to emoji if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = `<span class="text-2xl group-hover:scale-110 transition-transform duration-300">🔗</span>`;
                    }
                  }}
                />
              ) : (
                <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                  {logo.logo}
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
      
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D4AF37]/5 to-transparent animate-pulse"></div>
    </div>
  )
}
