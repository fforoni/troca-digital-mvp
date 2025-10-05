import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppWalletProvider from "@/providers/WalletProvider";
import Header from "@/components/Header";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "troca.digital - Troca de Tokens em Solana",
  description: "Um agregador de liquidez simples e intuitivo para o ecossistema Solana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={inter.className}>
        <AppWalletProvider>
          <Toaster
            position="top-center"
            toastOptions={{
              className: '',
              style: {
                margin: '40px',
                background: '#333',
                color: '#fff',
                zIndex: 1,
              },
              duration: 5000,
            }}
          />
          <Header />
          <main className="container mx-auto p-4">{children}</main>
        </AppWalletProvider>
      </body>
    </html>
  );
}