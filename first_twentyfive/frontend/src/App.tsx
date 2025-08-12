// App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PlayPage from './pages/PlayPage';
import TournamentPage from './pages/TournamentPage';
import { GameStateProvider } from './context/GameStateContext';
import { PlayerProvider } from './context/PlayerContext';
import { TournamentProvider } from './context/TournamentContext';

function App() {
  return (
    <PlayerProvider>
      <TournamentProvider>
        <GameStateProvider>
          <Router>
            <Routes>
              <Route path="/" element={<TournamentPage />} />
              <Route path="/tournament" element={<TournamentPage />} />
              <Route path="/play" element={<PlayPage />} />
            </Routes>
          </Router>
        </GameStateProvider>
      </TournamentProvider>
    </PlayerProvider>
  );
}

export default App;

// {/* <Router>...</Router>
// ルーティング全体を囲うコンテナ。
// ブラウザのURLと表示するコンポーネントを結びつけてくれます。 */}

// {/* <Routes>...</Routes>
// 複数の <Route> をまとめるもの。
// URLに応じてどの画面（コンポーネント）を表示するかを定義します。 */}

// {/* <Route path="/" element={<AliasInput />} />
// URLが /（つまりトップページ）なら AliasInput を表示。 */}

// {/* <Route path="/play" element={<h2>ゲーム画面（仮）</h2>} />
// /play にアクセスすると「ゲーム画面（仮）」と表示される */}