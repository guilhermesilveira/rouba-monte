export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
export const SUITS = ['clubs', 'diamonds', 'hearts', 'spades'] as const;

export type Suit = (typeof SUITS)[number];
export type PlayerId = 'human' | 'computer';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameTheme = 'classic' | 'jamo' | 'syllable';

interface JamoDefinition {
  symbol: string;
  spokenName: string;
  kind: 'consonant' | 'vowel';
  hangulIndex: number;
}

export const JAMO: readonly JamoDefinition[] = [
  { symbol: 'ㄱ', spokenName: '기역', kind: 'consonant', hangulIndex: 0 },
  { symbol: 'ㄲ', spokenName: '쌍기역', kind: 'consonant', hangulIndex: 1 },
  { symbol: 'ㄴ', spokenName: '니은', kind: 'consonant', hangulIndex: 2 },
  { symbol: 'ㄷ', spokenName: '디귿', kind: 'consonant', hangulIndex: 3 },
  { symbol: 'ㄸ', spokenName: '쌍디귿', kind: 'consonant', hangulIndex: 4 },
  { symbol: 'ㄹ', spokenName: '리을', kind: 'consonant', hangulIndex: 5 },
  { symbol: 'ㅁ', spokenName: '미음', kind: 'consonant', hangulIndex: 6 },
  { symbol: 'ㅂ', spokenName: '비읍', kind: 'consonant', hangulIndex: 7 },
  { symbol: 'ㅃ', spokenName: '쌍비읍', kind: 'consonant', hangulIndex: 8 },
  { symbol: 'ㅅ', spokenName: '시옷', kind: 'consonant', hangulIndex: 9 },
  { symbol: 'ㅆ', spokenName: '쌍시옷', kind: 'consonant', hangulIndex: 10 },
  { symbol: 'ㅇ', spokenName: '이응', kind: 'consonant', hangulIndex: 11 },
  { symbol: 'ㅈ', spokenName: '지읒', kind: 'consonant', hangulIndex: 12 },
  { symbol: 'ㅉ', spokenName: '쌍지읒', kind: 'consonant', hangulIndex: 13 },
  { symbol: 'ㅊ', spokenName: '치읓', kind: 'consonant', hangulIndex: 14 },
  { symbol: 'ㅋ', spokenName: '키읔', kind: 'consonant', hangulIndex: 15 },
  { symbol: 'ㅌ', spokenName: '티읕', kind: 'consonant', hangulIndex: 16 },
  { symbol: 'ㅍ', spokenName: '피읖', kind: 'consonant', hangulIndex: 17 },
  { symbol: 'ㅎ', spokenName: '히읗', kind: 'consonant', hangulIndex: 18 },
  { symbol: 'ㅏ', spokenName: '아', kind: 'vowel', hangulIndex: 0 },
  { symbol: 'ㅐ', spokenName: '애', kind: 'vowel', hangulIndex: 1 },
  { symbol: 'ㅑ', spokenName: '야', kind: 'vowel', hangulIndex: 2 },
  { symbol: 'ㅒ', spokenName: '얘', kind: 'vowel', hangulIndex: 3 },
  { symbol: 'ㅓ', spokenName: '어', kind: 'vowel', hangulIndex: 4 },
  { symbol: 'ㅔ', spokenName: '에', kind: 'vowel', hangulIndex: 5 },
  { symbol: 'ㅕ', spokenName: '여', kind: 'vowel', hangulIndex: 6 },
  { symbol: 'ㅖ', spokenName: '예', kind: 'vowel', hangulIndex: 7 },
  { symbol: 'ㅗ', spokenName: '오', kind: 'vowel', hangulIndex: 8 },
  { symbol: 'ㅘ', spokenName: '와', kind: 'vowel', hangulIndex: 9 },
  { symbol: 'ㅙ', spokenName: '왜', kind: 'vowel', hangulIndex: 10 },
  { symbol: 'ㅚ', spokenName: '외', kind: 'vowel', hangulIndex: 11 },
  { symbol: 'ㅛ', spokenName: '요', kind: 'vowel', hangulIndex: 12 },
  { symbol: 'ㅜ', spokenName: '우', kind: 'vowel', hangulIndex: 13 },
  { symbol: 'ㅝ', spokenName: '워', kind: 'vowel', hangulIndex: 14 },
  { symbol: 'ㅞ', spokenName: '웨', kind: 'vowel', hangulIndex: 15 },
  { symbol: 'ㅟ', spokenName: '위', kind: 'vowel', hangulIndex: 16 },
  { symbol: 'ㅠ', spokenName: '유', kind: 'vowel', hangulIndex: 17 },
  { symbol: 'ㅡ', spokenName: '으', kind: 'vowel', hangulIndex: 18 },
  { symbol: 'ㅢ', spokenName: '의', kind: 'vowel', hangulIndex: 19 },
  { symbol: 'ㅣ', spokenName: '이', kind: 'vowel', hangulIndex: 20 },
];

