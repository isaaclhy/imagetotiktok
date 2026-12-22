import { splitCopycatQuestionAndOptions } from '@/app/lib/copycat/flamingo-cards';
import {
  imageTemplate2Q5PromoTextCeiling,
  paintImageTemplate2Q5Promo,
} from '@/app/lib/image-template-2-cover';

/**
 * Faded pink heart glow (image template 34).
 *
 * A large, soft heart sits in the centre of a pale blush plate, with a fine
 * grain already in the photograph. Cover type is Source Serif Pro Bold,
 * uppercase, dark brown, centred. Question slides use the same face, numbered,
 * and keep lettered choices when a post has them. The last question keeps its
 * copy, sits higher, and closes with template 2's App Store promo. The download
 * label stays in the brown serif. There is no extra CTA slide.
 */
export const IMAGE_TEMPLATE34_QUESTION_COUNT = 5;
export const IMAGE_TEMPLATE34_SLIDE_COUNT = IMAGE_TEMPLATE34_QUESTION_COUNT + 1;
/** Last question. The App Store mock sits on this slide. */
export const IMAGE_TEMPLATE34_CTA_TAB = IMAGE_TEMPLATE34_QUESTION_COUNT;

export const IMAGE_TEMPLATE34_BG_SRC = '/image-templates/template-34-heart-bg.jpg';
export const IMAGE_TEMPLATE34_INK = '#6C2B0A';
export const IMAGE_TEMPLATE34_FALLBACK_BG = '#F6D5D4';

export const IMAGE_TEMPLATE34_FONT_STACK =
  '"Source Serif Pro", "Libre Baskerville", Georgia, "Times New Roman", serif';

/** Original plate measurements were 1266x1582; later sets scaled by 1440/1582. */
const PLATE_SCALE = 1440 / 1582;
const COVER_SIZE = (74 * PLATE_SCALE) / 1080;
const COVER_LEADING = (85 * PLATE_SCALE) / (74 * PLATE_SCALE);
const COVER_WIDTH = (1000 * PLATE_SCALE) / 1080;
const QUESTION_SIZE = (58 * PLATE_SCALE) / 1080;
const QUESTION_LEADING = (74 * PLATE_SCALE) / (58 * PLATE_SCALE);
const QUESTION_WIDTH = (894 * PLATE_SCALE + 10) / 1080;
const OPTION_SIZE = QUESTION_SIZE * 0.78;
const OPTION_LEADING = 1.28;
const OPTION_GAP = 0.72;
const COVER_CENTER = 0.5;
const QUESTION_CENTER = 0.48;
const CTA_TOP = (290 * PLATE_SCALE) / 1440;
const SIDE_PAD = 40 / 1080;

export function isImageTemplate34Id(templateId: number | null | undefined): boolean {
  return templateId === 34;
}

export async function loadTemplate34Fonts(): Promise<void> {
  const loads = [document.fonts.load('700 80px "Source Serif Pro"')];
  await Promise.all(loads.map((pending) => pending.catch(() => undefined)));
  await document.fonts.ready;
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = value;
}

function typo(text: string): string {
  return text.replace(/'/g, '\u2019');
}

function sourceSize(image: CanvasImageSource): { width: number; height: number } {
  const source = image as {
    width?: number;
    height?: number;
    naturalWidth?: number;
    naturalHeight?: number;
  };
  return {
    width: source.naturalWidth || source.width || 0,
    height: source.naturalHeight || source.height || 0,
  };
}

/** Scale the plate to the frame height, then centre-crop to the frame width. */
export function drawTemplate34Background(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  background?: CanvasImageSource | null
) {
  ctx.fillStyle = IMAGE_TEMPLATE34_FALLBACK_BG;
  ctx.fillRect(0, 0, width, height);
  if (!background) return;
  const size = sourceSize(background);
  if (size.width <= 0 || size.height <= 0) return;
  const scaledWidth = size.width * (height / size.height);
  const dx = (width - scaledWidth) / 2;
  ctx.drawImage(background, dx, 0, scaledWidth, height);
}

function wrapParagraph(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0]!;
  if (ctx.measureText(current).width > maxWidth) {
    const broken = breakLongWord(ctx, current, maxWidth);
    lines.push(...broken.slice(0, -1));
    current = broken[broken.length - 1] ?? current;
  }
  for (const word of words.slice(1)) {
    const pieces = ctx.measureText(word).width > maxWidth ? breakLongWord(ctx, word, maxWidth) : [word];
    for (const piece of pieces) {
      const next = `${current} ${piece}`;
      if (ctx.measureText(next).width <= maxWidth) current = next;
      else {
        lines.push(current);
        current = piece;
      }
    }
  }
  lines.push(current);
  return lines;
}

