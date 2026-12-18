import { splitCopycatQuestionAndOptions } from '@/app/lib/copycat/flamingo-cards';
import {
  imageTemplate2Q5PromoTextCeiling,
  paintImageTemplate2Q5Promo,
} from '@/app/lib/image-template-2-cover';

/**
 * Pink paper highlighter (image template 33).
 *
 * Candy-pink cardstock, chunky marker handwriting, and opaque lemon capsules
 * behind a few words. The cover adds a drawn red heart. A small "Spill It"
 * mark sits where the reference carousel had its handle. The last question
 * keeps its copy and closes with template 2's App Store promo (same mock,
 * "Download for more questions!" label in TikTok Sans, and the same crop).
 * There is no extra CTA slide.
 *
 * Delicious Handrawn is the drawn face: at the reference cap height it fits
 * a full line the way that carousel does. Gochi Hand is the fallback. It is
 * the closest marker in the abstract, and about twice as wide, so a line that
 * should fill the card would overflow or have to shrink until the letters
 * stopped reading as that chunky hand.
 */
export const IMAGE_TEMPLATE33_QUESTION_COUNT = 5;
export const IMAGE_TEMPLATE33_SLIDE_COUNT = IMAGE_TEMPLATE33_QUESTION_COUNT + 1;
/** Last question. The App Store mock sits on this slide. */
export const IMAGE_TEMPLATE33_CTA_TAB = IMAGE_TEMPLATE33_QUESTION_COUNT;
/** Template 2's CTA label face. The card copy stays handwritten. */
const CTA_LABEL_FONT = '"TikTok Sans", system-ui, sans-serif';

export const IMAGE_TEMPLATE33_PAPER = '#FCB3D9';
export const IMAGE_TEMPLATE33_INK = '#0A0505';
export const IMAGE_TEMPLATE33_HIGHLIGHT = '#FCF560';
export const IMAGE_TEMPLATE33_HEART = '#F70304';
export const IMAGE_TEMPLATE33_MARK = 'Spill It';

export const IMAGE_TEMPLATE33_FONT_STACK =
  '"Delicious Handrawn", "Gochi Hand", "Patrick Hand", cursive';

const COVER_SIZE = 0.23;
const COVER_LEADING = 1.28;
const COVER_LEFT = 0.123;
const COVER_WIDTH = 0.74;
const BODY_SIZE = 0.114;
const BODY_LEADING = 1.34;
const BODY_LEFT = 0.05;
const BODY_WIDTH = 0.91;
const MARK_SIZE = 0.068;
const MARK_CENTER = 0.92;
const HEART_RATIO = 0.88;
const HEART_GAP = 0.006;

const PAPER_RGB: [number, number, number] = [252, 179, 217];

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'to', 'of', 'in', 'on', 'for', 'with',
  'at', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'it',
  'its', 'this', 'that', 'these', 'those', 'i', 'im', 'you', 'we', 'they', 'he', 'she',
  'me', 'my', 'your', 'our', 'their', 'his', 'her', 'do', 'does', 'did', 'doing',
  'have', 'has', 'had', 'not', 'no', 'so', 'too', 'very', 'just', 'than', 'then',
  'there', 'here', 'what', 'when', 'where', 'who', 'why', 'how', 'would', 'could',
  'should', 'can', 'will', 'about', 'into', 'over', 'after', 'before', 'out', 'up',
  'down', 'off', 'again', 'once', 'also', 'more', 'most', 'some', 'any', 'all',
  'each', 'few', 'own', 'same', 'other', 'such', 'only', 'because', 'while',
  'during', 'without', 'within', 'like', 'really', 'dont', 'doesnt', 'isnt',
  'arent', 'wasnt', 'cant', 'wont', 'thats', 'whats', 'youre', 'youve', 'ive',
  'id', 'weve', 'theyre', 'gonna', 'wanna',
]);

