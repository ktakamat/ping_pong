import { useEffect, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { useNavigate } from 'react-router-dom';

const TournamentPage = () => {
  const { currentMatch, setCurrentMatch, matches, setMatches } = useTournament();
  const navigate = useNavigate();
  const [players, setPlayers] = useState<string[]>([]);
  const [alias, setAlias] = useState<string>('');
  const { tournamentWinner } = useTournament();

  const addPlayer = async () => {
    if (!alias.trim()) return;
    try {
      const res = await fetch('https://localhost:3001/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alias }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlias('');
        fetchPlayers();
      } else {
        alert(data.error || '登録エラー');
      }
    } catch (err) {
      console.error('登録失敗:', err);
    }
  };

  const fetchPlayers = async () => {
    const res = await fetch('https://localhost:3001/players');
    const data = await res.json();
    setPlayers(data.players);
  };

  const createTournament = async () => {
    const res = await fetch('https://localhost:3001/tournament/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ players }),
    });
    const data = await res.json();
    setMatches(data.matches);
    setCurrentMatch(data.matches[0]);
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  return (
    <div style={{ padding: '2rem', backgroundColor: '#e9f0f5', minHeight: '100vh', color: '#333' }}>
      <h1 style={{ textAlign: 'center', color: '#222' }}>🏓 トーナメント</h1>

      {/* プレイヤー入力 */}
      <div style={{ margin: '1rem 0', display: 'flex', justifyContent: 'center' }}>
        <input
          type="text"
          placeholder="プレイヤー名を入力"
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          style={{
            padding: '0.5rem',
            marginRight: '0.5rem',
            borderRadius: '6px',
            border: '1px solid #888',
            width: '200px',
            backgroundColor: '#fff',
            color: '#000'
          }}
        />
        <button
          onClick={addPlayer}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#1565c0',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 'bold'
          }}
        >
          追加
        </button>
      </div>

      {/* プレイヤー一覧 */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          justifyContent: 'center',
          marginBottom: '2rem',
        }}
      >
        {players.map((player, index) => (
          <div
            key={index}
            style={{
              backgroundColor: '#ffffff',
              padding: '1rem',
              borderRadius: '8px',
              boxShadow: '0 0 8px rgba(0,0,0,0.15)',
              width: '140px',
              textAlign: 'center',
              color: '#000'
            }}
          >
            {player}
          </div>
        ))}
      </div>

      {/* トーナメント開始ボタン */}
      {players.length >= 2 && (
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <button
            onClick={createTournament}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: '#2e7d32',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            トーナメント開始
          </button>
        </div>
      )}

      {/* 対戦履歴 */}
      {matches.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ textAlign: 'center' }}>📋 対戦履歴</h3>
          {matches.map((match, index) => (
            <div
              key={index}
              style={{
                background: '#fff',
                margin: '0.5rem auto',
                padding: '1rem',
                maxWidth: '400px',
                borderRadius: '6px',
                boxShadow: '0 0 5px rgba(0,0,0,0.1)',
              }}
            >
              {match.player1} vs {match.player2} → 勝者: <strong>{match.winner || '未決定'}</strong>
            </div>
          ))}
        </div>
      )}

      {/* 対戦中 → 試合開始 */}
      {currentMatch && (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <h2>現在の対戦: {currentMatch.player1} vs {currentMatch.player2}</h2>
          <button
            onClick={() => navigate('/play')}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: '#6a1b9a',
              color: '#fff',
              borderRadius: '6px',
              fontWeight: 'bold',
            }}
          >
            試合開始
          </button>
        </div>
      )}
      {tournamentWinner && (
        <div style={{
        marginTop: '3rem',
        padding: '1.5rem',
        backgroundColor: '#ffe082',
        borderRadius: '8px',
        textAlign: 'center',
        boxShadow: '0 0 10px rgba(0,0,0,0.2)',
        fontWeight: 'bold',
        fontSize: '1.5rem',
        color: '#4e342e'
    }}>
        🏆 優勝者: {tournamentWinner}
          </div>
)}
    </div>
  );
};

export default TournamentPage;
