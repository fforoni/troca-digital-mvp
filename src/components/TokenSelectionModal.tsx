"use client";

import React from "react";
import Image from "next/image";
import { Token, tokens } from "@/config/tokens";

interface TokenSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectToken: (token: Token) => void;
}

const TokenSelectionModal: React.FC<TokenSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelectToken,
}) => {
  if (!isOpen) return null;

  const handleTokenClick = (token: Token) => {
    onSelectToken(token);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">Selecione um Token</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>
        <ul className="space-y-2">
          {tokens.map((token) => (
            <li
              key={token.mint}
              onClick={() => handleTokenClick(token)}
              className="flex items-center p-3 rounded-lg hover:bg-gray-700 cursor-pointer"
            >
              <Image src={token.icon} alt={token.name} width={32} height={32} className="mr-3" />
              <div>
                <p className="font-medium text-white">{token.symbol}</p>
                <p className="text-sm text-gray-400">{token.name}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TokenSelectionModal;