"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { useWallet } from '@solana/wallet-adapter-react';
import { VersionedTransaction, Connection } from '@solana/web3.js';
import { useDebouncedCallback } from 'use-debounce';
import toast from 'react-hot-toast';

import { Token, tokens } from '@/config/tokens';
import TokenSelectionModal from './TokenSelectionModal';

// Estabelece a conexão com o RPC da Solana a partir das variáveis de ambiente.
const rpcHost = process.env.NEXT_PUBLIC_SOLANA_RPC_HOST!;
const connection = new Connection(rpcHost);

const SwapForm = () => {
  // Hook para interagir com a carteira do usuário (obter chave pública, enviar transações).
  const { publicKey, sendTransaction } = useWallet();

  // --- Gerenciamento de Estado do Componente ---

  // Estado para controlar a visibilidade e o tipo do modal de seleção de token.
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'input' | 'output'>('input');

  // Estado para os tokens de entrada e saída selecionados.
  const [inputToken, setInputToken] = useState<Token>(tokens[0]); // Padrão: SOL
  const [outputToken, setOutputToken] = useState<Token>(tokens[1]); // Padrão: USDC

  // Estado para os valores dos campos de input e output.
  const [inputAmount, setInputAmount] = useState('');
  const [outputAmount, setOutputAmount] = useState('');

  // Estado para armazenar a resposta da cotação da API da Jupiter.
  const [quote, setQuote] = useState<any>(null);
  // Estado para controlar o status de carregamento da cotação e do swap.
  const [isFetchingQuote, setIsFetchingQuote] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);

  /**
   * Busca uma cotação da API da Jupiter.
   * Utiliza useDebouncedCallback para evitar chamadas excessivas à API enquanto o usuário digita.
   */
  const fetchQuote = useDebouncedCallback(async (amount: string) => {
    if (!amount || parseFloat(amount) <= 0) {
      setOutputAmount('');
      setQuote(null);
      return;
    }
    setIsFetchingQuote(true);
    setQuote(null);

    // Converte o valor para a menor unidade do token (ex: lamports para SOL).
    const amountInSmallestUnit = Math.floor(parseFloat(amount) * (10 ** inputToken.decimals));

    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputMint: inputToken.mint,
          outputMint: outputToken.mint,
          amount: amountInSmallestUnit.toString(),
          slippageBps: 50, // 0.5% de slippage
        }),
      });
      if (!response.ok) throw new Error('Falha ao obter cotação');

      const data = await response.json();
      setQuote(data);
      // Converte o valor de saída de volta para a unidade principal para exibição.
      const outAmount = data.outAmount / (10 ** outputToken.decimals);
      setOutputAmount(outAmount.toString());

    } catch (error) {
      console.error(error);
      toast.error('Não foi possível obter a cotação.');
      setOutputAmount('');
      setQuote(null);
    } finally {
      setIsFetchingQuote(false);
    }
  }, 500); // Debounce de 500ms

  // Efeito que dispara a busca de cotação sempre que o valor de entrada ou os tokens mudam.
  useEffect(() => {
    fetchQuote(inputAmount);
  }, [inputAmount, inputToken, outputToken, fetchQuote]);

  /**
   * Executa o processo de troca.
   */
  const handleSwap = async () => {
    if (!publicKey || !quote) {
      toast.error("Carteira não conectada ou cotação inválida.");
      return;
    }
    setIsSwapping(true);
    const toastId = toast.loading("Preparando a transação...");

    try {
      // 1. Obter a transação serializada do backend.
      const response = await fetch('/api/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteResponse: quote,
          userPublicKey: publicKey.toBase58(),
        }),
      });

      if (!response.ok) throw new Error("Falha ao criar a transação de swap.");

      // 2. Deserializar a transação.
      const { swapTransaction } = await response.json();
      const swapTransactionBuf = Buffer.from(swapTransaction, 'base64');
      const transaction = VersionedTransaction.deserialize(swapTransactionBuf);

      // 3. Pedir ao usuário para assinar e enviar a transação.
      toast.loading("Por favor, assine a transação em sua carteira...", { id: toastId });
      const txid = await sendTransaction(transaction, connection);
      toast.loading(`Transação enviada... Aguardando confirmação. Tx: ${txid.substring(0, 20)}...`, { id: toastId });

      // 4. Confirmar a transação na rede.
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        blockhash,
        lastValidBlockHeight,
        signature: txid,
      });

      toast.success(`Troca concluída com sucesso!`, { id: toastId, duration: 5000 });

    } catch (error: any) {
      console.error("Erro no swap:", error);
      const message = error.message || "Ocorreu um erro durante a troca.";
      toast.error(message, { id: toastId });
    } finally {
      setIsSwapping(false);
      // Limpa o formulário após a troca.
      setInputAmount('');
      setOutputAmount('');
      setQuote(null);
    }
  };

  // Funções para controlar o modal de seleção de token.
  const openModal = (type: 'input' | 'output') => {
    setModalType(type);
    setModalOpen(true);
  };

  const handleSelectToken = (token: Token) => {
    if (modalType === 'input') {
      // Troca os tokens se o usuário selecionar o mesmo token para entrada e saída.
      if (token.mint === outputToken.mint) setOutputToken(inputToken);
      setInputToken(token);
    } else {
      if (token.mint === inputToken.mint) setInputToken(outputToken);
      setOutputToken(token);
    }
  };

  // Determina o texto a ser exibido no botão principal.
  const getButtonText = () => {
    if (!publicKey) return "Conecte a Carteira";
    if (isFetchingQuote) return "Obtendo Cotação...";
    if (isSwapping) return "Processando...";
    if (!quote) return "Insira um valor";
    return "Trocar";
  }

  return (
    <>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md mx-auto mt-10">
        <h2 className="text-xl font-semibold text-white mb-4">Trocar Tokens</h2>

        <div className="bg-gray-700 p-4 rounded-lg mb-4">
          <label className="text-sm text-gray-400">Você envia</label>
          <div className="flex items-center justify-between mt-2">
            <input
              type="number"
              placeholder="0.0"
              value={inputAmount}
              onChange={(e) => setInputAmount(e.target.value)}
              className="bg-transparent text-2xl text-white w-full focus:outline-none"
              disabled={isSwapping}
            />
            <button
              onClick={() => openModal('input')}
              className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-full flex items-center shrink-0"
            >
              <Image src={inputToken.icon} alt={inputToken.name} width={24} height={24} className="mr-2 rounded-full" />
              {inputToken.symbol}
            </button>
          </div>
        </div>

        <div className="bg-gray-700 p-4 rounded-lg mb-4">
          <label className="text-sm text-gray-400">Você recebe</label>
          <div className="flex items-center justify-between mt-2">
             <input
              type="number"
              placeholder="0.0"
              readOnly
              value={outputAmount}
              className="bg-transparent text-2xl text-white w-full focus:outline-none"
            />
            <button
              onClick={() => openModal('output')}
              className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-full flex items-center shrink-0"
            >
              <Image src={outputToken.icon} alt={outputToken.name} width={24} height={24} className="mr-2 rounded-full" />
              {outputToken.symbol}
            </button>
          </div>
        </div>

        <button
          onClick={handleSwap}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          disabled={!publicKey || !quote || isSwapping || isFetchingQuote}
        >
          {getButtonText()}
        </button>
      </div>

      <TokenSelectionModal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        onSelectToken={handleSelectToken}
      />
    </>
  );
};

export default SwapForm;