const BASIC_CONSONANTS = JAMO.filter((jamo) => jamo.kind === 'consonant' && !jamo.spokenName.startsWith('쌍'));
const BASIC_VOWELS = JAMO.filter(
  (jamo) => jamo.kind === 'vowel' && ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'].includes(jamo.symbol),
);

const CLASSIC_SPEECH: Record<(typeof RANKS)[number], string> = {
  A: 'ás', '2': 'dois', '3': 'três', '4': 'quatro', '5': 'cinco', '6': 'seis',
  '7': 'sete', '8': 'oito', '9': 'nove', '10': 'dez', J: 'valete', Q: 'dama', K: 'rei',
};

export const THEME_INFO: Record<GameTheme, { title: string; shortTitle: string; description: string }> = {
  classic: { title: 'Ás a Rei', shortTitle: 'Clássico', description: '104 cartas de dois baralhos tradicionais' },
  jamo: { title: 'Letras do Hangul', shortTitle: 'Hangul', description: '40 letras modernas: 19 consoantes e 21 vogais' },
  syllable: { title: 'Sílabas coreanas', shortTitle: 'Sílabas', description: 'Combine pela consoante ou pela vogal' },
};

export interface Card {
  id: string;
  symbol: string;
  suit: Suit | null;
  copy: number;
  theme: GameTheme;
  speech: string;
  audioPath: string | null;
  matchKeys: string[];
}

export interface Player { hand: Card[]; pile: Card[]; }

export type MoveTarget =
  | { kind: 'opponent-pile' }
  | { kind: 'table-card'; cardId: string }
  | { kind: 'table' };

export interface Move { cardId: string; target: MoveTarget; }

export interface MoveResult {
  actor: PlayerId;
  card: Card;
  kind: MoveTarget['kind'];
  captured: number;
}

export interface GameState {
  stock: Card[];
  table: Card[];
  human: Player;
  computer: Player;
  turn: PlayerId;
  phase: 'playing' | 'finished';
  difficulty: Difficulty;
  theme: GameTheme;
  lastMove: MoveResult | null;
  round: number;
}

const otherPlayer = (player: PlayerId): PlayerId => (player === 'human' ? 'computer' : 'human');

function koreanAudioPath(symbol: string): string {
  const codePoints = [...symbol].map((character) => character.codePointAt(0)?.toString(16)).join('-');
  return `/audio/ko/${codePoints}.mp3`;
}

function createClassicDeck(): Card[] {
  return [1, 2].flatMap((copy) => SUITS.flatMap((suit) => RANKS.map((symbol) => ({
    id: `classic-${copy}-${suit}-${symbol}`,
    symbol,
    suit,
    copy,
    theme: 'classic' as const,
    speech: CLASSIC_SPEECH[symbol],
    audioPath: null,
    matchKeys: [`rank:${symbol}`],
  }))));
}

