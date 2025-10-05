export interface Token {
  name: string;
  symbol: string;
  mint: string;
  icon: string;
  decimals: number;
}

export const tokens: Token[] = [
  {
    name: "Solana",
    symbol: "SOL",
    mint: "So11111111111111111111111111111111111111112",
    icon: "/solana-logo.png",
    decimals: 9,
  },
  {
    name: "USD Coin",
    symbol: "USDC",
    mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyB7u6H",
    icon: "/usdc-logo.png",
    decimals: 6,
  },
  {
    name: "Jupiter",
    symbol: "JUP",
    mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNs997f",
    icon: "/jupiter-logo.png",
    decimals: 6,
  },
];