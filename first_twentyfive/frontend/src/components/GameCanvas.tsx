import { useEffect, useRef, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { useNavigate } from 'react-router-dom';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 400;
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const PADDLE_SPEED = 4;
const BALL_RADIUS = 8;
const BALL_SPEED = 4;
const MAX_SCORE = 2;
let animationId: number;
const GameCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftPaddleY = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const rightPaddleY = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const keysPressed = useRef<Record<string, boolean>>({});

  const ballX = useRef(CANVAS_WIDTH / 2);
  const ballY = useRef(CANVAS_HEIGHT / 2);
  const ballVelX = useRef(BALL_SPEED);
  const ballVelY = useRef(BALL_SPEED);

  const scoreLeft = useRef(0);
  const scoreRight = useRef(0);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [showCanvas, setShowCanvas] = useState(true); // ✅ canvas表示制御

  const alias = localStorage.getItem('alias') || 'Unknown';
  const navigate = useNavigate();
  const sendScore = async () => {
    try {
      const score = scoreLeft.current;
      const res = await fetch('https://localhost:3001/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player: alias, score }),
      });
      if (!res.ok) throw new Error('Failed to send score');
      console.log('Score sent to backend:', alias, score);
    } catch (err) {
      console.error('Score send error:', err);
    }
  };

  

  const resetBall = (direction: number) => {
    ballX.current = CANVAS_WIDTH / 2;
    ballY.current = CANVAS_HEIGHT / 2;
    ballVelX.current = BALL_SPEED * direction;
    ballVelY.current = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => (keysPressed.current[e.key] = true);
    const handleKeyUp = (e: KeyboardEvent) => (keysPressed.current[e.key] = false);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
    const { currentMatch, setCurrentMatch, setMatches, setTournamentWinner } = useTournament();
    const reportMatchWinner = async (winner: string) => {
    const res = await fetch('https://localhost:3001/tournament/winner', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ winner }),
    });
    const data = await res.json();
    if (data.matches) {
        setMatches(data.matches); // ⬅ 対戦履歴を更新！
    }
    if (data.nextMatch) {
      setCurrentMatch(data.nextMatch); // 次の対戦に進む
    } else {
      console.log('🏆 トーナメント終了！');
      setCurrentMatch(null);
      setTournamentWinner(winner); // トーナメントの優勝者を設定
    }
    setTimeout(() => {
      navigate('/');
    }, 2000);
  };

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      if (gameOver) return;

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // 左プレイヤー操作
      if (keysPressed.current['w'] && leftPaddleY.current > 0)
        leftPaddleY.current -= PADDLE_SPEED;
      if (keysPressed.current['s'] && leftPaddleY.current < CANVAS_HEIGHT - PADDLE_HEIGHT)
        leftPaddleY.current += PADDLE_SPEED;

      // 右パドル（CPU）
      const cpuCenter = rightPaddleY.current + PADDLE_HEIGHT / 2;
      if (ballY.current < cpuCenter - 10) rightPaddleY.current -= PADDLE_SPEED * 0.7;
      else if (ballY.current > cpuCenter + 10) rightPaddleY.current += PADDLE_SPEED * 0.7;
      rightPaddleY.current = Math.max(
        0,
        Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, rightPaddleY.current)
      );

      // ボール移動
      ballX.current += ballVelX.current;
      ballY.current += ballVelY.current;

      // 壁
      if (ballY.current < BALL_RADIUS || ballY.current > CANVAS_HEIGHT - BALL_RADIUS) {
        ballVelY.current *= -1;
      }

      // 左パドル当たり判定
      if (
        ballX.current - BALL_RADIUS < 20 &&
        ballY.current > leftPaddleY.current &&
        ballY.current < leftPaddleY.current + PADDLE_HEIGHT
      ) {
        ballVelX.current *= -1;
        ballX.current = 20 + BALL_RADIUS;
      }

      // 右パドル当たり判定
      if (
        ballX.current + BALL_RADIUS > CANVAS_WIDTH - 20 &&
        ballY.current > rightPaddleY.current &&
        ballY.current < rightPaddleY.current + PADDLE_HEIGHT
      ) {
        ballVelX.current *= -1;
        ballX.current = CANVAS_WIDTH - 20 - BALL_RADIUS;
      }
      // 得点判定
      if (ballX.current < 0) {
        scoreRight.current += 1;
    if (scoreRight.current >= MAX_SCORE) {
           setWinner(currentMatch?.player2 || 'CPU');
            setGameOver(true);
            sendScore();
            reportMatchWinner(currentMatch?.player2 || 'CPU');
        }
        resetBall(1);
      }

    if (ballX.current > CANVAS_WIDTH) {
        scoreLeft.current += 1;
        if (scoreLeft.current >= MAX_SCORE) {
            const winnerName = currentMatch?.player1 || 'You';
            setWinner(winnerName);
            setGameOver(true);
            sendScore();
            reportMatchWinner(winnerName);
        }
        resetBall(-1);
    }

      // 描画
      ctx.fillStyle = 'white';
      ctx.fillRect(10, leftPaddleY.current, PADDLE_WIDTH, PADDLE_HEIGHT);
      ctx.fillRect(CANVAS_WIDTH - 20, rightPaddleY.current, PADDLE_WIDTH, PADDLE_HEIGHT);

      ctx.beginPath();
      ctx.arc(ballX.current, ballY.current, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '24px Arial';
      ctx.fillText(`${scoreLeft.current} : ${scoreRight.current}`, CANVAS_WIDTH / 2 - 30, 30);

      animationId = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(animationId);
  }, [gameOver]);

  // ✅ ゲーム終了後に3秒でcanvasを非表示
  useEffect(() => {
    if (gameOver) {
      const timeout = setTimeout(() => setShowCanvas(false), 1000);
      return () => clearTimeout(timeout);
    }
  }, [gameOver]);

  return (
    <div style={{ backgroundColor: 'black', padding: '1em' }}>
      {gameOver && (
        <h2 style={{ color: 'white', textAlign: 'center' }}>
          {winner} wins!
        </h2>
      )}
      {showCanvas && (
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{ border: '2px solid white', background: 'black' }}
        />
      )}
    </div>
  );
};

export default GameCanvas;
