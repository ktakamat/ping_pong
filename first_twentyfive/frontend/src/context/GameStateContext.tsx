// src/context/GameStateContext.tsx

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
// ゲームの状態を列挙型で定義
export type GameState = 'waiting' | 'inGame' | 'finished';

// Context の型定義
interface GameStateContextType {
  gameState: GameState;
  setGameState: (state: GameState) => void;
}

// Context の作成（初期値は undefined）
const GameStateContext = createContext<GameStateContextType | undefined>(undefined);

// Provider コンポーネント
export const GameStateProvider = ({ children }: { children: ReactNode }) => {
  const [gameState, setGameState] = useState<GameState>('waiting'); // 初期状態は waiting

  return (
    <GameStateContext.Provider value={{ gameState, setGameState }}>
      {children}
    </GameStateContext.Provider>
  );
};

// useGameState フック（Context を簡単に使えるようにする）
export const useGameState = () => {
  const context = useContext(GameStateContext);
  if (!context) {
    throw new Error('useGameState must be used within a GameStateProvider');
  }
  return context;
};
