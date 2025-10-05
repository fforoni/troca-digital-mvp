"use client";

import React, { FC, useMemo, ReactNode } from "react";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { clusterApiUrl } from "@solana/web3.js";
import "@solana/wallet-adapter-react-ui/styles.css";

// O endpoint RPC da Solana pode ser configurado através de uma variável de ambiente.
// Para a Devnet, você pode usar o `clusterApiUrl` ou um endpoint customizado.
const rpcHost =
  process.env.NEXT_PUBLIC_SOLANA_RPC_HOST ||
  clusterApiUrl("devnet");

interface AppWalletProviderProps {
  children: ReactNode;
}

const AppWalletProvider: FC<AppWalletProviderProps> = ({ children }) => {
  // A rede pode ser 'devnet', 'testnet', ou 'mainnet-beta'.
  const network = WalletAdapterNetwork.Devnet;
  const endpoint = useMemo(() => rpcHost, [network]);

  const wallets = useMemo(
    () => [
      // Adicione aqui as carteiras que você deseja suportar.
      // Ex: new PhantomWalletAdapter(), new SolflareWalletAdapter(), etc.
      // Para o MVP, deixaremos que a biblioteca detecte as carteiras instaladas.
    ],
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};

export default AppWalletProvider;