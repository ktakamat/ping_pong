// src/context/TournamentContext.tsx

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface Match {
  player1: string;
  player2: string;
  winner?: string;
}

// 🔸 コンテキストの型定義
interface TournamentContextType {
  currentMatch: Match | null;
  setCurrentMatch: (match: Match | null) => void;
  matches: Match[];
  setMatches: (matches: Match[]) => void;
  tournamentWinner: string | null;
  setTournamentWinner: (winner: string | null) => void;
}

// 🔹 Context 作成（undefined 初期値で null ガードを強制）
const TournamentContext = createContext<TournamentContextType | undefined>(undefined);

// 🔸 Provider コンポーネント
export const TournamentProvider = ({ children }: { children: ReactNode }) => {
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [tournamentWinner, setTournamentWinner] = useState<string | null>(null);

  return (
    <TournamentContext.Provider
      value={{
        currentMatch,
        setCurrentMatch,
        matches,
        setMatches,
        tournamentWinner,
        setTournamentWinner,
      }}
    >
      {children}
    </TournamentContext.Provider>
  );
};

// 🔸 カスタムフック（必ず Provider 内で使うよう強制）
export const useTournament = () => {
  const context = useContext(TournamentContext);
  if (!context) {
    throw new Error('useTournament must be used within a TournamentProvider');
  }
  return context;
};