/** Higher scores win the capsule. Phrases outrank the words inside them. */
const EMOTIONAL: Record<string, number> = {
  love: 5, loved: 5, loving: 5, loves: 5, lover: 4,
  miss: 4, missing: 4, missed: 4,
  heart: 4, hearts: 4, soulmate: 5, soul: 4,
  kiss: 4, kissed: 4, kissing: 4, hug: 3, hugs: 3, cuddle: 4, cuddling: 4,
  sorry: 4, forgive: 4, forgiven: 4, apology: 4, apologize: 4,
  hurt: 4, hurts: 4, hurting: 4, pain: 4, painful: 4,
  cry: 4, crying: 4, cried: 4, tears: 4,
  scared: 4, afraid: 4, fear: 4, fearful: 4, anxious: 4, anxiety: 4,
  worry: 3, worried: 4, overwhelm: 4, overwhelmed: 5,
  exhausted: 5, exhausting: 4, tired: 4, stressed: 5, stress: 4,
  happy: 3, happier: 3, happiest: 4, joy: 4, joyful: 4,
  proud: 4, pride: 4, brave: 4, courage: 5, courageous: 5,
  hope: 3, hopeful: 4, hoping: 3, dream: 3, dreams: 3, forever: 4, always: 3,
  beautiful: 3, gorgeous: 3, handsome: 3, cute: 3, pretty: 3,
  lonely: 5, alone: 4, together: 3,
  trust: 4, honest: 4, honesty: 4, truth: 3, lie: 4, lies: 4, lied: 4,
  secret: 4, secrets: 4,
  jealous: 5, jealousy: 5, angry: 4, anger: 4, mad: 3, sad: 4, sadness: 4,
  grateful: 4, thankful: 4, appreciate: 3,
  safe: 3, safety: 3, comfort: 3, comfortable: 3,
  cheat: 5, cheating: 5, cheated: 5, breakup: 5, broken: 4,
  leave: 3, leaving: 3, left: 3, stay: 3, staying: 3,
  choose: 3, chosen: 3, choice: 3,
  feel: 3, feeling: 4, feelings: 4, felt: 3,
  want: 2, wanted: 3, need: 3, needed: 3,
  best: 3, worst: 4, favorite: 3, favourite: 3,
  fight: 4, fighting: 4, argue: 4, argument: 4, fighted: 4,
  attracted: 4, attraction: 4, crush: 4, sexy: 3, desire: 3,
  marry: 5, married: 5, wedding: 4, boyfriend: 4, girlfriend: 4,
  husband: 4, wife: 4, partner: 3, babe: 3, baby: 3,
  insecure: 5, insecurity: 4, vulnerable: 4, intimacy: 4, intimate: 4,
  regret: 4, regrets: 4, guilt: 4, guilty: 4, shame: 4, ashamed: 4,
  promise: 3, promised: 3, loyal: 4, loyalty: 4, faithful: 4,
  memory: 3, memories: 3, remember: 3, forget: 3, forgot: 4,
  laugh: 3, smile: 3, smiling: 3,
  enough: 3, special: 3, important: 3, perfect: 3,
  embarrassing: 4, embarrassed: 4, awkward: 3, weird: 3,
  notice: 3, noticed: 3, ignore: 3, ignored: 4, ghosted: 5, ghost: 4,
  texting: 3, distance: 3, apart: 4, clingy: 4,
  falling: 4, fallen: 4,
  today: 3, tonight: 3, effort: 4,
  growing: 3, grow: 3,
  hold: 3, holding: 3, touch: 3,
  real: 3, fake: 3,
  never: 3,
  hard: 3, peace: 3, calm: 3, chaos: 3,
  future: 3, past: 3,
  date: 3, dating: 3,
  sex: 4,
  heartbroken: 5, heartbreak: 5,
  adore: 4, adored: 4, darling: 4, sweetheart: 4,
  panic: 4, panicked: 4,
  abandoned: 5, abandon: 4,
  betray: 5, betrayed: 5, betrayal: 5,
};

