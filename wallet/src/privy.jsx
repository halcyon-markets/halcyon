import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { PrivyProvider, usePrivy, useWallets } from '@privy-io/react-auth';
import { arbitrum, mainnet, base, optimism } from 'viem/chains';
import { hyperevm, elysium } from './chains.js';

export function mount(W, APP_ID, CFG) {

function Bridge() {
  const { ready, authenticated, login, logout } = usePrivy();
  const { wallets } = useWallets();
  useEffect(() => { W._login = login; W._logout = logout; }, [login, logout]);
  useEffect(() => {
    let off = false;
    (async () => {
      W.ready = ready;
      const w = authenticated && wallets && wallets[0];
      if (w) {
        const p = await w.getEthereumProvider();
        if (off) return;
        W._provider = p; W.address = w.address; W.label = w.walletClientType === 'privy' ? 'Embedded wallet' : (w.walletClientType || 'Wallet');
      } else { W._provider = null; W.address = null; W.label = null; }
      W._emit();
    })();
    return () => { off = true; };
  }, [ready, authenticated, wallets]);
  return null;
}
{
  const el = document.createElement('div'); el.id = 'privy-root'; document.body.appendChild(el);
  createRoot(el).render(
    <PrivyProvider appId={APP_ID} config={{
      appearance: { theme: 'dark', accentColor: CFG.accent || '#F2A65A', walletChainType: 'ethereum-only', showWalletLoginFirst: true },
      loginMethods: CFG.loginMethods || ['wallet', 'email'],
      embeddedWallets: { ethereum: { createOnLogin: 'users-without-wallets' } },
      defaultChain: arbitrum,
      supportedChains: [arbitrum, mainnet, base, optimism, hyperevm, elysium],
    }}>
      <Bridge />
    </PrivyProvider>
  );
}

}
