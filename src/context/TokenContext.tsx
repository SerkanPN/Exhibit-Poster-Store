import React, { createContext, useContext, useState, ReactNode } from 'react';

interface TokenContextType {
  tokens: number;
  addTokens: (amount: number) => void;
  useToken: () => boolean;
}

const TokenContext = createContext<TokenContextType | undefined>(undefined);

export function TokenProvider({ children }: { children: ReactNode }) {
  const [tokens, setTokens] = useState<number>(5); // Start with 5 free tokens for demo

  const addTokens = (amount: number) => {
    setTokens((prev) => prev + amount);
  };

  const useToken = () => {
    if (tokens > 0) {
      setTokens((prev) => prev - 1);
      return true;
    }
    return false;
  };

  return (
    <TokenContext.Provider value={{ tokens, addTokens, useToken }}>
      {children}
    </TokenContext.Provider>
  );
}

export function useTokens() {
  const context = useContext(TokenContext);
  if (context === undefined) {
    throw new Error('useTokens must be used within a TokenProvider');
  }
  return context;
}