const PHRASES = new Set([
  'giving up',
  'in love',
  'how far',
  'fall apart',
  'let go',
  'hold on',
  'break up',
  'open up',
  'show up',
  'love you',
  'miss you',
  'need you',
  'thank you',
  'i love',
  'my person',
  'best friend',
  'soul mate',
  'right now',
  'every day',
  'the one',
  'proud of',
  'believe in',
  'feel loved',
  'falling for',
  'held back',
  'holding back',
]);

type Token = { text: string; highlight: boolean; heartAfter: boolean };
type Span = { start: number; end: number; score: number };

let paperCache: { key: string; data: Uint8ClampedArray } | null = null;

export function isImageTemplate33Id(templateId: number | null | undefined): boolean {
  return templateId === 33;
}

export async function loadTemplate33Fonts(): Promise<void> {
  const loads = [
    document.fonts.load('400 80px "Delicious Handrawn"'),
    document.fonts.load('400 80px "Gochi Hand"'),
    document.fonts.load('400 48px "Patrick Hand"'),
    document.fonts.load('700 36px "TikTok Sans"'),
  ];
  await Promise.all(loads.map((pending) => pending.catch(() => undefined)));
  await document.fonts.ready;
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = value;
}

function clampByte(value: number): number {
  return value < 0 ? 0 : value > 255 ? 255 : Math.round(value);
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function paintPaper(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const key = `${width}x${height}`;
  if (!paperCache || paperCache.key !== key) {
    const data = new Uint8ClampedArray(width * height * 4);
    const rand = mulberry32(33);
    const cell = 6;
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const coarse = new Float32Array(cols * rows);
    for (let i = 0; i < coarse.length; i++) coarse[i] = (rand() - 0.5) * 6.5;
    for (let y = 0; y < height; y++) {
      const gy = y / cell;
      const y0 = Math.floor(gy);
      const y1 = Math.min(rows - 1, y0 + 1);
      const fy = gy - y0;
      const row0 = y0 * cols;
      const row1 = y1 * cols;
      for (let x = 0; x < width; x++) {
        const gx = x / cell;
        const x0 = Math.floor(gx);
        const x1 = Math.min(cols - 1, x0 + 1);
        const fx = gx - x0;
        const clump =
          coarse[row0 + x0]! * (1 - fx) * (1 - fy) +
          coarse[row0 + x1]! * fx * (1 - fy) +
          coarse[row1 + x0]! * (1 - fx) * fy +
          coarse[row1 + x1]! * fx * fy;
        const fine = (rand() - 0.5) * 5.2;
        const fiber = rand() < 0.04 ? -2.8 : 0;
        const grain = clump * 0.85 + fine + fiber;
        const i = (y * width + x) * 4;
        data[i] = clampByte(PAPER_RGB[0] + grain);
        data[i + 1] = clampByte(PAPER_RGB[1] + grain * 0.82);
        data[i + 2] = clampByte(PAPER_RGB[2] + grain * 0.7);
        data[i + 3] = 255;
      }
    }
    paperCache = { key, data };
  }
  const image = ctx.createImageData(width, height);
  image.data.set(paperCache.data);
  ctx.putImageData(image, 0, 0);
}

function coreOf(raw: string): string {
  return raw
    .replace(/[’‘]/g, "'")
    .replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '')
    .toLowerCase();
}

function slideCopy(text: string): string {
  const split = splitCopycatQuestionAndOptions(text.replace(/\r/g, ''));
  const question = split.question.trim();
  return question || text.replace(/\r/g, '').trim();
}

function extractMarkup(text: string): { plain: string; phrases: string[] } | null {
  if (!text.includes('**')) return null;
  const phrases: string[] = [];
  const plain = text.replace(/\*\*([^*]+)\*\*/g, (_match, inner: string) => {
    const phrase = inner.trim();
    if (phrase) phrases.push(phrase);
    return inner;
  });
  return phrases.length ? { plain, phrases } : null;
}

