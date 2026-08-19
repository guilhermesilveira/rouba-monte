import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const jamo = [
  ['ㄱ', '기역', 0], ['ㄲ', '쌍기역', 1], ['ㄴ', '니은', 2], ['ㄷ', '디귿', 3], ['ㄸ', '쌍디귿', 4],
  ['ㄹ', '리을', 5], ['ㅁ', '미음', 6], ['ㅂ', '비읍', 7], ['ㅃ', '쌍비읍', 8], ['ㅅ', '시옷', 9],
  ['ㅆ', '쌍시옷', 10], ['ㅇ', '이응', 11], ['ㅈ', '지읒', 12], ['ㅉ', '쌍지읒', 13], ['ㅊ', '치읓', 14],
  ['ㅋ', '키읔', 15], ['ㅌ', '티읕', 16], ['ㅍ', '피읖', 17], ['ㅎ', '히읗', 18],
  ['ㅏ', '아', 0], ['ㅐ', '애', 1], ['ㅑ', '야', 2], ['ㅒ', '얘', 3], ['ㅓ', '어', 4], ['ㅔ', '에', 5],
  ['ㅕ', '여', 6], ['ㅖ', '예', 7], ['ㅗ', '오', 8], ['ㅘ', '와', 9], ['ㅙ', '왜', 10], ['ㅚ', '외', 11],
  ['ㅛ', '요', 12], ['ㅜ', '우', 13], ['ㅝ', '워', 14], ['ㅞ', '웨', 15], ['ㅟ', '위', 16],
  ['ㅠ', '유', 17], ['ㅡ', '으', 18], ['ㅢ', '의', 19], ['ㅣ', '이', 20],
];

const consonants = jamo.slice(0, 19).filter(([, name]) => !name.startsWith('쌍'));
const basicVowelSymbols = new Set(['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ']);
const vowels = jamo.slice(19).filter(([symbol]) => basicVowelSymbols.has(symbol));
const syllables = consonants.flatMap(([, , consonantIndex]) => vowels.map(([, , vowelIndex]) => {
  const symbol = String.fromCodePoint(0xac00 + ((consonantIndex * 21) + vowelIndex) * 28);
  return [symbol, symbol];
}));
const entries = [...jamo.map(([symbol, speech]) => [symbol, speech]), ...syllables];
const destination = new URL('../public/audio/ko/', import.meta.url);
const temporaryDirectory = await mkdtemp(join(tmpdir(), 'rouba-monte-audio-'));

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'ignore' });
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} terminou com código ${code}`)));
  });
}

function fileName(symbol) {
  return `${[...symbol].map((character) => character.codePointAt(0).toString(16)).join('-')}.mp3`;
}

async function generate([symbol, speech], index) {
  const temporaryAudio = join(temporaryDirectory, `${index}.aiff`);
  const output = new URL(fileName(symbol), destination);
  await run('say', ['-v', 'Yuna', '-r', '135', '-o', temporaryAudio, speech]);
  await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', temporaryAudio, '-codec:a', 'libmp3lame', '-q:a', '5', output.pathname]);
}

await mkdir(destination, { recursive: true });
for (let start = 0; start < entries.length; start += 8) {
  const batch = entries.slice(start, start + 8);
  await Promise.all(batch.map((entry, offset) => generate(entry, start + offset)));
  console.log(`Áudios gerados: ${Math.min(start + batch.length, entries.length)}/${entries.length}`);
}
await rm(temporaryDirectory, { recursive: true, force: true });
