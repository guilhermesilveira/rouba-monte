import './style.css';
import {
  THEME_INFO,
  applyMove,
  chooseComputerMove,
  legalMoves,
  newGame,
  winner,
  type Card,
  type Difficulty,
  type GameTheme,
  type Move,
  type Suit,
} from './game';

const appElement = document.querySelector<HTMLDivElement>('#app');
if (!appElement) throw new Error('Elemento principal não encontrado.');
const app: HTMLDivElement = appElement;

const suitSymbols: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' };
const difficultyNames: Record<Difficulty, string> = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

let state = newGame('medium', 'classic');
let selectedCardId: string | null = null;
let computerTimer: number | null = null;
let speechTimer: number | null = null;
let rulesOpen = false;
let setupOpen = true;
let pendingTheme: GameTheme = 'classic';
let pendingDifficulty: Difficulty = 'medium';
let spokenNotice: string | null = null;
let activeAudio: HTMLAudioElement | null = null;

function escapeHtml(value: string): string {
  const element = document.createElement('span');
  element.textContent = value;
  return element.innerHTML;
}

function cardLabel(card: Card): string {
  if (card.theme === 'classic' && card.suit) return `${card.symbol} de ${suitSymbols[card.suit]}`;
  return `${card.symbol}, ${card.speech}`;
}

function cardHtml(card: Card, options: { selected?: boolean; target?: boolean; hidden?: boolean } = {}): string {
  if (options.hidden) return '<div class="card card-back" aria-hidden="true"><span>RM</span></div>';
  const suit = card.suit ? suitSymbols[card.suit] : '';
  const red = card.theme === 'classic' && (card.suit === 'diamonds' || card.suit === 'hearts');
  const korean = card.theme !== 'classic';
  return `
    <div class="card ${red ? 'red' : ''} ${korean ? 'korean-card' : ''} ${options.selected ? 'selected' : ''} ${options.target ? 'target' : ''}" lang="${korean ? 'ko' : 'pt-BR'}">
      ${korean
        ? `<span class="korean-symbol">${card.symbol}</span><span class="listen-mark" aria-hidden="true">♪</span>`
        : `<span class="card-corner"><strong>${card.symbol}</strong><i>${suit}</i></span><span class="card-suit">${suit}</span><span class="card-corner card-corner-bottom"><strong>${card.symbol}</strong><i>${suit}</i></span>`}
    </div>`;
}