function fallbackSpan(raws: string[], cores: string[], cover: boolean): Span {
  const n = raws.length;
  if (n === 0) return { start: 0, end: 0, score: 1 };
  if (cover) return { start: n - 1, end: n, score: 1 };
  let clause = 0;
  for (let i = 0; i < n; i++) {
    if (/[,;]/.test(raws[i]!)) clause = i + 1;
  }
  if (clause > 0 && clause < n && n - clause <= 4) return { start: clause, end: n, score: 1 };
  if ((cores[n - 1] ?? '').length >= 8) return { start: n - 1, end: n, score: 1 };
  const count = n >= 2 ? 2 : 1;
  return { start: n - count, end: n, score: 1 };
}

function autoSpans(raws: string[], cover: boolean): Span[] {
  const cores = raws.map(coreOf);
  const max = cover ? 1 : 3;
  const candidates: Span[] = [];
  for (let i = 0; i < cores.length; i++) {
    const a = cores[i] ?? '';
    const b = cores[i + 1] ?? '';
    const c = cores[i + 2] ?? '';
    const two = b ? `${a} ${b}` : '';
    const three = b && c ? `${a} ${b} ${c}` : '';
    if (three && PHRASES.has(three)) candidates.push({ start: i, end: i + 3, score: 8 });
    if (two && PHRASES.has(two)) candidates.push({ start: i, end: i + 2, score: 7 });
    const left = EMOTIONAL[a] ?? 0;
    const right = EMOTIONAL[b] ?? 0;
    if (left >= 3 && right >= 3) {
      candidates.push({ start: i, end: i + 2, score: left + right + 1 });
    }
    if (left >= 3 && !STOPWORDS.has(a)) candidates.push({ start: i, end: i + 1, score: left });
  }
  if (cover) {
    const singles: Span[] = [];
    for (const span of candidates) {
      const word = span.end - 1;
      singles.push({ start: word, end: word + 1, score: span.score + word / 100 });
    }
    candidates.length = 0;
    singles.sort((p, q) => q.score - p.score);
    if (singles[0]) candidates.push(singles[0]);
  }
  candidates.sort((p, q) => q.score - p.score || q.end - q.start - (p.end - p.start) || q.start - p.start);
  const chosen: Span[] = [];
  const taken = new Set<number>();
  for (const span of candidates) {
    if (chosen.length >= max) break;
    let blocked = false;
    for (let i = span.start; i < span.end; i++) if (taken.has(i)) blocked = true;
    if (!blocked) {
      for (const prev of chosen) {
        if (span.end === prev.start || prev.end === span.start) blocked = true;
      }
    }
    if (blocked) continue;
    chosen.push(span);
    for (let i = span.start; i < span.end; i++) taken.add(i);
  }
  if (chosen.length === 0 && raws.length) chosen.push(fallbackSpan(raws, cores, cover));
  return chosen;
}

