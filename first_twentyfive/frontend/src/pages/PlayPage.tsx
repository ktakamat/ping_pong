import GameCanvas from '../components/GameCanvas';

const PlayPage = () => {
  return (
    <div style={{ backgroundColor: 'black', minHeight: '100vh' }}>
      <GameCanvas />
    </div>
  );
};

export default PlayPage;

// [画面表示時]
// ↓
// 1. localStorage から 自分の alias を取得
// 2. サーバー（/players）に fetch して、プレイヤー一覧を取得
// 3. 3秒ごとに fetch を繰り返して最新の一覧に更新
// 4. alias とプレイヤー名を画面に表示