function speakWithBrowserVoice(card: Card): void {
  if (!('speechSynthesis' in window)) {
    spokenNotice = 'Áudio não disponível neste navegador';
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(card.speech);
  utterance.lang = card.theme === 'classic' ? 'pt-BR' : 'ko-KR';
  utterance.rate = card.theme === 'syllable' ? 0.72 : 0.78;
  const language = card.theme === 'classic' ? 'pt' : 'ko';
  const voice = window.speechSynthesis.getVoices().find((candidate) => candidate.lang.toLowerCase().startsWith(language));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

function speakCard(card: Card): void {
  spokenNotice = `${card.symbol} · ${card.speech}`;
  if (speechTimer !== null) window.clearTimeout(speechTimer);
  speechTimer = window.setTimeout(() => {
    spokenNotice = null;
    speechTimer = null;
    render();
  }, 1900);

  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
  if (!card.audioPath) {
    speakWithBrowserVoice(card);
    return;
  }

  const audio = new Audio(card.audioPath);
  activeAudio = audio;
  audio.addEventListener('ended', () => { if (activeAudio === audio) activeAudio = null; }, { once: true });
  audio.play().catch(() => speakWithBrowserVoice(card));
}

function selectedMoves(): Move[] {
  if (!selectedCardId) return [];
  return legalMoves(state, 'human').filter((move) => move.cardId === selectedCardId);
}

function moveDescription(): string {
  if (state.phase === 'finished') {
    const result = winner(state);
    if (result === 'tie') return 'Empate! Os dois montes têm o mesmo tamanho.';
    return result === 'human' ? 'Você venceu e ficou com o maior monte!' : 'O computador venceu esta partida.';
  }
  if (state.turn === 'computer') return 'O computador está pensando…';
  if (selectedCardId) {
    const moves = selectedMoves();
    if (moves.some((move) => move.target.kind === 'opponent-pile')) return 'Toque no monte do computador para roubá-lo.';
    if (moves.some((move) => move.target.kind === 'table-card')) {
      return state.theme === 'syllable'
        ? 'Toque numa sílaba com a mesma consoante ou vogal.'
        : 'Toque numa carta igual na mesa.';
    }
    return 'Esta carta não combina. Jogue-a na mesa.';
  }
  if (!state.lastMove) return 'Sua vez. Toque numa carta para ouvir e jogar.';
  const who = state.lastMove.actor === 'human' ? 'Você' : 'O computador';
  if (state.lastMove.kind === 'opponent-pile') return `${who} roubou um monte com ${state.lastMove.captured} carta${state.lastMove.captured === 1 ? '' : 's'}!`;
  if (state.lastMove.kind === 'table-card') return `${who} combinou as cartas e levou o par.`;
  return `${who} deixou ${state.lastMove.card.symbol} na mesa.`;
}

function pileHtml(owner: 'human' | 'computer'): string {
  const pile = state[owner].pile;
  const top = pile.at(-1);
  const canSteal = selectedMoves().some((move) => move.target.kind === 'opponent-pile') && owner === 'computer';
  return `
    <button class="pile ${canSteal ? 'clickable-target' : ''}" data-pile="${owner}" ${top ? '' : 'disabled'} aria-label="${top ? `${cardLabel(top)}. ` : ''}Monte ${owner === 'human' ? 'do jogador' : 'do computador'}, ${pile.length} cartas">
      ${top ? cardHtml(top, { target: canSteal }) : '<div class="empty-pile"><span>Monte</span><small>vazio</small></div>'}
      ${pile.length > 0 ? `<span class="pile-count">${pile.length}</span>` : ''}
    </button>`;
}

function renderSetup(): string {
  if (!setupOpen) return '';
  const themes: GameTheme[] = ['classic', 'jamo', 'syllable'];
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  return `
    <div class="scrim setup-scrim">
      <section class="setup-panel" role="dialog" aria-modal="true" aria-labelledby="setup-title">
        <p class="eyebrow">Nova partida</p>
        <h1 id="setup-title">Escolha seu baralho</h1>
        <p class="setup-lead">Toque numa carta durante o jogo para escutar seu nome ou sua leitura.</p>
        <div class="theme-grid" role="radiogroup" aria-label="Tema das cartas">
          ${themes.map((theme) => {
            const samples = theme === 'classic' ? 'A  7  K' : theme === 'jamo' ? 'ㄱ  ㄴ  ㅏ' : '가  나  다';
            return `<button class="theme-choice ${pendingTheme === theme ? 'chosen' : ''}" data-theme="${theme}" role="radio" aria-checked="${pendingTheme === theme}">
              <span class="theme-samples" lang="${theme === 'classic' ? 'pt-BR' : 'ko'}">${samples}</span>
              <strong>${THEME_INFO[theme].title}</strong>
              <small>${THEME_INFO[theme].description}</small>
            </button>`;
          }).join('')}
        </div>
        <div class="difficulty-picker">
          <span>Nível do computador</span>
          <div role="radiogroup" aria-label="Dificuldade">
            ${difficulties.map((difficulty) => `<button class="difficulty-choice ${pendingDifficulty === difficulty ? 'chosen' : ''}" data-setup-difficulty="${difficulty}" role="radio" aria-checked="${pendingDifficulty === difficulty}">${difficultyNames[difficulty]}</button>`).join('')}
          </div>
        </div>
        <button class="primary-button start-button" data-start-game>Começar a partida</button>
      </section>
    </div>`;
}

function renderRules(): string {
  if (!rulesOpen) return '';
  const matchingRule = state.theme === 'syllable'
    ? 'Uma sílaba combina com outra quando a consoante inicial ou a vogal é igual. Por exemplo: 가 combina com 고 e com 나.'
    : state.theme === 'jamo'
      ? 'Letras iguais combinam. Toque numa carta para ouvir o nome coreano oficial da letra.'
      : 'Cartas do mesmo valor combinam; o naipe não interfere.';
  return `
    <div class="scrim" data-close-rules>
      <section class="rules-panel" role="dialog" aria-modal="true" aria-labelledby="rules-title">
        <button class="icon-button close-rules" data-close-rules aria-label="Fechar regras">×</button>
        <p class="eyebrow">Como jogar · ${THEME_INFO[state.theme].shortTitle}</p>
        <h2 id="rules-title">Regras do Rouba-Monte</h2>
        <ol>
          <li>Escolha uma carta da sua mão por turno.</li>
          <li>${matchingRule}</li>
          <li>Se combinar com o topo adversário, roube o monte inteiro.</li>
          <li>Se nada combinar, deixe a carta aberta na mesa.</li>
          <li>Quando as mãos acabam, cada jogador recebe mais 4 cartas. Vence o maior monte.</li>
        </ol>
        <p class="rules-note">Clique em qualquer carta aberta para ouvir ${state.theme === 'jamo' ? 'o nome da letra' : state.theme === 'syllable' ? 'a leitura da sílaba' : 'seu valor'}.</p>
        <button class="primary-button" data-close-rules>Entendi</button>
      </section>
    </div>`;
}

function renderEnd(): string {
  if (state.phase !== 'finished') return '';
  const result = winner(state);
  const title = result === 'tie' ? 'Deu empate!' : result === 'human' ? 'Você ganhou!' : 'O computador ganhou';
  const symbol = result === 'human' ? '🏆' : result === 'computer' ? '🤖' : '🤝';
  return `
    <div class="scrim end-scrim">
      <section class="end-panel" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <span class="end-symbol">${symbol}</span><p class="eyebrow">Fim de jogo</p>
        <h2 id="end-title">${title}</h2>
        <p>Seu monte <strong>${state.human.pile.length}</strong> × <strong>${state.computer.pile.length}</strong> computador</p>
        <button class="primary-button" data-new-game>Escolher nova partida</button>
      </section>
    </div>`;
}

function render(): void {
  const moves = selectedMoves();
  const targetTableIds = new Set(moves.filter((move) => move.target.kind === 'table-card').map((move) => (move.target as { kind: 'table-card'; cardId: string }).cardId));
  const selectedHasDiscard = moves.some((move) => move.target.kind === 'table');

  app.innerHTML = `
    <main class="game-shell ${state.theme !== 'classic' ? 'hangul-game' : ''}">
      <header class="topbar">
        <div class="brand"><span class="brand-mark">RM</span><div><strong>Rouba-Monte</strong><small>${THEME_INFO[state.theme].title}</small></div></div>
        <div class="top-actions"><button class="text-button" data-rules>Como jogar</button><button class="icon-button" data-new-game aria-label="Nova partida" title="Nova partida">↻</button></div>
      </header>
      <section class="table-felt">
        <div class="computer-zone player-zone">
          <div class="player-label"><span class="avatar">🤖</span><div><strong>Computador</strong><small>${difficultyNames[state.difficulty]}</small></div></div>
          <div class="opponent-hand" aria-label="${state.computer.hand.length} cartas na mão do computador">${state.computer.hand.map(() => cardHtml(state.computer.hand[0]!, { hidden: true })).join('')}</div>
          ${pileHtml('computer')}
        </div>
        <div class="center-zone">
          <div class="stock-wrap"><div class="card card-back stock-card"><span>RM</span></div><span class="stock-count">${state.stock.length}</span><small>baralho</small></div>
          <div class="table-cards" aria-label="Cartas na mesa">
            ${state.table.map((card) => `<button class="table-card-button ${targetTableIds.has(card.id) ? 'clickable-target' : ''}" data-table-card="${card.id}" aria-label="${escapeHtml(cardLabel(card))}">${cardHtml(card, { target: targetTableIds.has(card.id) })}</button>`).join('')}
          </div>
          <div class="round-badge">Rodada ${state.round}</div>
        </div>
        <div class="human-zone player-zone">
          <div class="human-meta"><div class="player-label"><span class="avatar human-avatar">VOCÊ</span><div><strong>Seu jogo</strong><small>${state.human.hand.length} carta${state.human.hand.length === 1 ? '' : 's'} na mão</small></div></div>${pileHtml('human')}</div>
          <div class="status" aria-live="polite"><span class="turn-dot ${state.turn === 'computer' ? 'thinking' : ''}"></span><span>${moveDescription()}</span>${selectedHasDiscard ? '<button class="inline-action" data-discard>Jogar na mesa</button>' : ''}</div>
          <div class="human-hand">
            ${state.human.hand.map((card) => `<button class="hand-card-button" data-hand-card="${card.id}" aria-label="${escapeHtml(cardLabel(card))}" aria-pressed="${selectedCardId === card.id}">${cardHtml(card, { selected: selectedCardId === card.id })}</button>`).join('')}
          </div>
        </div>
      </section>
      <footer><span>${THEME_INFO[state.theme].description} · ${state.stock.length + state.table.length + state.human.hand.length + state.human.pile.length + state.computer.hand.length + state.computer.pile.length} cartas</span><button class="footer-button" data-new-game>Trocar tema · ${difficultyNames[state.difficulty]}</button></footer>
    </main>
    ${spokenNotice ? `<div class="speech-toast" role="status"><span>🔊</span><strong lang="${state.theme === 'classic' ? 'pt-BR' : 'ko'}">${escapeHtml(spokenNotice)}</strong></div>` : ''}
    ${renderSetup()}${renderRules()}${renderEnd()}`;
  bindEvents();
}

function playHumanMove(move: Move): void {
  state = applyMove(state, move);
  selectedCardId = null;
  render();
  scheduleComputer();
}

function openSetup(): void {
  if (computerTimer !== null) window.clearTimeout(computerTimer);
  computerTimer = null;
  pendingTheme = state.theme;
  pendingDifficulty = state.difficulty;
  setupOpen = true;
  render();
}

function bindEvents(): void {
  document.querySelectorAll<HTMLElement>('[data-new-game]').forEach((button) => button.addEventListener('click', openSetup));
  document.querySelector<HTMLElement>('[data-rules]')?.addEventListener('click', () => { rulesOpen = true; render(); });
  document.querySelectorAll<HTMLElement>('[data-close-rules]').forEach((element) => element.addEventListener('click', (event) => {
    if (event.target !== element && element.classList.contains('scrim')) return;
    rulesOpen = false;
    render();
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-theme]').forEach((button) => button.addEventListener('click', () => {
    pendingTheme = button.dataset.theme as GameTheme;
    render();
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-setup-difficulty]').forEach((button) => button.addEventListener('click', () => {
    pendingDifficulty = button.dataset.setupDifficulty as Difficulty;
    render();
  }));
  document.querySelector<HTMLButtonElement>('[data-start-game]')?.addEventListener('click', () => {
    selectedCardId = null;
    spokenNotice = null;
    state = newGame(pendingDifficulty, pendingTheme);
    setupOpen = false;
    render();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-hand-card]').forEach((button) => button.addEventListener('click', () => {
    const clickedCard = state.human.hand.find((card) => card.id === button.dataset.handCard);
    if (!clickedCard) return;
    speakCard(clickedCard);
    if (state.turn === 'human' && state.phase === 'playing') selectedCardId = selectedCardId === clickedCard.id ? null : clickedCard.id;
    render();
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-table-card]').forEach((button) => button.addEventListener('click', () => {
    const clickedCard = state.table.find((card) => card.id === button.dataset.tableCard);
    if (clickedCard) speakCard(clickedCard);
    const move = selectedMoves().find((candidate) => candidate.target.kind === 'table-card' && candidate.target.cardId === button.dataset.tableCard);
    if (move) playHumanMove(move); else render();
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-pile]').forEach((button) => button.addEventListener('click', () => {
    const owner = button.dataset.pile as 'human' | 'computer';
    const top = state[owner].pile.at(-1);
    if (top) speakCard(top);
    const move = owner === 'computer' ? selectedMoves().find((candidate) => candidate.target.kind === 'opponent-pile') : undefined;
    if (move) playHumanMove(move); else render();
  }));
  document.querySelector<HTMLButtonElement>('[data-discard]')?.addEventListener('click', () => {
    const move = selectedMoves().find((candidate) => candidate.target.kind === 'table');
    if (move) playHumanMove(move);
  });
}

function scheduleComputer(): void {
  if (state.turn !== 'computer' || state.phase !== 'playing') return;
  computerTimer = window.setTimeout(() => {
    state = applyMove(state, chooseComputerMove(state));
    computerTimer = null;
    render();
  }, 850);
}

render();