function tokenMatches(raw: string, part: string): boolean {
  if (coreOf(raw) !== coreOf(part)) return false;
  const punct = part.replace(/[\p{L}\p{N}'’]+/gu, '');
  if (!punct) return true;
  return punct.split('').every((mark) => raw.includes(mark));
}

function forcedFlags(raws: string[], phrases: string[]): boolean[] {
  const flags = raws.map(() => false);
  for (const phrase of phrases) {
    const parts = phrase.split(/\s+/).filter(Boolean);
    if (!parts.length) continue;
    for (let i = 0; i <= raws.length - parts.length; i++) {
      let match = true;
      for (let j = 0; j < parts.length; j++) {
        if (!tokenMatches(raws[i + j]!, parts[j]!)) match = false;
      }
      if (!match || flags.slice(i, i + parts.length).some(Boolean)) continue;
      for (let j = 0; j < parts.length; j++) flags[i + j] = true;
      break;
    }
  }
  return flags;
}

function tokensFrom(text: string, cover: boolean): Token[] {
  const markup = extractMarkup(text);
  const plain = markup?.plain ?? text;
  const raws: string[] = [];
  const hardBreak: boolean[] = [];
  const blankBreak: boolean[] = [];
  let pendingBlank = false;
  plain.split('\n').forEach((line) => {
    const words = line.trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      if (raws.length) pendingBlank = true;
      return;
    }
    words.forEach((word, index) => {
      const startsLine = index === 0 && raws.length > 0;
      raws.push(word);
      hardBreak.push(startsLine);
      blankBreak.push(startsLine && pendingBlank);
      if (startsLine) pendingBlank = false;
    });
  });
  if (!raws.length) return [];
  let flags = markup ? forcedFlags(raws, markup.phrases) : raws.map(() => false);
  if (!flags.some(Boolean)) {
    flags = raws.map(() => false);
    autoSpans(raws, cover).forEach((span) => {
      for (let i = span.start; i < span.end; i++) flags[i] = true;
    });
  }
  let lastHighlight = -1;
  if (cover) {
    for (let i = flags.length - 1; i >= 0; i--) {
      if (flags[i]) {
        lastHighlight = i;
        break;
      }
    }
  }
  const tokens: Token[] = [];
  raws.forEach((word, index) => {
    if (hardBreak[index]) tokens.push({ text: '\n', highlight: false, heartAfter: false });
    if (blankBreak[index]) tokens.push({ text: '\n', highlight: false, heartAfter: false });
    tokens.push({
      text: word,
      highlight: Boolean(flags[index]),
      heartAfter: index === lastHighlight,
    });
  });
  return tokens;
}

function tracePill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number
) {
  const rand = mulberry32(seed);
  const wobble = Math.min(3.5, h * 0.045);
  const r = Math.min(h / 2, w / 2);
  const left = x + r;
  const right = x + w - r;
  const cy = y + h / 2;
  const bump = () => (rand() - 0.5) * wobble;
  ctx.beginPath();
  ctx.moveTo(left, y + bump());
  ctx.lineTo(right, y + bump());
  ctx.arc(right, cy, r + bump() * 0.35, -Math.PI / 2, Math.PI / 2, false);
  ctx.lineTo(left, y + h + bump());
  ctx.arc(left, cy, r + bump() * 0.35, Math.PI / 2, -Math.PI / 2, false);
  ctx.closePath();
}

function traceHeart(ctx: CanvasRenderingContext2D, w: number) {
  const h = w * 0.92;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.46);
  ctx.bezierCurveTo(-w * 0.58, h * 0.08, -w * 0.58, -h * 0.32, -w * 0.24, -h * 0.36);
  ctx.bezierCurveTo(-w * 0.08, -h * 0.38, -w * 0.04, -h * 0.16, 0, -h * 0.02);
  ctx.bezierCurveTo(w * 0.05, -h * 0.16, w * 0.1, -h * 0.37, w * 0.26, -h * 0.35);
  ctx.bezierCurveTo(w * 0.56, -h * 0.28, w * 0.54, h * 0.1, 0, h * 0.46);
  ctx.closePath();
}

function paintHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number
) {
  const stroke = Math.max(4, outer * 0.13);
  const w = outer - stroke;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((1.5 * Math.PI) / 180);
  traceHeart(ctx, w);
  ctx.fillStyle = IMAGE_TEMPLATE33_HEART;
  ctx.fill();
  ctx.lineWidth = stroke;
  ctx.strokeStyle = IMAGE_TEMPLATE33_INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function breakToken(ctx: CanvasRenderingContext2D, token: Token, maxWidth: number, heartSlot: number): Token[] {
  const extra = token.heartAfter ? heartSlot : 0;
  if (ctx.measureText(token.text).width + extra <= maxWidth) return [token];
  const limit = Math.max(8, maxWidth - extra);
  const parts: Token[] = [];
  let current = '';
  for (const ch of token.text) {
    const next = current + ch;
    if (current && ctx.measureText(next).width > limit) {
      parts.push({ text: current, highlight: token.highlight, heartAfter: false });
      current = ch;
    } else current = next;
  }
  if (current) {
    parts.push({ text: current, highlight: token.highlight, heartAfter: token.heartAfter });
  }
  return parts.length ? parts : [token];
}

function atomWidth(ctx: CanvasRenderingContext2D, atom: Token[], heartSlot: number): number {
  const space = ctx.measureText(' ').width;
  let used = 0;
  atom.forEach((token, index) => {
    if (index > 0) used += space;
    used += ctx.measureText(token.text).width;
    if (token.heartAfter) used += heartSlot;
  });
  return used;
}

function layoutLines(
  ctx: CanvasRenderingContext2D,
  tokens: Token[],
  maxWidth: number,
  heartSlot: number
): Token[][] {
  const space = ctx.measureText(' ').width;
  const atoms: Token[][] = [];
  let atom: Token[] = [];
  const flushAtom = () => {
    if (atom.length) atoms.push(atom);
    atom = [];
  };
  for (const token of tokens) {
    if (token.text === '\n') {
      flushAtom();
      atoms.push([token]);
      continue;
    }
    const previous = atom[atom.length - 1];
    if (previous && previous.highlight && token.highlight) atom.push(token);
    else {
      flushAtom();
      atom.push(token);
    }
  }
  flushAtom();

  const lines: Token[][] = [];
  let line: Token[] = [];
  let used = 0;
  const pushLine = () => {
    if (line.length) lines.push(line);
    line = [];
    used = 0;
  };
  const pushToken = (token: Token) => {
    const pieces = breakToken(ctx, token, maxWidth, 0);
    for (const piece of pieces) {
      const w = ctx.measureText(piece.text).width + (piece.heartAfter ? heartSlot : 0);
      const gap = line.length ? space : 0;
      if (line.length && used + gap + w > maxWidth) pushLine();
      const gap2 = line.length ? space : 0;
      line.push(piece);
      used += gap2 + w;
    }
  };

  for (const group of atoms) {
    if (group.length === 1 && group[0]!.text === '\n') {
      if (line.length) pushLine();
      else lines.push([]);
      continue;
    }
    const width = atomWidth(ctx, group, heartSlot);
    const gap = line.length ? space : 0;
    if (line.length && used + gap + width > maxWidth) pushLine();
    if (!line.length && width > maxWidth) {
      group.forEach(pushToken);
      continue;
    }
    group.forEach((token) => {
      const w = ctx.measureText(token.text).width + (token.heartAfter ? heartSlot : 0);
      const gap2 = line.length ? space : 0;
      line.push(token);
      used += gap2 + w;
    });
  }
  if (line.length) lines.push(line);
  return lines.filter((entry, index, all) => entry.length > 0 || (index > 0 && all[index - 1]!.length > 0));
}

type Placement = { token: Token; x: number; w: number };

function placeLine(
  ctx: CanvasRenderingContext2D,
  line: Token[],
  left: number,
  heartSlot: number
): Placement[] {
  const space = ctx.measureText(' ').width;
  const placed: Placement[] = [];
  let x = left;
  line.forEach((token, index) => {
    if (index > 0) x += space;
    const w = ctx.measureText(token.text).width;
    placed.push({ token, x, w });
    x += w + (token.heartAfter ? heartSlot : 0);
  });
  return placed;
}

function paintLines(
  ctx: CanvasRenderingContext2D,
  width: number,
  tokens: Token[],
  fontSize: number,
  pitch: number,
  left: number,
  maxWidth: number,
  top: number,
  cover: boolean,
  fontFamily: string
) {
  const heartOuter = cover ? fontSize * HEART_RATIO : 0;
  const padX = cover ? width * 0.034 : width * 0.024;
  const heartSlot = cover ? heartOuter + width * HEART_GAP + padX : 0;
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  const lines = layoutLines(ctx, tokens, maxWidth, heartSlot);
  const cap = ctx.measureText('M').actualBoundingBoxAscent || fontSize * 0.75;
  let baseline = top + cap;
  const groups: {
    x: number;
    y: number;
    w: number;
    h: number;
    seed: number;
    heart?: { cx: number; cy: number };
  }[] = [];
  const glyphs: { text: string; x: number; baseline: number }[] = [];

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) {
      const blank = line.length === 0;
      baseline += blank ? pitch * 0.85 : pitch;
    }
    const placed = placeLine(ctx, line, left, heartSlot);
    let run: Placement[] = [];
    const flush = () => {
      if (!run.length) return;
      let ascent = 0;
      let descent = 0;
      run.forEach((item) => {
        const box = ctx.measureText(item.token.text);
        ascent = Math.max(ascent, box.actualBoundingBoxAscent || cap);
        descent = Math.max(descent, box.actualBoundingBoxDescent || 0);
      });
      const jitter = (((hashString(run.map((item) => item.token.text).join(' ')) % 1000) / 1000) - 0.5) * width * 0.012;
      const padTop = fontSize * (cover ? 0.05 : 0.08);
      const padBot = fontSize * (cover ? 0.09 : 0.15);
      const x = run[0]!.x - padX;
      const w = run[run.length - 1]!.x + run[run.length - 1]!.w - run[0]!.x + padX * 2;
      const y = baseline - ascent - padTop + jitter;
      const h = ascent + descent + padTop + padBot;
      const last = run[run.length - 1]!;
      const heart = last.token.heartAfter
        ? {
            cx: last.x + last.w + padX + width * HEART_GAP + heartOuter / 2,
            cy: y + h / 2,
          }
        : undefined;
      groups.push({ x, y, w, h, seed: hashString(`${lineIndex}:${run[0]!.token.text}`), heart });
      run = [];
    };
    placed.forEach((item) => {
      glyphs.push({ text: item.token.text, x: item.x, baseline });
      if (item.token.highlight) run.push(item);
      else flush();
    });
    flush();
  });

  ctx.fillStyle = IMAGE_TEMPLATE33_HIGHLIGHT;
  groups.forEach((group) => {
    let x = group.x;
    let w = group.w;
    if (w < group.h) {
      x -= (group.h - w) / 2;
      w = group.h;
    }
    tracePill(ctx, x, group.y, w, group.h, group.seed);
    ctx.fill();
  });
  ctx.fillStyle = IMAGE_TEMPLATE33_INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  glyphs.forEach((glyph) => ctx.fillText(glyph.text, glyph.x, glyph.baseline));
  groups.forEach((group) => {
    if (group.heart) paintHeart(ctx, group.heart.cx, group.heart.cy, heartOuter);
  });
}