function breakLongWord(ctx: CanvasRenderingContext2D, word: string, maxWidth: number): string[] {
  const parts: string[] = [];
  let current = '';
  for (const ch of word) {
    const next = current + ch;
    if (current && ctx.measureText(next).width > maxWidth) {
      parts.push(current);
      current = ch;
    } else current = next;
  }
  if (current) parts.push(current);
  return parts.length ? parts : [word];
}

function wrapBlock(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.replace(/\r/g, '').split('\n')) {
    const wrapped = wrapBalanced(ctx, paragraph, maxWidth);
    if (wrapped.length === 0) lines.push('');
    else lines.push(...wrapped);
  }
  return lines;
}

/** Keep the greedy line count, then tighten the wrap so the lines sit more evenly. */
function wrapBalanced(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const greedy = wrapParagraph(ctx, text, maxWidth);
  if (greedy.length <= 1) return greedy;
  let low = 0;
  let high = maxWidth;
  for (let i = 0; i < 14; i++) {
    const mid = (low + high) / 2;
    if (wrapParagraph(ctx, text, mid).length <= greedy.length) high = mid;
    else low = mid;
  }
  return wrapParagraph(ctx, text, high);
}

function alreadyNumbered(text: string): boolean {
  return /^\s*\d{1,2}[.)]\s+\S/.test(text);
}

function numberedQuestion(text: string, tabIndex: number): string {
  const trimmed = text.trim();
  if (!trimmed || alreadyNumbered(trimmed) || tabIndex <= 0) return trimmed;
  return `${tabIndex}. ${trimmed}`;
}

type ParsedOption = { label: string; text: string };

function parseOptions(source: string): ParsedOption[] {
  return source
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const match = line.match(/^([A-Za-z]|\d{1,2})[.)]\s*([\s\S]*)$/);
      const text = (match ? match[2] : line).trim();
      const marker = match?.[1];
      const label =
        marker && /[A-Za-z]/.test(marker)
          ? `${marker.toLowerCase()}.`
          : marker && /\d/.test(marker)
            ? `${marker}.`
            : `${String.fromCharCode(97 + index)}.`;
      return { label, text };
    });
}

function blockHeight(lineCount: number, fontSize: number, leading: number): number {
  if (lineCount <= 0) return 0;
  return (lineCount - 1) * fontSize * leading + fontSize;
}

function paintLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  cx: number,
  top: number,
  fontSize: number,
  leading: number
): number {
  const pitch = fontSize * leading;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  lines.forEach((line, index) => {
    ctx.fillText(line, cx, top + index * pitch);
  });
  return top + blockHeight(lines.length, fontSize, leading);
}

function fitCover(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
  fontFamily: string
) {
  const maxWidth = Math.min(width * COVER_WIDTH, width - width * SIDE_PAD * 2);
  let size = width * COVER_SIZE;
  const minSize = width * 0.034;
  const maxBlock = height * 0.72;
  const measure = (fontSize: number) => {
    ctx.font = `700 ${fontSize}px ${fontFamily}`;
    const lines = text ? wrapBlock(ctx, text, maxWidth) : [];
    return { lines, block: blockHeight(lines.length, fontSize, COVER_LEADING) };
  };
  let laid = measure(size);
  while (size > minSize && (laid.block > maxBlock || laid.lines.some((line) => {
    ctx.font = `700 ${size}px ${fontFamily}`;
    return ctx.measureText(line).width > maxWidth + 1;
  }))) {
    size = Math.max(minSize, size - width * 0.0015);
    laid = measure(size);
    if (size === minSize) break;
  }
  return { size, ...laid };
}

function fitQuestion(
  ctx: CanvasRenderingContext2D,
  question: string,
  options: ParsedOption[],
  width: number,
  maxBlock: number,
  fontFamily: string
) {
  const maxWidth = Math.min(width * QUESTION_WIDTH, width - width * SIDE_PAD * 2);
  let questionSize = width * QUESTION_SIZE;
  let optionSize = width * OPTION_SIZE;
  const minQuestion = width * 0.028;
  const minOption = width * 0.022;

  const layout = () => {
    ctx.font = `700 ${questionSize}px ${fontFamily}`;
    const questionLines = question ? wrapBlock(ctx, question, maxWidth) : [];
    const questionBlock = blockHeight(questionLines.length, questionSize, QUESTION_LEADING);
    ctx.font = `700 ${optionSize}px ${fontFamily}`;
    const optionLines = options.map((option) =>
      wrapBlock(ctx, `${option.label} ${option.text}`.trim(), maxWidth)
    );
    const optionRowCount = optionLines.reduce((sum, lines) => sum + Math.max(lines.length, 1), 0);
    const optionBlock = blockHeight(optionRowCount, optionSize, OPTION_LEADING);
    const gap = questionLines.length && optionLines.length ? questionSize * OPTION_GAP : 0;
    return { questionLines, questionBlock, optionLines, optionBlock, gap, maxWidth };
  };

  let laid = layout();
  while (
    (questionSize > minQuestion || optionSize > minOption) &&
    laid.questionBlock + laid.gap + laid.optionBlock > maxBlock
  ) {
    if (questionSize > minQuestion) questionSize = Math.max(minQuestion, questionSize - width * 0.0012);
    if (optionSize > minOption) optionSize = Math.max(minOption, optionSize - width * 0.001);
    laid = layout();
    if (questionSize === minQuestion && optionSize === minOption) break;
  }
  return { questionSize, optionSize, ...laid };
}