function createJamoDeck(): Card[] {
  return JAMO.flatMap((jamo) => SUITS.map((suit, index) => ({
    id: `jamo-${jamo.symbol}-${index + 1}`,
    symbol: jamo.symbol,
    suit,
    copy: index + 1,
    theme: 'jamo' as const,
    speech: jamo.spokenName,
    audioPath: koreanAudioPath(jamo.symbol),
    matchKeys: [`jamo:${jamo.symbol}`],
  })));
}

function createSyllableDeck(): Card[] {
  return BASIC_CONSONANTS.flatMap((consonant) => BASIC_VOWELS.map((vowel) => {
    const symbol = String.fromCodePoint(0xac00 + ((consonant.hangulIndex * 21) + vowel.hangulIndex) * 28);
    return {
      id: `syllable-${consonant.symbol}-${vowel.symbol}`,
      symbol,
      suit: null,
      copy: 1,
      theme: 'syllable' as const,
      speech: symbol,
      audioPath: koreanAudioPath(symbol),
      matchKeys: [`initial:${consonant.symbol}`, `vowel:${vowel.symbol}`],
    };
  }));
}

export function createDeck(theme: GameTheme = 'classic'): Card[] {
  if (theme === 'jamo') return createJamoDeck();
  if (theme === 'syllable') return createSyllableDeck();
  return createClassicDeck();
}

export function cardsMatch(first: Card, second: Card): boolean {
  return first.matchKeys.some((key) => second.matchKeys.includes(key));
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapWith = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapWith]] = [shuffled[swapWith]!, shuffled[index]!];
  }
  return shuffled;
}

function draw(stock: Card[]): Card {
  const card = stock.pop();
  if (!card) throw new Error('Tentativa de comprar de um baralho vazio.');
  return card;
}

function dealHands(state: GameState): void {
  for (let card = 0; card < 4; card += 1) {
    if (state.stock.length > 0) state.human.hand.push(draw(state.stock));
    if (state.stock.length > 0) state.computer.hand.push(draw(state.stock));
  }
}

export function newGame(
  difficulty: Difficulty,
  theme: GameTheme = 'classic',
  random: () => number = Math.random,
): GameState {
  const state: GameState = {
    stock: shuffle(createDeck(theme), random),
    table: [],
    human: { hand: [], pile: [] },
    computer: { hand: [], pile: [] },
    turn: 'human',
    phase: 'playing',
    difficulty,
    theme,
    lastMove: null,
    round: 1,
  };

  for (let card = 0; card < 6; card += 1) state.table.push(draw(state.stock));
  dealHands(state);
  return state;
}

export function legalMoves(state: GameState, playerId: PlayerId): Move[] {
  if (state.phase !== 'playing' || state.turn !== playerId) return [];

  const player = state[playerId];
  const opponent = state[otherPlayer(playerId)];
  const opponentTop = opponent.pile.at(-1);

  return player.hand.flatMap((card): Move[] => {
    const captures: Move[] = [];
    if (opponentTop && cardsMatch(opponentTop, card)) {
      captures.push({ cardId: card.id, target: { kind: 'opponent-pile' } });
    }
    for (const tableCard of state.table) {
      if (cardsMatch(tableCard, card)) {
        captures.push({ cardId: card.id, target: { kind: 'table-card', cardId: tableCard.id } });
      }
    }
    return captures.length > 0 ? captures : [{ cardId: card.id, target: { kind: 'table' } }];
  });
}

function moveKey(move: Move): string {
  const targetId = move.target.kind === 'table-card' ? move.target.cardId : '';
  return `${move.cardId}:${move.target.kind}:${targetId}`;
}

