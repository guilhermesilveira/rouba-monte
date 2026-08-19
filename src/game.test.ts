import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import {
  applyMove,
  cardsMatch,
  chooseComputerMove,
  createDeck,
  legalMoves,
  newGame,
  type Card,
  type GameState,
  type GameTheme,
} from './game';

const card = (id: string, symbol: string, matchKeys = [`rank:${symbol}`]): Card => ({
  id,
  symbol,
  suit: 'clubs',
  copy: 1,
  theme: 'classic',
  speech: symbol,
  audioPath: null,
  matchKeys,
});

const stateWith = (partial: Partial<GameState>): GameState => ({
  stock: [],
  table: [],
  human: { hand: [], pile: [] },
  computer: { hand: [], pile: [] },
  turn: 'human',
  phase: 'playing',
  difficulty: 'medium',
  theme: 'classic',
  lastMove: null,
  round: 1,
  ...partial,
});

describe('baralhos e distribuição', () => {
  it('cria dois baralhos clássicos completos, sem coringa', () => {
    const deck = createDeck('classic');
    expect(deck).toHaveLength(104);
    expect(new Set(deck.map((item) => item.id)).size).toBe(104);
    expect(deck.filter((item) => item.symbol === 'K')).toHaveLength(8);
  });

  it('inclui os 40 jamo modernos, com o nome coreano oficial', () => {
    const deck = createDeck('jamo');
    expect(deck).toHaveLength(160);
    expect(new Set(deck.map((item) => item.symbol)).size).toBe(40);
    expect(deck.filter((item) => item.symbol === 'ㄱ')).toHaveLength(4);
    expect(deck.find((item) => item.symbol === 'ㄱ')?.speech).toBe('기역');
    expect(deck.find((item) => item.symbol === 'ㅏ')?.speech).toBe('아');
  });

  it('cria 140 sílabas simples pronunciáveis', () => {
    const deck = createDeck('syllable');
    expect(deck).toHaveLength(140);
    expect(deck.some((item) => item.symbol === '가')).toBe(true);
    expect(deck.some((item) => item.symbol === '나')).toBe(true);
    expect(deck.some((item) => item.symbol === '다')).toBe(true);
    expect(deck.some((item) => item.symbol === '라')).toBe(true);
  });

  it.each(['jamo', 'syllable'] as const)('tem áudio coreano local para todas as cartas do tema %s', (theme) => {
    const deck = createDeck(theme);
    expect(deck.every((item) => item.audioPath && existsSync(new URL(`../public${item.audioPath}`, import.meta.url)))).toBe(true);
  });

  it.each([
    ['classic', 90],
    ['jamo', 146],
    ['syllable', 126],
  ] as const)('começa o tema %s com seis cartas na mesa e quatro por pessoa', (theme, stockSize) => {
    const game = newGame('easy', theme, () => 0.42);
    expect(game.table).toHaveLength(6);
    expect(game.human.hand).toHaveLength(4);
    expect(game.computer.hand).toHaveLength(4);
    expect(game.stock).toHaveLength(stockSize);
  });
});

describe('combinações', () => {
  it('combina sílabas pela consoante inicial', () => {
    const [ga, go] = [
      card('ga', '가', ['initial:ㄱ', 'vowel:ㅏ']),
      card('go', '고', ['initial:ㄱ', 'vowel:ㅗ']),
    ];
    expect(cardsMatch(ga, go)).toBe(true);
  });

  it('combina sílabas pela vogal', () => {
    const [ga, na] = [
      card('ga', '가', ['initial:ㄱ', 'vowel:ㅏ']),
      card('na', '나', ['initial:ㄴ', 'vowel:ㅏ']),
    ];
    expect(cardsMatch(ga, na)).toBe(true);
  });

  it('não combina sílabas sem consoante nem vogal em comum', () => {
    const [ga, no] = [
      card('ga', '가', ['initial:ㄱ', 'vowel:ㅏ']),
      card('no', '노', ['initial:ㄴ', 'vowel:ㅗ']),
    ];
    expect(cardsMatch(ga, no)).toBe(false);
  });

  it('obriga a capturar quando há uma carta compatível na mesa', () => {
    const state = stateWith({
      table: [card('mesa-7', '7'), card('mesa-K', 'K')],
      human: { hand: [card('mao-7', '7')], pile: [] },
    });
    expect(legalMoves(state, 'human')).toEqual([
      { cardId: 'mao-7', target: { kind: 'table-card', cardId: 'mesa-7' } },
    ]);
  });

  it('rouba o monte inteiro e mantém a carta jogada no topo', () => {
    const state = stateWith({
      human: { hand: [card('mao-Q', 'Q')], pile: [card('meu-2', '2')] },
      computer: { hand: [card('cpu-3', '3')], pile: [card('cpu-8', '8'), card('cpu-Q', 'Q')] },
    });
    const next = applyMove(state, { cardId: 'mao-Q', target: { kind: 'opponent-pile' } });
    expect(next.human.pile).toHaveLength(4);
    expect(next.human.pile.at(-1)?.id).toBe('mao-Q');
    expect(next.computer.pile).toHaveLength(0);
  });

  it('distribui mais quatro cartas quando as duas mãos acabam', () => {
    const stock = Array.from({ length: 8 }, (_, index) => card(`estoque-${index}`, 'A'));
    const state = stateWith({
      stock,
      table: [card('mesa-2', '2')],
      human: { hand: [card('mao-3', '3')], pile: [] },
      computer: { hand: [card('cpu-4', '4')], pile: [] },
    });
    const afterHuman = applyMove(state, { cardId: 'mao-3', target: { kind: 'table' } });
    const afterComputer = applyMove(afterHuman, { cardId: 'cpu-4', target: { kind: 'table' } });
    expect(afterComputer.human.hand).toHaveLength(4);
    expect(afterComputer.computer.hand).toHaveLength(4);
    expect(afterComputer.stock).toHaveLength(0);
    expect(afterComputer.round).toBe(2);
  });
});

describe('computador e partidas completas', () => {
  it('no médio prefere roubar um monte a pegar uma carta solta', () => {
    const state = stateWith({
      turn: 'computer',
      difficulty: 'medium',
      table: [card('mesa-5', '5')],
      human: { hand: [card('humano-A', 'A')], pile: [card('h-2', '2'), card('h-K', 'K')] },
      computer: { hand: [card('cpu-5', '5'), card('cpu-K', 'K')], pile: [] },
    });
    expect(chooseComputerMove(state, () => 0).target.kind).toBe('opponent-pile');
  });

  it.each(['classic', 'jamo', 'syllable'] as GameTheme[])('conclui uma partida inteira no tema %s sem perder cartas', (theme) => {
    const deckSize = createDeck(theme).length;
    let game = newGame('hard', theme, () => 0.37);
    let turns = 0;

    while (game.phase === 'playing' && turns < deckSize) {
      const move = game.turn === 'computer'
        ? chooseComputerMove(game, () => 0.23)
        : legalMoves(game, 'human')[0]!;
      game = applyMove(game, move);
      turns += 1;
    }

    const allCards = [
      ...game.stock, ...game.table, ...game.human.hand,
      ...game.human.pile, ...game.computer.hand, ...game.computer.pile,
    ];
    expect(game.phase).toBe('finished');
    expect(turns).toBe(deckSize - 6);
    expect(allCards).toHaveLength(deckSize);
    expect(new Set(allCards.map((item) => item.id)).size).toBe(deckSize);
  });
});
