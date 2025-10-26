interface LogoItem {
  name: string
  logo: string
  url: string
  isImage?: boolean
}

export default function LogoCarousel() {
  // Clean list of link3.to projects with reliable icons
  const logos: LogoItem[] = [
    { 
      name: 'Mocaverse', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/moca',
      isImage: true
    },
    { 
      name: 'Orderly Network', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/orderlynetwork',
      isImage: true
    },
    { 
      name: '1inch', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/1inch',
      isImage: true
    },
    { 
      name: 'Ultiverse', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/ultiversedao',
      isImage: true
    },
    { 
      name: 'Hybrid Protocol', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/hybridprotocol',
      isImage: true
    },
    { 
      name: 'Swisstronik', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/swisstronik',
      isImage: true
    },
    { 
      name: 'Particle Network', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/particle',
      isImage: true
    },
    { 
      name: 'Polyhedra Network', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/polyhedrazk',
      isImage: true
    },
    { 
      name: 'Animoca Brands', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/animocabrands',
      isImage: true
    },
    { 
      name: 'Tabi', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/treasureland',
      isImage: true
    },
    { 
      name: 'PancakeSwap', 
      logo: 'https://pancakeswap.finance/favicon.ico', 
      url: 'https://link3.to/pancakeswap',
      isImage: true
    },
    { 
      name: 'Galxe', 
      logo: 'https://galxe.com/favicon.ico', 
      url: 'https://link3.to/gal',
      isImage: true
    },
    { 
      name: 'RootData', 
      logo: 'https://rootdata.com/favicon.ico', 
      url: 'https://link3.to/rootdata',
      isImage: true
    },
    { 
      name: 'OKX Web3', 
      logo: 'https://okx.com/favicon.ico', 
      url: 'https://link3.to/okxweb3',
      isImage: true
    },
    { 
      name: 'Bitget Wallet', 
      logo: 'https://web3.bitget.com/favicon.ico', 
      url: 'https://link3.to/bitgetwalletos',
      isImage: true
    },
    { 
      name: 'Mitosis', 
      logo: 'https://mitosis.org/favicon.ico', 
      url: 'https://link3.to/mitosisorg',
      isImage: true
    },
    { 
      name: 'Islamic Coin', 
      logo: 'https://islamiccoin.net/favicon.ico', 
      url: 'https://link3.to/islamic_coin',
      isImage: true
    },
    { 
      name: 'ZetaChain', 
      logo: 'https://zetachain.com/favicon.ico', 
      url: 'https://link3.to/zetachain',
      isImage: true
    },
    { 
      name: 'ChainGPT', 
      logo: 'https://link3.to/favicon.ico', 
      url: 'https://link3.to/chaingptai',
      isImage: true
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