function blockHeight(
  ctx: CanvasRenderingContext2D,
  tokens: Token[],
  fontSize: number,
  pitch: number,
  maxWidth: number,
  heartSlot: number,
  fontFamily: string
): { height: number; lines: number; tooWide: boolean } {
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  const lines = layoutLines(ctx, tokens, maxWidth, heartSlot);
  const cap = ctx.measureText('M').actualBoundingBoxAscent || fontSize * 0.75;
  const desc = Math.max(0, ctx.measureText('y').actualBoundingBoxDescent || fontSize * 0.2);
  if (!lines.length) return { height: 0, lines: 0, tooWide: false };
  let height = cap + desc;
  let widest = 0;
  const space = ctx.measureText(' ').width;
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i]!;
    if (i > 0) height += row.length === 0 ? pitch * 0.85 : pitch;
    let used = 0;
    row.forEach((token, index) => {
      if (index > 0) used += space;
      used += ctx.measureText(token.text).width + (token.heartAfter ? heartSlot : 0);
    });
    widest = Math.max(widest, used);
  }
  const inkLines = lines.filter((row) => row.length > 0).length;
  return { height, lines: inkLines, tooWide: widest > maxWidth + 4 };
}

function paintMark(ctx: CanvasRenderingContext2D, width: number, height: number, fontFamily: string) {
  const size = width * MARK_SIZE;
  ctx.font = `400 ${size}px ${fontFamily}`;
  ctx.fillStyle = IMAGE_TEMPLATE33_INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setLetterSpacing(ctx, '0px');
  ctx.fillText(IMAGE_TEMPLATE33_MARK, width / 2, height * MARK_CENTER);
}