function paintCover(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  fontFamily: string
) {
  const text = typo(title.trim()).toUpperCase();
  if (!text) return;
  const laid = fitCover(ctx, text, width, height, fontFamily);
  // Canvas "top" sits a little above Source Serif's cap height; nudge to the reference.
  const top = height * COVER_CENTER - laid.block / 2 + height * (7 / 1440);
  ctx.fillStyle = IMAGE_TEMPLATE34_INK;
  ctx.font = `700 ${laid.size}px ${fontFamily}`;
  setLetterSpacing(ctx, '0px');
  paintLines(ctx, laid.lines, width / 2, Math.max(height * 0.06, top), laid.size, COVER_LEADING);
}

function paintQuestion(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  tabIndex: number,
  fontFamily: string,
  bounds: { top: number; bottom: number; center?: number }
): number {
  const split = splitCopycatQuestionAndOptions(text);
  const question = numberedQuestion(typo(split.question), tabIndex);
  const options = split.options.trim() ? parseOptions(split.options) : [];
  if (!question && options.length === 0) return bounds.top;
  const maxBlock = Math.max(height * 0.12, bounds.bottom - bounds.top);
  const laid = fitQuestion(ctx, question, options, width, maxBlock, fontFamily);
  const total = laid.questionBlock + laid.gap + laid.optionBlock;
  let top =
    bounds.center != null ? bounds.center - total / 2 + height * (3 / 1440) : bounds.top;
  if (top < bounds.top) top = bounds.top;
  if (top + total > bounds.bottom) top = Math.max(bounds.top, bounds.bottom - total);

  ctx.fillStyle = IMAGE_TEMPLATE34_INK;
  setLetterSpacing(ctx, '0px');
  ctx.font = `700 ${laid.questionSize}px ${fontFamily}`;
  let y = paintLines(ctx, laid.questionLines, width / 2, top, laid.questionSize, QUESTION_LEADING);
  if (!laid.optionLines.length) return y;
  y += laid.gap;
  ctx.font = `700 ${laid.optionSize}px ${fontFamily}`;
  laid.optionLines.forEach((lines) => {
    y = paintLines(ctx, lines, width / 2, y, laid.optionSize, OPTION_LEADING);
  });
  return y;
}

export function paintTemplate34Slide(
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
    background?: CanvasImageSource | null;
    fontFamily?: string;
    labelFontFamily?: string;
  }
) {
  const slideCount = options.slideCount ?? IMAGE_TEMPLATE34_SLIDE_COUNT;
  const isCta = options.isCta ?? (options.tabIndex === slideCount - 1 && slideCount > 1);
  const isCover = options.isCover ?? (options.tabIndex === 0 && !isCta);
  const fontFamily = options.fontFamily ?? IMAGE_TEMPLATE34_FONT_STACK;
  const labelFontFamily = options.labelFontFamily ?? fontFamily;

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  setLetterSpacing(ctx, '0px');
  drawTemplate34Background(ctx, width, height, options.background);

  if (isCta) {
    const ceiling = imageTemplate2Q5PromoTextCeiling(width, height);
    const textBottom = paintQuestion(ctx, width, height, options.text, options.tabIndex, fontFamily, {
      top: height * CTA_TOP,
      bottom: ceiling,
    });
    paintImageTemplate2Q5Promo(ctx, width, height, {
      promo: options.promo ?? null,
      fontFamily: labelFontFamily,
      textColor: IMAGE_TEMPLATE34_INK,
      textBottom,
      fontWeight: 700,
    });
    return;
  }

  if (isCover) {
    paintCover(ctx, width, height, options.text, fontFamily);
    return;
  }

  paintQuestion(ctx, width, height, options.text, options.tabIndex, fontFamily, {
    top: height * 0.08,
    bottom: height * 0.92,
    center: height * QUESTION_CENTER,
  });
}
