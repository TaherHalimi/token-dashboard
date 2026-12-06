import { useState } from "react";
import { useAccount, useBalance, useConnect, useDisconnect, useReadContracts, useSwitchChain } from "wagmi";
import { mainnet, sepolia } from "wagmi/chains";
import { erc20Abi, formatUnits, isAddress } from "viem";
import "./App.css";

function TokenLookup({ owner }: { owner: `0x${string}` }) {
  const [input, setInput] = useState("");
  const token = isAddress(input) ? input : undefined;
  const base = { address: token, abi: erc20Abi } as const;

  const { data, isLoading, isError } = useReadContracts({
    contracts: [
      { ...base, functionName: "symbol" },
      { ...base, functionName: "decimals" },
      { ...base, functionName: "balanceOf", args: [owner] },
    ],
    query: { enabled: !!token },
  });

  const [symbol, decimals, balance] = data ?? [];
  const ok = symbol?.status === "success" && decimals?.status === "success" && balance?.status === "success";

  return (
    <section>
      <h2>Token balance</h2>
      <input
        placeholder="ERC-20 contract address (0x...)"
        value={input}
        onChange={(e) => setInput(e.target.value.trim())}
      />
      {input && !token && <p className="warn">Not a valid address.</p>}
      {token && isLoading && <p>Loading...</p>}
      {token && !isLoading && (isError || !ok) && <p className="warn">Could not read this token on the current network.</p>}
      {ok && (
        <p className="big">
          {formatUnits(balance.result as bigint, decimals.result as number)} {symbol.result as string}
        </p>
      )}
    </section>
  );
}

export default function App() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, error } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const { data: eth } = useBalance({ address });

  return (
    <main>
      <h1>Token Dashboard</h1>
      <p className="muted">Read-only wallet dashboard. It never asks you to sign or send anything.</p>

      {!isConnected ? (
        <>
          <button onClick={() => connect({ connector: connectors[0] })}>Connect wallet</button>
          {error && <p className="warn">{error.message}</p>}
        </>
      ) : (
        <>
          <section>
            <p className="mono">{address}</p>
            <p className="big">
              {eth ? `${Number(formatUnits(eth.value, eth.decimals)).toFixed(4)} ${eth.symbol}` : "..."}
            </p>
            <div className="row">
              <button disabled={chainId === sepolia.id} onClick={() => switchChain({ chainId: sepolia.id })}>
                Sepolia
              </button>
              <button disabled={chainId === mainnet.id} onClick={() => switchChain({ chainId: mainnet.id })}>
                Mainnet
              </button>
              <button onClick={() => disconnect()}>Disconnect</button>
            </div>
          </section>
          <TokenLookup owner={address!} />
        </>
      )}
    </main>
  );
}