function fitSize(
  ctx: CanvasRenderingContext2D,
  tokens: Token[],
  width: number,
  height: number,
  cover: boolean,
  fontFamily: string,
  inkBottom?: number
): { fontSize: number; pitch: number; top: number; left: number; maxWidth: number; heartSlot: number; height: number } {
  const left = width * (cover ? COVER_LEFT : BODY_LEFT);
  const maxWidth = width * (cover ? COVER_WIDTH : BODY_WIDTH);
  let fontSize = width * (cover ? COVER_SIZE : BODY_SIZE);
  const minSize = width * (cover ? 0.07 : 0.045);
  const markTop = height * MARK_CENTER - width * MARK_SIZE * 0.7;
  const bottom = inkBottom ?? markTop - height * 0.035;
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  const measure = (size: number) => {
    const pitch = size * (cover ? COVER_LEADING : BODY_LEADING);
    const heartSlot = cover ? size * HEART_RATIO + width * HEART_GAP + width * 0.034 : 0;
    const block = blockHeight(ctx, tokens, size, pitch, maxWidth, heartSlot, fontFamily);
    return { pitch, heartSlot, ...block };
  };
  const topMin = height * (cover ? 0.11 : 0.125);
  let laid = measure(fontSize);
  while (fontSize > minSize && (laid.height > bottom - topMin || laid.tooWide)) {
    fontSize = Math.max(minSize, fontSize - width * 0.003);
    laid = measure(fontSize);
    if (fontSize === minSize) break;
  }
  const slack = Math.max(0, bottom - topMin - laid.height);
  let top = topMin + slack * (cover ? 0.18 : 0.32);
  if (cover && laid.lines > 0 && laid.lines <= 2 && fontSize >= width * COVER_SIZE * 0.92) {
    const anchored = height * (laid.lines === 1 ? 0.34 : 0.244);
    if (anchored + laid.height < bottom) top = anchored;
  }
  return { fontSize, pitch: laid.pitch, top, left, maxWidth, heartSlot: laid.heartSlot, height: laid.height };
}

export function paintTemplate33Slide(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: {
    text: string;
    tabIndex: number;
    slideCount?: number;
    isCover?: boolean;
    isCta?: boolean;
    promo?: CanvasImageSource | null;
    fontFamily?: string;
    labelFontFamily?: string;
  }
) {
  const slideCount = options.slideCount ?? IMAGE_TEMPLATE33_SLIDE_COUNT;
  const isCta = options.isCta ?? (options.tabIndex === slideCount - 1 && slideCount > 1);
  const isCover = options.isCover ?? (options.tabIndex === 0 && !isCta);
  const fontFamily = options.fontFamily ?? IMAGE_TEMPLATE33_FONT_STACK;

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  setLetterSpacing(ctx, '0px');
  paintPaper(ctx, width, height);

  if (isCta) {
    const ceiling = imageTemplate2Q5PromoTextCeiling(width, height);
    const copy = slideCopy(options.text);
    const tokens = tokensFrom(copy, false);
    let textBottom = 0;
    if (tokens.length) {
      const fitted = fitSize(ctx, tokens, width, height, false, fontFamily, ceiling);
      ctx.font = `400 ${fitted.fontSize}px ${fontFamily}`;
      paintLines(
        ctx,
        width,
        tokens,
        fitted.fontSize,
        fitted.pitch,
        fitted.left,
        fitted.maxWidth,
        fitted.top,
        false,
        fontFamily
      );
      textBottom = fitted.top + fitted.height;
    }
    paintImageTemplate2Q5Promo(ctx, width, height, {
      promo: options.promo ?? null,
      fontFamily: CTA_LABEL_FONT,
      textColor: IMAGE_TEMPLATE33_INK,
      textBottom,
      fontWeight: 700,
    });
    return;
  }

  const copy = slideCopy(options.text);
  const tokens = tokensFrom(copy, isCover);
  if (tokens.length) {
    const fitted = fitSize(ctx, tokens, width, height, isCover, fontFamily);
    ctx.font = `400 ${fitted.fontSize}px ${fontFamily}`;
    paintLines(
      ctx,
      width,
      tokens,
      fitted.fontSize,
      fitted.pitch,
      fitted.left,
      fitted.maxWidth,
      fitted.top,
      isCover,
      fontFamily
    );
  }
  paintMark(ctx, width, height, fontFamily);
}
