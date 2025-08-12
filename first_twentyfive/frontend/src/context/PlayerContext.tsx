// src/context/PlayerContext.tsx

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
// 🔸 alias の型定義（空文字列で始まる）
interface PlayerContextType {
  alias: string;
  setAlias: (name: string) => void;
}


// 🔸 デフォルト値を設定（中身は空）
const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

// 🔸 Providerコンポーネント（状態を包み込むための箱）
export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [alias, setAlias] = useState('');

  return (
    <PlayerContext.Provider value={{ alias, setAlias }}>
      {children}
    </PlayerContext.Provider>
  );
};

// 🔸 外部から context を使うための関数
export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
