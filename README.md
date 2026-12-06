# token-dashboard

A small read-only web3 dashboard: connect a browser wallet, see your ETH balance, switch between Sepolia and Mainnet, and look up your balance of any ERC-20 token by contract address.

It never requests signatures or transactions.

## Stack

React 19, TypeScript, Vite, [wagmi](https://wagmi.sh) v3, [viem](https://viem.sh), TanStack Query.

## Run

```bash
npm install
npm run dev
```

Needs a browser wallet extension (MetaMask, Rabby, etc.). Use Sepolia and a test token such as your own deployment of [erc20-token-starter](https://github.com/TaherHalimi/erc20-token-starter).

## How it works

- `src/main.tsx` sets up the wagmi config (Sepolia + Mainnet, injected wallet, public RPC).
- `src/App.tsx` reads the balance with `useBalance`, and batches `symbol`, `decimals` and `balanceOf` into one `useReadContracts` call using viem's `erc20Abi`.
- Inputs are checked with `isAddress` before any network call, and failed reads show a message instead of crashing.

## Next ideas

Token list per chain, ENS names, transaction history.

## License

MIT