export function applyMove(state: GameState, move: Move): GameState {
  const validMove = legalMoves(state, state.turn).some((candidate) => moveKey(candidate) === moveKey(move));
  if (!validMove) throw new Error('Jogada inválida.');

  const next = structuredClone(state);
  const actorId = next.turn;
  const opponentId = otherPlayer(actorId);
  const actor = next[actorId];
  const opponent = next[opponentId];
  const handIndex = actor.hand.findIndex((card) => card.id === move.cardId);
  const [playedCard] = actor.hand.splice(handIndex, 1);
  if (!playedCard) throw new Error('Carta da jogada não encontrada.');

  let captured = 0;
  if (move.target.kind === 'opponent-pile') {
    captured = opponent.pile.length;
    actor.pile.push(...opponent.pile, playedCard);
    opponent.pile = [];
  } else if (move.target.kind === 'table-card') {
    const targetCardId = move.target.cardId;
    const tableIndex = next.table.findIndex((card) => card.id === targetCardId);
    const [tableCard] = next.table.splice(tableIndex, 1);
    if (!tableCard) throw new Error('Carta da mesa não encontrada.');
    captured = 1;
    actor.pile.push(tableCard, playedCard);
  } else {
    next.table.push(playedCard);
  }

  next.lastMove = { actor: actorId, card: playedCard, kind: move.target.kind, captured };
  next.turn = opponentId;

  if (next.human.hand.length === 0 && next.computer.hand.length === 0) {
    if (next.stock.length > 0) {
      dealHands(next);
      next.round += 1;
    } else {
      next.phase = 'finished';
    }
  }

  return next;
}

function immediateValue(state: GameState, move: Move, playerId: PlayerId): number {
  if (move.target.kind === 'opponent-pile') return state[otherPlayer(playerId)].pile.length + 1;
  if (move.target.kind === 'table-card') return 2;
  return 0;
}

function visibleMatchCount(state: GameState, playedCard: Card): number {
  const visible = [
    ...state.table,
    ...state.human.pile,
    ...state.computer.pile,
    ...state.computer.hand.filter((card) => card.id !== playedCard.id),
  ];
  return visible.filter((card) => cardsMatch(card, playedCard)).length;
}

function hardScore(state: GameState, move: Move): number {
  const card = state.computer.hand.find((candidate) => candidate.id === move.cardId);
  if (!card) return Number.NEGATIVE_INFINITY;

  const gain = immediateValue(state, move, 'computer');
  const nextPileSize = state.computer.pile.length + gain;
  const totalMatches = createDeck(state.theme).filter((candidate) => cardsMatch(candidate, card)).length;
  const unseenMatches = Math.max(0, totalMatches - visibleMatchCount(state, card) - 1);
  const unseenCards = state.stock.length + state.human.hand.length;
  const chanceHumanCanSteal = unseenCards === 0 ? 0 : 1 - Math.pow(1 - unseenMatches / unseenCards, state.human.hand.length);
  const exposesCapture = move.target.kind === 'table' ? unseenMatches * 0.35 : 0;
  const theftRisk = chanceHumanCanSteal * nextPileSize * 1.35;
  const stealsOpponent = move.target.kind === 'opponent-pile' ? state.human.pile.length * 0.8 : 0;
  return gain * 4 + stealsOpponent - theftRisk - exposesCapture;
}

function pickBest(moves: Move[], score: (move: Move) => number, random: () => number): Move {
  const scored = moves.map((move) => ({ move, score: score(move) }));
  const best = Math.max(...scored.map((candidate) => candidate.score));
  const finalists = scored.filter((candidate) => Math.abs(candidate.score - best) < 0.0001);
  return finalists[Math.floor(random() * finalists.length)]!.move;
}

export function chooseComputerMove(state: GameState, random: () => number = Math.random): Move {
  const moves = legalMoves(state, 'computer');
  if (moves.length === 0) throw new Error('O computador não tem uma jogada disponível.');
  if (state.difficulty === 'easy') return moves[Math.floor(random() * moves.length)]!;
  if (state.difficulty === 'medium') return pickBest(moves, (move) => immediateValue(state, move, 'computer'), random);
  return pickBest(moves, (move) => hardScore(state, move), random);
}

export function winner(state: GameState): PlayerId | 'tie' | null {
  if (state.phase !== 'finished') return null;
  if (state.human.pile.length === state.computer.pile.length) return 'tie';
  return state.human.pile.length > state.computer.pile.length ? 'human' : 'computer';
}
