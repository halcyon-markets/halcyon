// Chains viem doesn't ship with. Both pay gas in HYPE.
import { defineChain } from 'viem';

export const hyperevm = defineChain({
  id: 999, name: 'HyperEVM', nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 },
  rpcUrls: { default: { http: ['https://rpc.hyperliquid.xyz/evm'] } },
  blockExplorers: { default: { name: 'HyperEVMScan', url: 'https://hyperevmscan.io' } },
  contracts: { multicall3: { address: '0xcA11bde05977b3631167028862bE2a173976CA11' } },
});

// Kinetiq's chain; HYPE bridges in at elysium.kinetiq.xyz/bridge
export const elysium = defineChain({
  id: 99901, name: 'Elysium', nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 },
  rpcUrls: { default: { http: ['https://rpc.elysium.kinetiq.xyz'] } },
  blockExplorers: { default: { name: 'Elysium explorer', url: 'https://elysium.kinetiq.xyz/explorer' } },
  contracts: { multicall3: { address: '0xcA11bde05977b3631167028862bE2a173976CA11' } },
});
