import { ConnectButton } from '@mysten/dapp-kit';

export default function SimpleWalletModal() {
  return (
    <div className="flex items-center justify-center">
      <ConnectButton 
        className="btn-primary"
        style={{
          background: 'linear-gradient(135deg, #D4AF37 0%, #FFD369 100%)',
          color: '#0E0E10',
          border: 'none',
          borderRadius: '0.5rem',
          padding: '0.75rem 1.5rem',
          fontSize: '0.875rem',
          fontWeight: '600',
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 4px 14px 0 rgba(212, 175, 55, 0.25)',
        }}
      />
    </div>
  );
}
