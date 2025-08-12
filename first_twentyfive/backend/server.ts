import Fastify from 'fastify';
import cors from '@fastify/cors';
import fs from 'fs';
import path from 'path';

// HTTPS対応
const fastify = Fastify({
  https: {
    key: fs.readFileSync(path.join('/etc/ssl/localhost.key')),
    cert: fs.readFileSync(path.join('/etc/ssl/localhost.crt')),
  },
});

await fastify.register(cors, {
  origin: 'https://localhost',
});

// ==========================
// データ管理
// ==========================

const registeredAliases = new Set<string>();

type ScoreRecord = {
  player: string;
  score: number;
  timestamp: number;
};

const scores: ScoreRecord[] = [];

type Match = {
  player1: string;
  player2: string;
  winner: string | null;
};

type Tournament = {
  players: string[];
  rounds: Match[][];
  currentRoundIndex: number;
  currentMatchIndex: number;
  winner?: string;
};

let tournament: Tournament | null = null;

// ==========================
// Utility
// ==========================

function generateNextRound(previousRound: Match[]): Match[] {
  const winners = previousRound
    .map((match) => match.winner)
    .filter((w): w is string => typeof w === 'string');
  if (winners.length === 1) {
    return [];
  }
  if (winners.length % 2 === 1) {
    winners.push('BYE');
  }
  const nextRound: Match[] = [];
  for (let i = 0; i < winners.length; i += 2) {
    nextRound.push({
      player1: winners[i],
      player2: winners[i + 1],
      winner: null,
    });
  }
  return nextRound;
}

// ==========================
// エンドポイント
// ==========================

// 🔸 プレイヤー登録
fastify.post('/register', async (request, reply) => {
  const { alias } = request.body as { alias: string };
  if (!alias || alias.trim() === '') {
    return reply.status(400).send({ error: 'Alias is required' });
  }
  if (registeredAliases.has(alias)) {
    return reply.status(400).send({ error: 'Alias already registered' });
  }
  registeredAliases.add(alias);
  console.log(`Registered alias: ${alias}`);
  return { status: 'ok' };
});

// 🔹 プレイヤー取得
fastify.get('/players', async () => {
  return { players: Array.from(registeredAliases) };
});

// 🔸 スコア送信
fastify.post('/scores', async (request, reply) => {
  const { player, score } = request.body as { player: string; score: number };
  if (!player || typeof score !== 'number') {
    return reply.status(400).send({ error: 'Invalid score data' });
  }
  const record: ScoreRecord = { player, score, timestamp: Date.now() };
  scores.push(record);
  console.log(`Score received: ${player} - ${score}`);
  return { status: 'ok' };
});

// 🔹 スコア取得
fastify.get('/scores', async () => {
  return { scores };
});

// 🔸 トーナメント作成
fastify.post('/tournament/create', async (request, reply) => {
  const { players } = request.body as { players: string[] };
  if (!players || players.length < 2) {
    return reply.status(400).send({ error: 'At least two players required' });
  }

  const matches: Match[] = [];
  for (let i = 0; i < players.length; i += 2) {
    matches.push({
      player1: players[i],
      player2: players[i + 1] || 'BYE',
      winner: null,
    });
  }

  tournament = {
    players,
    rounds: [matches],
    currentRoundIndex: 0,
    currentMatchIndex: 0,
  };

  return {
    status: 'tournament_created',
    matches: matches,
  };
});

// 🔹 勝者報告 → 次の試合 or 優勝
fastify.post('/tournament/winner', async (request, reply) => {
  const { winner } = request.body as { winner: string };
  if (!tournament) return reply.status(400).send({ error: 'No active tournament' });

  const currentRound = tournament.rounds[tournament.currentRoundIndex];
  const match = currentRound[tournament.currentMatchIndex];

  if (!match || match.winner !== null) {
    return reply.status(400).send({ error: 'Invalid match' });
  }

  match.winner = winner;
  tournament.currentMatchIndex += 1;

  // ラウンド終了
  if (tournament.currentMatchIndex >= currentRound.length) {
    const nextRound = generateNextRound(currentRound);
    tournament.currentMatchIndex = 0;
    tournament.currentRoundIndex += 1;

    if (nextRound.length === 0) {
      tournament.winner = winner;
      console.log('🏆 Tournament finished. Champion:', winner);
      return reply.send({
        status: 'tournament_finished',
        winner,
        matches: tournament.rounds.flat(),
      });
    }

    tournament.rounds.push(nextRound);
  }

  const nextRound = tournament.rounds[tournament.currentRoundIndex];
  const nextMatch = nextRound[tournament.currentMatchIndex];

  return reply.send({
    status: 'match_completed',
    nextMatch,
    matches: tournament.rounds.flat(),
  });
});

// ==========================
// 起動
// ==========================

fastify.listen({ port: 3001, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`✅ Fastify running at ${address}`);
});

// サーバーを 3001番のポート で起動する。
// 起動に失敗したらエラーを出して終了。
// 成功したら「サーバー動いてるよ」とログに表示。
// Fastify「3001番の入り口でお店開けたよー！」

// Fastify を読み込んで
// HTTPSの準備をして
// CORSの許可を出して
// 名前の登録受付をして
// プレイヤー一覧を返して
// 最後にお店（サーバー）をオープン！

