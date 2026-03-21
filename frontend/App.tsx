import { useMemo, useState } from 'react';
import type { Address } from 'viem';
import { buildDelegationRequest } from '../src/delegation/shared';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] | object }) => Promise<unknown>;
    };
  }
}

const defaultToken = '0xcebA9300f2b948710d2653dD7B07f33A8B32118C';

function truncateAddress(value: string) {
  if (!value) return '';
  if (value.length <= 12) return value;
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

export function App() {
  const defaultSessionAddress = useMemo(
    () => (import.meta.env.VITE_DELTA_RAIL_SESSION_ADDRESS as string | undefined) || '',
    []
  );

  const [walletAddress, setWalletAddress] = useState('');
  const [sessionAddress, setSessionAddress] = useState(defaultSessionAddress);
  const [maxAmount, setMaxAmount] = useState('2');
  const [result, setResult] = useState('');
  const [status, setStatus] = useState('');

  async function connectWallet() {
    if (!window.ethereum) {
      setStatus('MetaMask not found.');
      return;
    }

    try {
      const accounts = (await window.ethereum.request({ method: 'eth_requestAccounts' })) as string[];
      setWalletAddress(accounts[0] || '');
      setStatus(accounts[0] ? 'Wallet connected.' : 'No wallet returned.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error));
    }
  }

  function disconnectWallet() {
    setWalletAddress('');
    setResult('');
    setStatus('Wallet disconnected.');
  }

  async function buildRequest() {
    if (!walletAddress) {
      setStatus('Connect MetaMask first.');
      return;
    }

    if (!sessionAddress) {
      setStatus('Missing VITE_DELTA_RAIL_SESSION_ADDRESS.');
      return;
    }

    setStatus('Building request...');

    const request = await buildDelegationRequest({
      delegatorAddress: walletAddress as Address,
      delegateAddress: sessionAddress as Address,
      tokenAddress: defaultToken as Address,
      tokenSymbol: 'USDC',
      maxAmount,
    });

    setResult(JSON.stringify(request, null, 2));
    setStatus(request.smartAccountsKitSupported ? 'Request built.' : request.warning || 'Request built with warning.');
  }

  return (
    <main className="page">
      <div className="box">
        <h1>Delta Rail</h1>
        <p className="sub">Grant your Delta Rail agent a maximum USDC spending permission by entering the agent wallet address below.</p>

        <button onClick={walletAddress ? disconnectWallet : connectWallet}>
          {walletAddress ? 'Disconnect Wallet' : 'Connect MetaMask'}
        </button>

        {walletAddress ? <p className="address">Connected: {truncateAddress(walletAddress)}</p> : null}
        <input value={sessionAddress} onChange={(e) => setSessionAddress(e.target.value)} placeholder="Delta Rail session account" />
        <input value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} placeholder="Maximum USDC Delta Rail can spend" />

        <button onClick={buildRequest}>Create Delta Rail Permission</button>

        <div className="status">{status}</div>
        <pre>{result || 'Request output appears here.'}</pre>
      </div>
    </main>
  );
}
