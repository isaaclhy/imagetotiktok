'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  copycatPostSlideBodiesClean,
  filterCopycatPostsByMinViews,
  FLAMINGO_CARDS_FEED,
  isCopycatPromoNoiseSlide,
  splitCopycatQuestionAndOptions,
  type CopycatPost,
} from '@/app/lib/copycat/flamingo-cards';
import { getFlamingoCardsPosts } from '@/app/lib/copycat/flamingo-convos';
import { getFlamingoConvoPosts } from '@/app/lib/copycat/flamingo-convo';
import { getQuestions21Posts } from '@/app/lib/copycat/questions-21';
import { getItsAllAboutLovingYouPosts } from '@/app/lib/copycat/itsallaboutlovingyou';
import { getTryDeepenPosts } from '@/app/lib/copycat/trydeepen';
import { getWeDeepOnePosts } from '@/app/lib/copycat/wedeepone';
import { getCoupleDeepQuestionsPosts } from '@/app/lib/copycat/coupledeepquestions';
import { getCrayCrayQuestions03Posts } from '@/app/lib/copycat/craycrayquestions03';
import { getCrayCrayQuestions7Posts } from '@/app/lib/copycat/craycrayquestions7';
import { getDeepQuestionsAppPosts } from '@/app/lib/copycat/deepquestionsapp';
import { getFlamingoCardsTiktokPosts } from '@/app/lib/copycat/flamingo-cards-tiktok';
import { getQuestionsForTonightPosts } from '@/app/lib/copycat/questionsfortonight';
import { getCoupleSyxPosts } from '@/app/lib/copycat/couple-syx';
import { getMisunderstoodCou4Posts } from '@/app/lib/copycat/misunderstood-cou4';
import { getSandraWritesThisPosts } from '@/app/lib/copycat/sandrawritesthis';
import { getWeDeep2Posts } from '@/app/lib/copycat/wedeep2';
import { getIHaveSolutionsForLovePosts } from '@/app/lib/copycat/ihavesolutionsforlove';
import { getHayleyCa24Posts } from '@/app/lib/copycat/hayleyca24';
import { getCoupleCardsPosts } from '@/app/lib/copycat/couple-cards';
import { getHhTalkPosts } from '@/app/lib/copycat/hhtalk';
import { getGoldenThoughtsDailyPosts } from '@/app/lib/copycat/goldenthoughtsdaily';
import { getLvrsbaePosts } from '@/app/lib/copycat/lvrsbae';
import { getSpillCardsAppPosts } from '@/app/lib/copycat/spillcardsapp';
import { getHookPosts } from '@/app/lib/copycat/hook-posts';
import {
  canSharePhotoFiles,
  copycatSlidesAsPhotoFiles,
  renderCopycatSlides,
  zipRenderedCopycatSlides,
} from '@/app/lib/copycat/export-slides';
import { IMAGE_TEMPLATE2_PASTEL_COLORS, IMAGE_TEMPLATE2_TOP_LABEL } from '@/app/lib/constants';
import {
  IMAGE_TEMPLATE2_Q5_PROMO_LABEL,
  IMAGE_TEMPLATE2_Q5_PROMO_LABEL_GAP_RATIO,
  IMAGE_TEMPLATE2_Q5_PROMO_LABEL_SIZE_RATIO,
  IMAGE_TEMPLATE2_Q5_PROMO_SRC,
  IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO,
  IMAGE_TEMPLATE2_Q5_PROMO_WIDTH_RATIO,
  IMAGE_TEMPLATE2_Q5_TEXT_CENTER_RATIO,
  IMAGE_TEMPLATE2_QUESTION_CENTER_RATIO,
  IMAGE_TEMPLATE2_QUESTION_SIZE_RATIO,
  IMAGE_TEMPLATE2_TEXT_COLOR,
} from '@/app/lib/image-template-2-cover';
import {
  IMAGE_TEMPLATE6_BEAR_SRCS,
  IMAGE_TEMPLATE6_FRAME_BG,
  IMAGE_TEMPLATE6_TEXT_COLOR,
} from '@/app/lib/image-template-6-kawaii';
import {
  IMAGE_TEMPLATE13_BG,
  IMAGE_TEMPLATE13_COVER_SIZE,
  IMAGE_TEMPLATE13_FONT_STACK,
  IMAGE_TEMPLATE13_FONT_WEIGHT,
  IMAGE_TEMPLATE13_LETTER_SPACING,
  IMAGE_TEMPLATE13_OPTION_GAP,
  IMAGE_TEMPLATE13_OPTION_SIZE,
  IMAGE_TEMPLATE13_OPTION_WEIGHT,
  IMAGE_TEMPLATE13_PROMO_LABEL_GAP,
  IMAGE_TEMPLATE13_PROMO_LABEL_SIZE,
  IMAGE_TEMPLATE13_PROMO_VISIBLE,
  IMAGE_TEMPLATE13_PROGRESS_H,
  IMAGE_TEMPLATE13_PROGRESS_INSET,
  IMAGE_TEMPLATE13_PROGRESS_Y,
  IMAGE_TEMPLATE13_QUESTION_SIZE,
  IMAGE_TEMPLATE13_SIDE_PAD,
  IMAGE_TEMPLATE13_TEXT_WIDTH,
  template13ProgressRatio,
} from '@/app/lib/image-template-13-cover';
import {
  IMAGE_TEMPLATE15_COVER_SIZE_RATIO,
  IMAGE_TEMPLATE15_CARD_BG,
  IMAGE_TEMPLATE15_CARD_BORDER,
  IMAGE_TEMPLATE15_CARD_BORDER_RATIO,
  IMAGE_TEMPLATE15_CARD_INSET_X,
  IMAGE_TEMPLATE15_CARD_INSET_Y,
  IMAGE_TEMPLATE15_CARD_RADIUS_RATIO,
  IMAGE_TEMPLATE15_FRAME_BG,
  IMAGE_TEMPLATE15_QUESTION_FONT_STACK,
  pickTemplate15FrameColor,
  IMAGE_TEMPLATE15_LINE_HEIGHT,
  IMAGE_TEMPLATE15_MARK,
  IMAGE_TEMPLATE15_MARK_SIZE_RATIO,
  IMAGE_TEMPLATE15_MARK_TOP_RATIO,
  IMAGE_TEMPLATE15_QUESTION_SIZE_RATIO,
  IMAGE_TEMPLATE15_QUESTION_TOP_RATIO,
  IMAGE_TEMPLATE15_TEXT,
  IMAGE_TEMPLATE15_TEXT_INSET_X,
  layoutTemplate15Question,
  type Template15QuestionLayout,
} from '@/app/lib/image-template-15-cards';
import {
  fetchPinterestCoverImage,
  IMAGE_TEMPLATE15_PINTEREST_QUERY,
  PINTEREST_COVER_CANDIDATE_POOL,
} from '@/app/lib/pinterest';
import {
  IMAGE_TEMPLATE14_CARD_INSET_X,
  IMAGE_TEMPLATE14_CARD_INSET_Y,
  IMAGE_TEMPLATE14_EDGE_BLUR_RATIO,
  IMAGE_TEMPLATE14_EDGE_SCALE,
  IMAGE_TEMPLATE14_CARD_RADIUS_RATIO,
  IMAGE_TEMPLATE14_COLORS,
  IMAGE_TEMPLATE14_FONT_STACK,
  IMAGE_TEMPLATE14_FRAME_BG,
  IMAGE_TEMPLATE14_GRAIN_SRC,
  IMAGE_TEMPLATE14_LINE_HEIGHT,
  IMAGE_TEMPLATE14_OPTION_GAP,
  IMAGE_TEMPLATE14_OPTION_LINE_HEIGHT,
  IMAGE_TEMPLATE14_OPTION_SIZE_RATIO,
  IMAGE_TEMPLATE14_OPTION_TOP_RATIO,
  IMAGE_TEMPLATE14_MARK_SIZE_RATIO,
  IMAGE_TEMPLATE14_MARK_Y_RATIO,
  IMAGE_TEMPLATE14_CTA_TEXT_CENTER_RATIO,
  IMAGE_TEMPLATE14_CTA_TEXT_MAX_HEIGHT_RATIO,
  IMAGE_TEMPLATE14_DEFAULT_STYLE,
  IMAGE_TEMPLATE14_STYLE_OPTIONS,
  isTemplate14StyleId,
  pickDifferentTemplate14Style,
  pickRandomTemplate14Style,
  template14CardCssBackground,
  template14CoverSizeRatio,
  template14LookLabel,
  template14QuestionSizeRatio,
  template14TextForStyle,
  type Template14StyleId,
} from '@/app/lib/image-template-14-cards';
import { NotesQuestionsPreview } from '@/app/components/NotesQuestionsPreview';
import { PastelSlideshowPreview } from '@/app/components/PastelSlideshowPreview';
import {
  IMAGE_TEMPLATE18_DEFAULT_STYLE,
  IMAGE_TEMPLATE18_SLIDE_COUNT,
  pickDifferentTemplate18Look,
  pickRandomTemplate18Look,
  shuffleTemplate18PastelBody,
  template18LookLabel,
  template18PastelBodyTones,
  template18PastelSlidesForCount,
  type Template18PastelTone,
  type Template18StyleId,
} from '@/app/lib/image-template-18-pastel';
import { BoldSolidPreview } from '@/app/components/BoldSolidPreview';
import { FlatDarkPreview } from '@/app/components/FlatDarkPreview';
import { FlatSerifPreview } from '@/app/components/FlatSerifPreview';
import { DarkCatsPreview } from '@/app/components/DarkCatsPreview';
import { PenguinCardsPreview } from '@/app/components/PenguinCardsPreview';
import { AwwEwwPreview } from '@/app/components/AwwEwwPreview';
import {
  IMAGE_TEMPLATE26_DEFAULT_BUNNY_SEED,
  rollTemplate26BunnySeed,
  template26BunnyLabel,
} from '@/app/lib/image-template-26-aww-eww';
import { PinkCardsPreview } from '@/app/components/PinkCardsPreview';
import { DottedGridPreview } from '@/app/components/DottedGridPreview';
import { RedGlowPreview } from '@/app/components/RedGlowPreview';
import {
  pickDifferentTemplate19Color,
  pickTemplate19ShuffleColor,
  template19ColourLabel,
  type Template19ColorId,
} from '@/app/lib/image-template-19-glow';
import { OceanSlideshowPreview } from '@/app/components/OceanSlideshowPreview';
import { RedRoundedPreview } from '@/app/components/RedRoundedPreview';
import { SplitCoverPreview } from '@/app/components/SplitCoverPreview';
import {
  template17BackgroundSrcAt,
  template17TabForQuestions,
} from '@/app/lib/copycat/template17-background';
import {
  IMAGE_TEMPLATE24_DEFAULT_LOOK,
  rerollTemplate24Look,
  rollTemplate24Look,
  type Template24Look,
} from '@/app/lib/image-template-24-penguin';
import {
  inferTemplate27Audience,
  isTemplate27AudiencePick,
  template27CoverLabel,
  template27CoverTitle,
  type Template27Audience,
  type Template27AudiencePick,
} from '@/app/lib/image-template-27-pink-cards';
import {
  IMAGE_TEMPLATE28_DEFAULT_SEED,
  fillTemplate28Questions,
  rollTemplate28Seed,
  template28CoverPlainText,
  template28LookFromSeed,
  template28LookLabel,
} from '@/app/lib/image-template-28-dotted';
import { PastelDashesPreview } from '@/app/components/PastelDashesPreview';
import { WavyBlobPreview } from '@/app/components/WavyBlobPreview';
import { PinkHighlightPreview } from '@/app/components/PinkHighlightPreview';
import { PinkHeartPreview } from '@/app/components/PinkHeartPreview';
import { GrainCardPreview } from '@/app/components/GrainCardPreview';
import { pickTemplate31Color } from '@/app/lib/image-template-31-cards';
import {
  IMAGE_TEMPLATE30_COVER_OPTIONS,
  IMAGE_TEMPLATE30_DEFAULT_COVER,
  IMAGE_TEMPLATE30_DEFAULT_TYPEFACE,
  IMAGE_TEMPLATE30_TYPEFACE_OPTIONS,
  isTemplate30Cover,
  isTemplate30Typeface,
  template30LookLabel,
  type Template30Cover,
  type Template30Typeface,
} from '@/app/lib/image-template-30-pastel-dashes';

const TIKTOK_SANS_STACK = '"TikTok Sans", system-ui, -apple-system, sans-serif';
const COPYCAT_APP_NAME = 'Spill It';
const COPYCAT_COVER_HEARTS = '♥ ♥ ♥';
/** Text-only covers and template-13 questions sit above center — closer to natural eye level. */
const COPYCAT_TEXT_ONLY_COVER_TOP = 0.38;
const COPYCAT_TEXT_ONLY_COVER_SIZE_T2 = 0.074;

export type CopycatTemplateId = 1 | 2 | 6 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34;

function CopycatAppMarkFooter({
  isCover,
  color,
  fontFamily,
  fontSize,
  fontWeight,
  bottom,
  top,
  heartsLetterSpacing = '0.12em',
}: {
  isCover: boolean;
  color: string;
  fontFamily: string;
  fontSize: string;
  fontWeight?: number | string;
  bottom?: string;
  top?: string;
  heartsLetterSpacing?: string;
}) {
  return (
    <div
      className="absolute inset-x-[8%] z-10 flex flex-col items-center text-center"
      style={{
        bottom,
        top,
        color,
        fontFamily,
        transform: top ? 'translateY(-50%)' : undefined,
      }}
    >
      {isCover ? (
        <span
          className="leading-none"
          style={{ fontSize: '3.6cqw', marginBottom: '0.35em', letterSpacing: heartsLetterSpacing }}
          aria-hidden
        >
          {COPYCAT_COVER_HEARTS}
        </span>
      ) : null}
      <span style={{ fontSize, fontWeight }}>{COPYCAT_APP_NAME}</span>
    </div>
  );
}

type CopycatPanelProps = {
  competitorId: string;
  competitorOptions?: readonly { id: string; label: string }[];
  onCompetitorChange?: (competitorId: string) => void;
  templateId: CopycatTemplateId;
  /** When true, draw only from the curated hook posts, ignoring competitor feeds. */
  useHookPosts?: boolean;
};

/** Unbiased int in [0, maxExclusive) via crypto (not Math.random). */
function cryptoRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  let x = 0;
  do {
    crypto.getRandomValues(buf);
    x = buf[0]!;
  } while (x >= limit);
  return x % maxExclusive;
}

function shuffleCrypto<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

type ScrollHold = {
  windowX: number;
  windowY: number;
  anchors: { el: HTMLElement; top: number; left: number }[];
};

/** Scrollable ancestors of the control the user just tapped, plus the window. */
function captureScrollHold(start: HTMLElement): ScrollHold {
  const anchors: ScrollHold['anchors'] = [];
  let node: HTMLElement | null = start;
  while (node) {
    const { overflowY, overflowX } = getComputedStyle(node);
    const scrollsY = overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay';
    const scrollsX = overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'overlay';
    if (scrollsY || scrollsX) {
      anchors.push({ el: node, top: node.scrollTop, left: node.scrollLeft });
    }
    node = node.parentElement;
  }
  return { windowX: window.scrollX, windowY: window.scrollY, anchors };
}

function restoreScrollHold(hold: ScrollHold) {
  window.scrollTo(hold.windowX, hold.windowY);
  for (const anchor of hold.anchors) {
    if (!anchor.el.isConnected) continue;
    anchor.el.scrollTop = anchor.top;
    anchor.el.scrollLeft = anchor.left;
  }
}

/** Draw next id from a without-replacement bag; reshuffle when empty (never repeats last if possible). */
function drawFromBag(
  bag: string[],
  allIds: string[],
  excludeLast?: string | null
): { next: string; bag: string[] } {
  let nextBag = bag;
  if (nextBag.length === 0) {
    const pool = allIds.filter((id) => id !== excludeLast);
    nextBag = shuffleCrypto(pool.length > 0 ? pool : allIds);
  }
  const next = nextBag[0]!;
  return { next, bag: nextBag.slice(1) };
}

function pickNUniqueRandom(pool: readonly string[], count: number): string[] {
  if (pool.length === 0 || count <= 0) return [];
  const out: string[] = [];
  let deck = shuffleCrypto(pool);
  for (let i = 0; i < count; i++) {
    if (deck.length === 0) deck = shuffleCrypto(pool);
    out.push(deck[0]!);
    deck = deck.slice(1);
  }
  return out;
}

function pickTemplate14Color(exclude?: string): string {
  const pool = IMAGE_TEMPLATE14_COLORS.filter(
    (color) => color.toLowerCase() !== exclude?.trim().toLowerCase()
  );
  const colors = pool.length > 0 ? pool : IMAGE_TEMPLATE14_COLORS;
  return colors[cryptoRandomInt(colors.length)]!;
}

function templateFrameAspect(_templateId: CopycatTemplateId): string {
  return 'aspect-3/4';
}

/** Question copy for template 15, sized with the same cap and shrink as the export. */
function Template15QuestionCopy({ text }: { text: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Template15QuestionLayout | null>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let cancelled = false;
    const apply = () => {
      if (cancelled || !frameRef.current) return;
      const width = frameRef.current.clientWidth;
      const height = frameRef.current.clientHeight;
      if (width <= 0 || height <= 0) return;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      setLayout(layoutTemplate15Question(ctx, width, height, text));
    };
    apply();
    const observer = new ResizeObserver(() => apply());
    observer.observe(frame);
    const fonts = document.fonts;
    void fonts.load('500 64px "Playfair Display"').then(() => apply());
    void fonts.ready.then(() => apply());
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [text]);

  return (
    <div ref={frameRef} className="pointer-events-none absolute inset-0 z-10">
      {layout ? (
        <div
          className="absolute text-left"
          style={{
            left: layout.x,
            top: layout.y,
            width: layout.maxWidth,
            color: IMAGE_TEMPLATE15_TEXT,
            fontFamily: IMAGE_TEMPLATE15_QUESTION_FONT_STACK,
            fontSize: layout.fontSize,
            fontWeight: 500,
            letterSpacing: '0px',
          }}
        >
          {layout.lines.map((line, index) => (
            <div
              key={index}
              className="whitespace-nowrap"
              style={{ height: layout.lineHeight, lineHeight: `${layout.lineHeight}px` }}
            >
              {line || '\u00a0'}
            </div>
          ))}
        </div>
      ) : (
        <p
          className="absolute z-10 whitespace-pre-wrap wrap-break-word text-left"
          style={{
            left: `${IMAGE_TEMPLATE15_TEXT_INSET_X * 100}%`,
            width: `${(1 - IMAGE_TEMPLATE15_TEXT_INSET_X * 2) * 100}%`,
            top: `${IMAGE_TEMPLATE15_QUESTION_TOP_RATIO * 100}%`,
            color: IMAGE_TEMPLATE15_TEXT,
            fontFamily: IMAGE_TEMPLATE15_QUESTION_FONT_STACK,
            fontSize: `${IMAGE_TEMPLATE15_QUESTION_SIZE_RATIO * 100}cqw`,
            fontWeight: 500,
            lineHeight: IMAGE_TEMPLATE15_LINE_HEIGHT,
          }}
        >
          {text}
        </p>
      )}
    </div>
  );
}

function CopycatSlidePreview({
  templateId,
  tabIndex,
  text,
  leftAlign = false,
  template14Color,
  template14Style = IMAGE_TEMPLATE14_DEFAULT_STYLE,
  template15FrameBg,
  illustrationSrc,
  isCtaSlide = false,
  slideCount = 6,
  backgroundSrc,
  template18Style = IMAGE_TEMPLATE18_DEFAULT_STYLE,
  template18Scanlines = true,
  template18PastelSlides,
  template19Color = 'red',
  template24Look,
  template27Audience,
  template26BunnySeed = IMAGE_TEMPLATE26_DEFAULT_BUNNY_SEED,
  template28Seed = IMAGE_TEMPLATE28_DEFAULT_SEED,
  template30Typeface = IMAGE_TEMPLATE30_DEFAULT_TYPEFACE,
  template30Cover = IMAGE_TEMPLATE30_DEFAULT_COVER,
  template31Color,
}: {
  templateId: CopycatTemplateId;
  tabIndex: number;
  text: string;
  leftAlign?: boolean;
  template14Color?: string;
  template14Style?: Template14StyleId;
  template18Style?: Template18StyleId;
  template18Scanlines?: boolean;
  template18PastelSlides?: readonly Template18PastelTone[];
  template19Color?: Template19ColorId;
  template24Look?: Template24Look;
  template27Audience?: Template27Audience;
  template26BunnySeed?: number;
  template28Seed?: number;
  template30Typeface?: Template30Typeface;
  template30Cover?: Template30Cover;
  template31Color?: string;
  template15FrameBg?: string;
  illustrationSrc?: string;
  isCtaSlide?: boolean;
  slideCount?: number;
  backgroundSrc?: string;
}) {
  const isCover = tabIndex === 0;
  const showTemplate2StyleCta =
    (templateId === 1 ||
      templateId === 2 ||
      templateId === 6 ||
      templateId === 14 ||
      templateId === 15 ||
      templateId === 16) &&
    isCtaSlide;
  const showTemplate13Cta = templateId === 13 && isCtaSlide;
  const showSpillItMark =
    !showTemplate2StyleCta &&
    !showTemplate13Cta &&
    templateId !== 1 &&
    templateId !== 6 &&
    templateId !== 17 &&
    templateId !== 19 &&
    templateId !== 20 &&
    templateId !== 21 &&
    templateId !== 22 &&
    templateId !== 23 &&
    templateId !== 24 &&
    templateId !== 25 &&
    templateId !== 28 &&
    templateId !== 29 &&
    templateId !== 31 &&
    templateId !== 32 &&
    templateId !== 33 &&
    templateId !== 34;
  const alignLeft = Boolean(leftAlign && !isCover) || templateId === 2;
  const pastelBg =
    IMAGE_TEMPLATE2_PASTEL_COLORS[tabIndex % IMAGE_TEMPLATE2_PASTEL_COLORS.length]!;
  const card14Bg = template14Color ?? IMAGE_TEMPLATE14_COLORS[0]!;
  const card14Fill = template14CardCssBackground(card14Bg, template14Style);
  const card14Text = template14TextForStyle(card14Bg, template14Style);
  const card31Bg = template31Color ?? '#E4577C';
  const bodyAlignClass = alignLeft
    ? 'left-[11%] w-[78%] -translate-y-1/2 text-left'
    : 'left-1/2 w-[78%] -translate-x-1/2 -translate-y-1/2 text-center';

  if (templateId === 31) {
    return <GrainCardPreview text={text} isCover={isCover} isCta={isCtaSlide} backgroundColor={card31Bg} />;
  }

  if (templateId === 32) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#6E7C3B]">
        <WavyBlobPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 33) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#FCB3D9]">
        <PinkHighlightPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 34) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#F6D5D4]">
        <PinkHeartPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 21) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#126871]">
        <BoldSolidPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 23) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#252531]">
        <FlatDarkPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 28) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-white">
        <DottedGridPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
          seed={template28Seed}
        />
      </div>
    );
  }

  if (templateId === 26) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#5C5C5C]">
        <AwwEwwPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
          bunnySeed={template26BunnySeed}
        />
      </div>
    );
  }

  if (templateId === 27) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#E85FA8]">
        <PinkCardsPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
          audience={template27Audience}
        />
      </div>
    );
  }

  if (templateId === 25) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#241033]">
        <FlatSerifPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 29) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#2B111A]">
        <DarkCatsPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 30) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#FFDAC0]">
        <PastelDashesPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
          typeface={template30Typeface}
          cover={template30Cover}
        />
      </div>
    );
  }

  if (templateId === 24) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#E9F1EC]">
        <PenguinCardsPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCover={isCover}
          isCta={isCtaSlide}
          look={template24Look}
        />
      </div>
    );
  }

  if (templateId === 19) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-black">
        <RedGlowPreview text={text} isCover={isCover} isCta={isCtaSlide} color={template19Color} />
      </div>
    );
  }

  if (templateId === 20) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#0A4F78]">
        <OceanSlideshowPreview text={text} isCover={isCover} isCta={isCtaSlide} />
      </div>
    );
  }

  if (templateId === 22) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#1C0706]">
        <RedRoundedPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 18) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-black">
        <PastelSlideshowPreview
          text={text}
          tabIndex={tabIndex}
          slideCount={slideCount}
          isCta={isCtaSlide}
          styleId={template18Style}
          scanlines={template18Scanlines}
          pastelSlides={template18PastelSlides}
        />
      </div>
    );
  }

  if (templateId === 17) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-black">
        <SplitCoverPreview text={text} backgroundSrc={backgroundSrc} />
      </div>
    );
  }

  if (templateId === 16) {
    return (
      <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-white">
        <NotesQuestionsPreview
          text={text}
          tabIndex={tabIndex}
          questionCount={Math.max(1, slideCount - 1)}
          showCta={isCtaSlide}
        />
      </div>
    );
  }

  if (templateId === 15) {
    if (isCover) {
      return (
        <div className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4 bg-[#CDB892]">
          {illustrationSrc ? (
            <img
              src={illustrationSrc}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 animate-pulse bg-[#CDB892]" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-black/28" />
          <p
            className="absolute left-1/2 top-1/2 z-10 w-[78%] -translate-x-1/2 -translate-y-1/2 whitespace-pre-wrap wrap-break-word text-center text-white"
            style={{
              fontFamily: IMAGE_TEMPLATE15_QUESTION_FONT_STACK,
              fontSize: `${IMAGE_TEMPLATE15_COVER_SIZE_RATIO * 100}cqw`,
              fontWeight: 500,
              lineHeight: 1.2,
              textShadow: '0 2px 12px rgba(0,0,0,0.45)',
            }}
          >
            {text}
          </p>
          <CopycatAppMarkFooter
            isCover
            color="rgba(255,255,255,0.95)"
            fontFamily={TIKTOK_SANS_STACK}
            fontSize="3cqw"
            fontWeight={700}
            bottom="9%"
          />
        </div>
      );
    }

    const cardRadius = `${IMAGE_TEMPLATE15_CARD_RADIUS_RATIO * 100}cqw`;
    const cardBorder = `${IMAGE_TEMPLATE15_CARD_BORDER_RATIO * 100}cqw`;
    return (
      <div
        className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4"
        style={{
          backgroundColor: template15FrameBg ?? IMAGE_TEMPLATE15_FRAME_BG,
        }}
      >
        <div
          className="absolute overflow-hidden"
          style={{
            left: `${IMAGE_TEMPLATE15_CARD_INSET_X * 100}%`,
            top: `${IMAGE_TEMPLATE15_CARD_INSET_Y * 100}%`,
            width: `${(1 - IMAGE_TEMPLATE15_CARD_INSET_X * 2) * 100}%`,
            height: `${(1 - IMAGE_TEMPLATE15_CARD_INSET_Y * 2) * 100}%`,
            borderRadius: cardRadius,
            backgroundColor: IMAGE_TEMPLATE15_CARD_BORDER,
            padding: cardBorder,
          }}
        >
          <div
            className="relative h-full w-full overflow-hidden"
            style={{
              backgroundColor: IMAGE_TEMPLATE15_CARD_BG,
              borderRadius: `calc(${cardRadius} - ${cardBorder})`,
            }}
          >
            <p
              className="absolute left-1/2 z-10 -translate-x-1/2"
              style={{
                top: `${IMAGE_TEMPLATE15_MARK_TOP_RATIO * 100}%`,
                color: IMAGE_TEMPLATE15_TEXT,
                fontFamily: IMAGE_TEMPLATE15_QUESTION_FONT_STACK,
                fontSize: `${IMAGE_TEMPLATE15_MARK_SIZE_RATIO * 100}cqw`,
                fontWeight: 500,
              }}
            >
              {IMAGE_TEMPLATE15_MARK}
            </p>
          </div>
        </div>
        <Template15QuestionCopy text={text} />
        {showTemplate2StyleCta ? (
          <>
            <p
              className="absolute inset-x-[6%] z-20 text-center font-bold"
              style={{
                color: IMAGE_TEMPLATE15_TEXT,
                fontFamily: IMAGE_TEMPLATE15_QUESTION_FONT_STACK,
                fontSize: `${IMAGE_TEMPLATE2_Q5_PROMO_LABEL_SIZE_RATIO * (4 / 3) * 100}cqw`,
                bottom: `${(IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO + IMAGE_TEMPLATE2_Q5_PROMO_LABEL_GAP_RATIO) * 100}%`,
              }}
            >
              {IMAGE_TEMPLATE2_Q5_PROMO_LABEL}
            </p>
            <img
              src={IMAGE_TEMPLATE2_Q5_PROMO_SRC}
              alt="Spill It on the App Store"
              className="absolute left-1/2 z-20 -translate-x-1/2"
              style={{
                width: `${IMAGE_TEMPLATE2_Q5_PROMO_WIDTH_RATIO * 100}%`,
                maxWidth: 'none',
                top: `${(1 - IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO) * 100}%`,
              }}
            />
          </>
        ) : null}
      </div>
    );
  }

  if (templateId === 14) {
    return (
      <div
        className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4"
        style={{ backgroundColor: IMAGE_TEMPLATE14_FRAME_BG }}
      >
        <div
          className="pointer-events-none absolute"
          style={{
            left: `${IMAGE_TEMPLATE14_CARD_INSET_X * 100}%`,
            top: `${IMAGE_TEMPLATE14_CARD_INSET_Y * 100}%`,
            width: `${(1 - IMAGE_TEMPLATE14_CARD_INSET_X * 2) * 100}%`,
            height: `${(1 - IMAGE_TEMPLATE14_CARD_INSET_Y * 2) * 100}%`,
            borderRadius: `${IMAGE_TEMPLATE14_CARD_RADIUS_RATIO * 100}cqw`,
            backgroundColor: card14Fill.backgroundColor,
            backgroundImage: card14Fill.backgroundImage,
            transform: `scale(${IMAGE_TEMPLATE14_EDGE_SCALE})`,
            filter: `blur(${IMAGE_TEMPLATE14_EDGE_BLUR_RATIO * 100}cqw)`,
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute overflow-hidden"
          style={{
            left: `${IMAGE_TEMPLATE14_CARD_INSET_X * 100}%`,
            top: `${IMAGE_TEMPLATE14_CARD_INSET_Y * 100}%`,
            width: `${(1 - IMAGE_TEMPLATE14_CARD_INSET_X * 2) * 100}%`,
            height: `${(1 - IMAGE_TEMPLATE14_CARD_INSET_Y * 2) * 100}%`,
            borderRadius: `${IMAGE_TEMPLATE14_CARD_RADIUS_RATIO * 100}cqw`,
            backgroundColor: card14Fill.backgroundColor,
            backgroundImage: card14Fill.backgroundImage,
          }}
          aria-hidden
        >
          {card14Fill.showGrain ? (
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${IMAGE_TEMPLATE14_GRAIN_SRC})`,
              backgroundSize: '80px',
              opacity: 0.85,
              mixBlendMode: 'multiply',
            }}
          />
          ) : null}
        </div>
        <div
          className="absolute z-10"
          style={{
            left: `${IMAGE_TEMPLATE14_CARD_INSET_X * 100}%`,
            top: `${IMAGE_TEMPLATE14_CARD_INSET_Y * 100}%`,
            width: `${(1 - IMAGE_TEMPLATE14_CARD_INSET_X * 2) * 100}%`,
            height: `${(1 - IMAGE_TEMPLATE14_CARD_INSET_Y * 2) * 100}%`,
          }}
        >
          {(() => {
            const { question, options } = isCover
              ? { question: text, options: '' }
              : splitCopycatQuestionAndOptions(text);
            const hasOptions = Boolean(options);
            return (
          <div
            className={`absolute z-10 wrap-break-word ${
              hasOptions || alignLeft
                ? hasOptions
                  ? 'left-[11%] w-[78%] text-left'
                  : 'left-[11%] w-[78%] -translate-y-1/2 text-left'
                : bodyAlignClass
            }`}
            style={{
              top: `${(hasOptions
                ? IMAGE_TEMPLATE14_OPTION_TOP_RATIO
                : showTemplate2StyleCta
                  ? IMAGE_TEMPLATE14_CTA_TEXT_CENTER_RATIO
                  : isCover
                    ? COPYCAT_TEXT_ONLY_COVER_TOP
                    : 0.5) * 100}%`,
              color: card14Text,
              fontFamily: IMAGE_TEMPLATE14_FONT_STACK,
              maxHeight: showTemplate2StyleCta
                ? `${IMAGE_TEMPLATE14_CTA_TEXT_MAX_HEIGHT_RATIO * 100}%`
                : undefined,
              overflow: showTemplate2StyleCta ? 'hidden' : undefined,
            }}
          >
            <p
              className="m-0 whitespace-pre-wrap"
              style={{
                fontSize: `${(isCover
                  ? template14CoverSizeRatio(question)
                  : template14QuestionSizeRatio(question, showTemplate2StyleCta)) * 100}cqw`,
                fontWeight: 400,
                lineHeight: IMAGE_TEMPLATE14_LINE_HEIGHT,
              }}
            >
              {question}
            </p>
            {hasOptions ? (
              <p
                className="m-0 whitespace-pre-wrap"
                style={{
                  marginTop: `${IMAGE_TEMPLATE14_OPTION_GAP}em`,
                  fontSize: `${IMAGE_TEMPLATE14_OPTION_SIZE_RATIO * 100}cqw`,
                  fontWeight: 400,
                  lineHeight: IMAGE_TEMPLATE14_OPTION_LINE_HEIGHT,
                }}
              >
                {options}
              </p>
            ) : null}
          </div>
            );
          })()}
          {showTemplate2StyleCta ? null : (
            <CopycatAppMarkFooter
              isCover={isCover}
              color={card14Text}
              fontFamily={IMAGE_TEMPLATE14_FONT_STACK}
              fontSize={`${IMAGE_TEMPLATE14_MARK_SIZE_RATIO * 100}cqw`}
              top={`${IMAGE_TEMPLATE14_MARK_Y_RATIO * 100}%`}
            />
          )}
        </div>
        {showTemplate2StyleCta ? (
          <>
            <p
              className="absolute inset-x-[6%] z-20 text-center font-bold"
              style={{
                color: card14Text,
                fontFamily: TIKTOK_SANS_STACK,
                fontSize: `${IMAGE_TEMPLATE2_Q5_PROMO_LABEL_SIZE_RATIO * (4 / 3) * 100}cqw`,
                bottom: `${(IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO + IMAGE_TEMPLATE2_Q5_PROMO_LABEL_GAP_RATIO) * 100}%`,
              }}
            >
              {IMAGE_TEMPLATE2_Q5_PROMO_LABEL}
            </p>
            <img
              src={IMAGE_TEMPLATE2_Q5_PROMO_SRC}
              alt="Spill It on the App Store"
              className="absolute left-1/2 z-20 -translate-x-1/2"
              style={{
                width: `${IMAGE_TEMPLATE2_Q5_PROMO_WIDTH_RATIO * 100}%`,
                maxWidth: 'none',
                top: `${(1 - IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO) * 100}%`,
              }}
            />
          </>
        ) : null}
      </div>
    );
  }

  if (templateId === 13) {
    return (
      <div
        className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4"
        style={{ backgroundColor: IMAGE_TEMPLATE13_BG }}
      >
        <div
          className="absolute z-20 overflow-hidden rounded-full"
          style={{
            left: `${IMAGE_TEMPLATE13_PROGRESS_INSET * 100}%`,
            right: `${IMAGE_TEMPLATE13_PROGRESS_INSET * 100}%`,
            top: `${IMAGE_TEMPLATE13_PROGRESS_Y * 100}%`,
            height: `${IMAGE_TEMPLATE13_PROGRESS_H * 100}%`,
            backgroundColor: 'rgba(255,255,255,0.35)',
          }}
        >
          <div
            className="h-full bg-white"
            style={{ width: `${template13ProgressRatio(tabIndex, slideCount) * 100}%` }}
          />
        </div>
        {isCover ? (
          <p
            className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-pre-wrap wrap-break-word text-center text-white"
            style={{
              top: `${COPYCAT_TEXT_ONLY_COVER_TOP * 100}%`,
              width: `${IMAGE_TEMPLATE13_TEXT_WIDTH * 100}%`,
              fontFamily: IMAGE_TEMPLATE13_FONT_STACK,
              fontSize: `${IMAGE_TEMPLATE13_COVER_SIZE * 100}cqw`,
              fontWeight: IMAGE_TEMPLATE13_FONT_WEIGHT,
              letterSpacing: IMAGE_TEMPLATE13_LETTER_SPACING,
              lineHeight: 1.3,
            }}
          >
            {text}
          </p>
        ) : (
          (() => {
            const { question, options } = splitCopycatQuestionAndOptions(text);
            const t13AlignLeft = alignLeft && Boolean(options);
            return (
              <div
                className={`absolute z-10 -translate-y-1/2 whitespace-pre-wrap wrap-break-word text-white ${
                  t13AlignLeft ? 'text-left' : 'left-1/2 -translate-x-1/2 text-center'
                }`}
                style={{
                  top: `${COPYCAT_TEXT_ONLY_COVER_TOP * 100}%`,
                  left: t13AlignLeft ? `${IMAGE_TEMPLATE13_SIDE_PAD * 100}%` : undefined,
                  width: `${IMAGE_TEMPLATE13_TEXT_WIDTH * 100}%`,
                  fontFamily: IMAGE_TEMPLATE13_FONT_STACK,
                  letterSpacing: IMAGE_TEMPLATE13_LETTER_SPACING,
                  textAlign: t13AlignLeft ? 'left' : 'center',
                }}
              >
                <p
                  style={{
                    fontSize: `${IMAGE_TEMPLATE13_QUESTION_SIZE * 100}cqw`,
                    fontWeight: IMAGE_TEMPLATE13_FONT_WEIGHT,
                    lineHeight: 1.3,
                  }}
                >
                  {question}
                </p>
                {options ? (
                  <p
                    style={{
                      marginTop: `${IMAGE_TEMPLATE13_QUESTION_SIZE * 1.3 * IMAGE_TEMPLATE13_OPTION_GAP * 100}cqw`,
                      fontSize: `${IMAGE_TEMPLATE13_OPTION_SIZE * 100}cqw`,
                      fontWeight: IMAGE_TEMPLATE13_OPTION_WEIGHT,
                      lineHeight: 1.35,
                    }}
                  >
                    {options}
                  </p>
                ) : null}
              </div>
            );
          })()
        )}
        {showTemplate13Cta ? (
          <>
            <p
              className="absolute inset-x-0 z-10 text-center font-bold text-white"
              style={{
                fontFamily: TIKTOK_SANS_STACK,
                fontSize: `${IMAGE_TEMPLATE13_PROMO_LABEL_SIZE * 100}cqw`,
                lineHeight: 1,
                bottom: `calc(${IMAGE_TEMPLATE13_PROMO_VISIBLE * 100}% + ${IMAGE_TEMPLATE13_PROMO_LABEL_GAP * 100}cqw)`,
              }}
            >
              {IMAGE_TEMPLATE2_Q5_PROMO_LABEL}
            </p>
            <img
              src={IMAGE_TEMPLATE2_Q5_PROMO_SRC}
              alt="Spill It on the App Store"
              className="absolute left-1/2 z-10 -translate-x-1/2"
              style={{
                width: `${IMAGE_TEMPLATE2_Q5_PROMO_WIDTH_RATIO * 100}%`,
                maxWidth: 'none',
                top: `${(1 - IMAGE_TEMPLATE13_PROMO_VISIBLE) * 100}%`,
              }}
            />
          </>
        ) : showSpillItMark ? (
          <CopycatAppMarkFooter
            isCover={isCover}
            color="rgba(255,255,255,0.95)"
            fontFamily={TIKTOK_SANS_STACK}
            fontSize="3.2cqw"
            fontWeight={600}
            bottom="9%"
          />
        ) : null}
      </div>
    );
  }

  if (templateId === 2) {
    const { question, options } = splitCopycatQuestionAndOptions(text);
    return (
      <div
        className="@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 aspect-3/4"
        style={{ backgroundColor: pastelBg }}
      >
        <p
          className="absolute inset-x-[8%] top-[8%] z-10 text-center font-bold"
          style={{
            color: IMAGE_TEMPLATE2_TEXT_COLOR,
            fontFamily: TIKTOK_SANS_STACK,
            fontSize: '3cqw',
          }}
        >
          {IMAGE_TEMPLATE2_TOP_LABEL}
        </p>
        <div
          className={`absolute z-10 wrap-break-word ${
            alignLeft
              ? 'left-[12%] w-[76%] -translate-y-1/2 text-left'
              : 'left-1/2 w-[60%] -translate-x-1/2 -translate-y-1/2 text-center'
          }`}
          style={{
            top: `${(isCover
                ? COPYCAT_TEXT_ONLY_COVER_TOP
                : IMAGE_TEMPLATE2_QUESTION_CENTER_RATIO) * 100}%`,
            color: IMAGE_TEMPLATE2_TEXT_COLOR,
            fontFamily: TIKTOK_SANS_STACK,
            fontSize: isCover
              ? `${COPYCAT_TEXT_ONLY_COVER_SIZE_T2 * 100}cqw`
              : `${IMAGE_TEMPLATE2_QUESTION_SIZE_RATIO * 100}cqw`,
            lineHeight: 1.2,
          }}
        >
          <p className="whitespace-pre-wrap font-extrabold">{question}</p>
          {options ? (
            <p className="mt-[0.55em] whitespace-pre-wrap font-medium">{options}</p>
          ) : null}
        </div>
        {showTemplate2StyleCta ? (
          <>
            <p
              className="absolute inset-x-[6%] z-10 text-center font-bold"
              style={{
                color: IMAGE_TEMPLATE2_TEXT_COLOR,
                fontFamily: TIKTOK_SANS_STACK,
                fontSize: `${IMAGE_TEMPLATE2_Q5_PROMO_LABEL_SIZE_RATIO * (4 / 3) * 100}cqw`,
                bottom: `${(IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO + IMAGE_TEMPLATE2_Q5_PROMO_LABEL_GAP_RATIO) * 100}%`,
              }}
            >
              {IMAGE_TEMPLATE2_Q5_PROMO_LABEL}
            </p>
            <img
              src={IMAGE_TEMPLATE2_Q5_PROMO_SRC}
              alt="Spill It on the App Store"
              className="absolute left-1/2 z-10 -translate-x-1/2"
              style={{
                width: `${IMAGE_TEMPLATE2_Q5_PROMO_WIDTH_RATIO * 100}%`,
                maxWidth: 'none',
                top: `${(1 - IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO) * 100}%`,
              }}
            />
          </>
        ) : showSpillItMark ? (
          <CopycatAppMarkFooter
            isCover={isCover}
            color={IMAGE_TEMPLATE2_TEXT_COLOR}
            fontFamily={TIKTOK_SANS_STACK}
            fontSize="3cqw"
            fontWeight={700}
            bottom="9%"
            heartsLetterSpacing="0.02em"
          />
        ) : null}
      </div>
    );
  }

  const frameBg = templateId === 6 ? IMAGE_TEMPLATE6_FRAME_BG : '#FEFEFE';
  const textColor = templateId === 6 ? IMAGE_TEMPLATE6_TEXT_COLOR : '#2f2a31';
  const showKawaiiArt = Boolean(illustrationSrc) && !showTemplate2StyleCta;
  const kawaiiTextTop = showTemplate2StyleCta
    ? `${(alignLeft ? 0.36 : IMAGE_TEMPLATE2_Q5_TEXT_CENTER_RATIO) * 100}%`
    : '21%';
  const kawaiiTextTransform = showTemplate2StyleCta
    ? alignLeft
      ? 'translateY(-50%)'
      : 'translate(-50%, -50%)'
    : alignLeft
      ? undefined
      : 'translateX(-50%)';
  return (
    <div
      className={`@container relative w-full max-w-[20.5rem] mx-auto overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700 ${templateFrameAspect(templateId)}`}
      style={{ backgroundColor: frameBg }}
    >
      <p
        className={`absolute z-10 whitespace-pre-wrap font-bold wrap-break-word ${
          alignLeft
            ? 'left-[12%] w-[76%] text-left'
            : 'left-1/2 w-[78%] text-center'
        }`}
        style={{
          top: kawaiiTextTop,
          transform: kawaiiTextTransform,
          color: textColor,
          fontFamily: '"Comic Sans MS", "Marker Felt", "Chalkboard SE", "Trebuchet MS", sans-serif',
          fontSize: isCover ? '5cqw' : '4.6cqw',
          lineHeight: 1.25,
          maxHeight: showTemplate2StyleCta ? '40%' : '36%',
          overflow: 'hidden',
        }}
      >
        {text}
      </p>
      {showKawaiiArt && isCover ? (
        <p
          className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 text-center leading-none"
          style={{
            bottom: '43%',
            color: '#000000',
            fontSize: '4.4cqw',
            letterSpacing: '-0.12em',
          }}
          aria-hidden
        >
          ♥♥♥
        </p>
      ) : null}
      {showKawaiiArt ? (
        <img
          src={illustrationSrc}
          alt=""
          className="pointer-events-none absolute left-1/2 z-10 max-h-[28%] max-w-[48%] -translate-x-1/2 object-contain bottom-[13%]"
        />
      ) : null}
      {showTemplate2StyleCta ? (
        <>
          <p
            className="absolute inset-x-[6%] z-20 text-center font-bold"
            style={{
              color: textColor,
              fontFamily: '"Comic Sans MS", "Marker Felt", "Chalkboard SE", "Trebuchet MS", sans-serif',
              fontSize: `${IMAGE_TEMPLATE2_Q5_PROMO_LABEL_SIZE_RATIO * (4 / 3) * 100}cqw`,
              bottom: `${(IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO + IMAGE_TEMPLATE2_Q5_PROMO_LABEL_GAP_RATIO) * 100}%`,
            }}
          >
            {IMAGE_TEMPLATE2_Q5_PROMO_LABEL}
          </p>
          <img
            src={IMAGE_TEMPLATE2_Q5_PROMO_SRC}
            alt="Spill It on the App Store"
            className="absolute left-1/2 z-20 -translate-x-1/2"
            style={{
              width: `${IMAGE_TEMPLATE2_Q5_PROMO_WIDTH_RATIO * 100}%`,
              maxWidth: 'none',
              top: `${(1 - IMAGE_TEMPLATE2_Q5_PROMO_VISIBLE_RATIO) * 100}%`,
            }}
          />
        </>
      ) : null}
    </div>
  );
}

export function CopycatPanel({
  competitorId,
  competitorOptions = [],
  onCompetitorChange,
  templateId,
  useHookPosts = false,
}: CopycatPanelProps) {
  const posts: CopycatPost[] = useMemo(() => {
    if (useHookPosts) return getHookPosts();
    const raw =
      competitorId === 'flamingo-cards'
        ? getFlamingoCardsPosts(FLAMINGO_CARDS_FEED.posts)
        : competitorId === 'flamingo-convo'
          ? getFlamingoConvoPosts()
          : competitorId === '21-questions'
          ? getQuestions21Posts()
          : competitorId === 'its-all-about-loving-you'
            ? getItsAllAboutLovingYouPosts()
            : competitorId === 'try-deepen'
              ? getTryDeepenPosts()
              : competitorId === 'couple-cards'
                ? getCoupleCardsPosts()
                : competitorId === 'hh-talk'
                  ? getHhTalkPosts()
                  : competitorId === 'golden-thoughts-daily'
                    ? getGoldenThoughtsDailyPosts()
                    : competitorId === 'lvrsbae'
                      ? getLvrsbaePosts()
                      : competitorId === 'spill-cards-app'
                        ? getSpillCardsAppPosts()
                        : competitorId === 'we-deep-one'
                          ? getWeDeepOnePosts()
                          : competitorId === 'couple-deep-questions'
                            ? getCoupleDeepQuestionsPosts()
                            : competitorId === 'cray-cray-03'
                              ? getCrayCrayQuestions03Posts()
                              : competitorId === 'cray-cray-7'
                                ? getCrayCrayQuestions7Posts()
                                : competitorId === 'deep-questions-app'
                                  ? getDeepQuestionsAppPosts()
                                  : competitorId === 'flamingo-cards-tiktok'
                                    ? getFlamingoCardsTiktokPosts()
                                    : competitorId === 'questions-for-tonight'
                                      ? getQuestionsForTonightPosts()
                                      : competitorId === 'couple-syx'
                                        ? getCoupleSyxPosts()
                                        : competitorId === 'misunderstood-cou4'
                                          ? getMisunderstoodCou4Posts()
                                          : competitorId === 'sandra-writes-this'
                                            ? getSandraWritesThisPosts()
                                            : competitorId === 'wedeep2'
                                              ? getWeDeep2Posts()
                                              : competitorId === 'i-have-solutions-for-love'
                                                ? getIHaveSolutionsForLovePosts()
                                                : competitorId === 'hayleyca24'
                                                  ? getHayleyCa24Posts()
                                                  : [];
    if (competitorId === 'flamingo-cards') return filterCopycatPostsByMinViews(raw);
    return raw;
  }, [competitorId, useHookPosts]);
  const postIds = useMemo(() => posts.map((post) => post.id), [posts]);
  const postSourceKey = useHookPosts ? 'hook-posts' : competitorId;

  const [selectedTab, setSelectedTab] = useState(0);
  const [template14Color, setTemplate14Color] = useState(() => pickTemplate14Color());
  const [template31Color, setTemplate31Color] = useState(() => pickTemplate31Color());
  const [template14Style, setTemplate14Style] = useState<Template14StyleId>(
    IMAGE_TEMPLATE14_DEFAULT_STYLE
  );
  const [template18Style, setTemplate18Style] = useState<Template18StyleId>(
    IMAGE_TEMPLATE18_DEFAULT_STYLE
  );
  const [template18Scanlines, setTemplate18Scanlines] = useState(true);
  const [template18PastelBody, setTemplate18PastelBody] = useState<Template18PastelTone[]>(
    () => template18PastelBodyTones()
  );
  const [template19Color, setTemplate19Color] = useState<Template19ColorId>('red');
  const [template24Look, setTemplate24Look] = useState<Template24Look>(
    IMAGE_TEMPLATE24_DEFAULT_LOOK
  );
  const [template26BunnySeed, setTemplate26BunnySeed] = useState(
    IMAGE_TEMPLATE26_DEFAULT_BUNNY_SEED
  );
  const [template28Seed, setTemplate28Seed] = useState(IMAGE_TEMPLATE28_DEFAULT_SEED);
  const [template27AudiencePick, setTemplate27AudiencePick] =
    useState<Template27AudiencePick>('auto');
  const [template30Typeface, setTemplate30Typeface] = useState<Template30Typeface>(
    IMAGE_TEMPLATE30_DEFAULT_TYPEFACE
  );
  const [template30Cover, setTemplate30Cover] = useState<Template30Cover>(
    IMAGE_TEMPLATE30_DEFAULT_COVER
  );
  const template27RollRef = useRef<{ postId: string; n: number } | null>(null);
  const [template15FrameBg, setTemplate15FrameBg] = useState(() =>
    pickTemplate15FrameColor()
  );
  const [dogUrls, setDogUrls] = useState<string[]>([]);
  const [illustrations, setIllustrations] = useState<string[]>([]);
  const [template15CoverSrc, setTemplate15CoverSrc] = useState('');
  const [template15CoverError, setTemplate15CoverError] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [isGeneratingCaption, setIsGeneratingCaption] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const postBagRef = useRef<string[]>([]);
  const lastPostIdRef = useRef<string | null>(null);
  const pendingScrollRef = useRef<ScrollHold | null>(null);
  const postEpoch = `${templateId}:${postSourceKey}`;
  // Null until the first client draw so SSR and hydration both render the placeholder.
  const [selection, setSelection] = useState<{
    epoch: string;
    postId: string | null;
    bag: string[];
  } | null>(null);
  // Keeps a single crypto draw if React restarts this render after setSelection.
  const immediateDrawRef = useRef<{ epoch: string; postId: string; bag: string[] } | null>(null);
  // Styles are rolled when that template is selected, not on every new post.
  const template14RolledForRef = useRef<number | null>(null);
  const template18RolledForRef = useRef<number | null>(null);

  const rollTemplate14StyleForSelection = useCallback(() => {
    if (template14RolledForRef.current === templateId) return;
    template14RolledForRef.current = templateId;
    if (templateId !== 14) return;
    setTemplate14Style(pickRandomTemplate14Style());
  }, [templateId]);

  const rollTemplate18LookForSelection = useCallback(() => {
    if (template18RolledForRef.current === templateId) return;
    template18RolledForRef.current = templateId;
    if (templateId !== 18) return;
    const look = pickRandomTemplate18Look();
    setTemplate18Style(look.style);
    setTemplate18Scanlines(look.scanlines);
  }, [templateId]);

  let selectedPostId = selection && selection.epoch === postEpoch ? selection.postId : null;
  let selectedBag = selection && selection.epoch === postEpoch ? selection.bag : [];

  // Source/template switches used to commit one frame of "Picking a random post…"
  // before the effect drew the next id. That shorter tree clamps scrollTop, and
  // WebKit does not unclamp when the preview returns — so the pane jumps upward.
  // Draw during render instead, and feed that id into this pass so the placeholder
  // never paints. The initial mount stays in an effect (selection === null).
  if (selection && selection.epoch !== postEpoch) {
    if (postIds.length === 0) {
      selectedPostId = null;
      selectedBag = [];
      immediateDrawRef.current = null;
      setSelection({ epoch: postEpoch, postId: null, bag: [] });
    } else {
      let drawn = immediateDrawRef.current;
      if (!drawn || drawn.epoch !== postEpoch) {
        const next = drawFromBag([], postIds, null);
        drawn = { epoch: postEpoch, postId: next.next, bag: next.bag };
        immediateDrawRef.current = drawn;
      }
      selectedPostId = drawn.postId;
      selectedBag = drawn.bag;
      setSelection({ epoch: postEpoch, postId: drawn.postId, bag: drawn.bag });
    }
    setSelectedTab(0);
    setTemplate14Color((current) => pickTemplate14Color(current));
    setTemplate31Color((current) => pickTemplate31Color(current));
    setTemplate15FrameBg((current) => pickTemplate15FrameColor(current));
    rollTemplate14StyleForSelection();
    rollTemplate18LookForSelection();
    setTemplate18PastelBody(shuffleTemplate18PastelBody());
    setTemplate19Color(pickTemplate19ShuffleColor());
    setTemplate26BunnySeed(rollTemplate26BunnySeed());
    setTemplate28Seed(rollTemplate28Seed());
  }

  postBagRef.current = selectedBag;
  lastPostIdRef.current = selectedPostId;

  const selectedPost = useMemo(
    () => posts.find((post) => post.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  const questionSlides = useMemo(
    () =>
      selectedPost
        ? selectedPost.slideText.filter((slide) => !isCopycatPromoNoiseSlide(slide))
        : [],
    [selectedPost]
  );

  const slideBodies = useMemo(
    () => (selectedPost ? copycatPostSlideBodiesClean(selectedPost) : []),
    [selectedPost]
  );
  let template27Number = 4;
  if (selectedPostId) {
    const rolled = template27RollRef.current;
    const nextRoll =
      rolled && rolled.postId === selectedPostId
        ? rolled
        : { postId: selectedPostId, n: 1 + cryptoRandomInt(5) };
    template27RollRef.current = nextRoll;
    template27Number = nextRoll.n;
  }
  const template27Audience: Template27Audience =
    template27AudiencePick === 'auto'
      ? inferTemplate27Audience(slideBodies[0] ?? '')
      : template27AudiencePick;
  const template28Look = template28LookFromSeed(template28Seed);
  const displayBodies = useMemo(() => {
    if (templateId === 28) {
      const look = template28LookFromSeed(template28Seed);
      const questions = fillTemplate28Questions(slideBodies.slice(1), template28Seed);
      const cover =
        look.variant === 'old-new' ? look.topic : template28CoverPlainText(look);
      return [cover, ...questions];
    }
    if (templateId !== 27 || slideBodies.length === 0) return slideBodies;
    return [template27CoverTitle(template27Audience, template27Number), ...slideBodies.slice(1)];
  }, [templateId, slideBodies, template27Audience, template27Number, template28Seed]);
  const template18PastelSlides = useMemo(
    () =>
      template18PastelSlidesForCount(
        template18PastelBody,
        Math.max(1, slideBodies.length || IMAGE_TEMPLATE18_SLIDE_COUNT)
      ),
    [template18PastelBody, slideBodies.length]
  );

  // CTA is the last question slide itself — never a separate empty tab.
  useEffect(() => {
    if (templateId !== 24 || !selectedPostId) return;
    const questionCount = Math.max(0, slideBodies.length - 1);
    setTemplate24Look(rollTemplate24Look(questionCount));
  }, [templateId, selectedPostId, slideBodies]);

  // Templates 25, 29, and 30 keep every question, then add their own CTA slide.
  // Templates 26, 27, 28, 32, 33, and 34 follow template 2: the promo sits on the last question.
  const ctaIsOwnSlide =
    (templateId === 25 || templateId === 29 || templateId === 30) &&
    displayBodies.length > 0;
  const tabCount = displayBodies.length + (ctaIsOwnSlide ? 1 : 0);
  const ctaTabIndex =
    templateId === 28
      ? displayBodies.length > 1
        ? displayBodies.length - 1
        : -1
      : ctaIsOwnSlide
        ? slideBodies.length
        : slideBodies.length > 1
          ? slideBodies.length - 1
          : -1;
  const isCtaSlide = selectedTab === ctaTabIndex && ctaTabIndex > 0;

  const reshufflePost = useCallback(() => {
    if (postIds.length === 0) {
      postBagRef.current = [];
      lastPostIdRef.current = null;
      setSelection({ epoch: postEpoch, postId: null, bag: [] });
      return;
    }
    const drawn = drawFromBag(postBagRef.current, postIds, lastPostIdRef.current);
    postBagRef.current = drawn.bag;
    lastPostIdRef.current = drawn.next;
    immediateDrawRef.current = { epoch: postEpoch, postId: drawn.next, bag: drawn.bag };
    setSelection({ epoch: postEpoch, postId: drawn.next, bag: drawn.bag });
    setSelectedTab(0);
    setTemplate14Color((current) => pickTemplate14Color(current));
    setTemplate31Color((current) => pickTemplate31Color(current));
    setTemplate15FrameBg((current) => pickTemplate15FrameColor(current));
    setTemplate18PastelBody(shuffleTemplate18PastelBody());
    setTemplate19Color(pickTemplate19ShuffleColor());
    setTemplate26BunnySeed(rollTemplate26BunnySeed());
    setTemplate28Seed(rollTemplate28Seed());
  }, [postIds, postEpoch]);

  // First draw only. Later source/template changes are applied during render above
  // so the preview never unmounts between posts.
  useEffect(() => {
    if (selection && selection.epoch === postEpoch) return;
    if (postIds.length === 0) {
      postBagRef.current = [];
      lastPostIdRef.current = null;
      setSelection({ epoch: postEpoch, postId: null, bag: [] });
      return;
    }
    const drawn = drawFromBag([], postIds, null);
    postBagRef.current = drawn.bag;
    lastPostIdRef.current = drawn.next;
    immediateDrawRef.current = { epoch: postEpoch, postId: drawn.next, bag: drawn.bag };
    setSelection({ epoch: postEpoch, postId: drawn.next, bag: drawn.bag });
    setSelectedTab(0);
    setTemplate14Color((current) => pickTemplate14Color(current));
    setTemplate31Color((current) => pickTemplate31Color(current));
    setTemplate15FrameBg((current) => pickTemplate15FrameColor(current));
    rollTemplate14StyleForSelection();
    rollTemplate18LookForSelection();
    setTemplate18PastelBody(shuffleTemplate18PastelBody());
    setTemplate19Color(pickTemplate19ShuffleColor());
    setTemplate26BunnySeed(rollTemplate26BunnySeed());
    setTemplate28Seed(rollTemplate28Seed());
  }, [postEpoch, postIds, selection, rollTemplate14StyleForSelection, rollTemplate18LookForSelection]);

  // Re-apply the scroll offset from the last "New random post" tap before paint,
  // including when the new post has a different slide count.
  useLayoutEffect(() => {
    const hold = pendingScrollRef.current;
    if (!hold) return;
    restoreScrollHold(hold);
  }, [selectedPostId, slideBodies.length]);

  useEffect(() => {
    if (tabCount > 0 && selectedTab >= tabCount) setSelectedTab(0);
  }, [selectedTab, tabCount]);

  // New random post lands on the cover, which has no question id and always
  // uses the shared photo. Open the first question that has its own JPEG.
  useEffect(() => {
    if (templateId !== 17) return;
    const tab = template17TabForQuestions(questionSlides);
    if (tab > 0) setSelectedTab(tab);
  }, [selectedPostId, templateId, questionSlides]);

  useEffect(() => {
    if (templateId !== 1) return;
    let cancelled = false;
    fetch('/api/dog-images')
      .then((res) => res.json())
      .then((data: { urls?: string[] }) => {
        if (!cancelled) setDogUrls(Array.isArray(data.urls) ? data.urls : []);
        console.log('dog urls', data.urls);
      })
      .catch(() => {
        if (!cancelled) setDogUrls([]);
      });
    return () => {
      cancelled = true;
    };
  }, [templateId]);

  useEffect(() => {
    if (templateId !== 15) {
      setTemplate15CoverSrc('');
      setTemplate15CoverError(null);
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    setTemplate15CoverError(null);
    fetchPinterestCoverImage({
      query: IMAGE_TEMPLATE15_PINTEREST_QUERY,
      poolSize: PINTEREST_COVER_CANDIDATE_POOL,
      signal: controller.signal,
    })
      .then((result) => {
        if (cancelled) return;
        setTemplate15CoverSrc(result.imageUrl);
        setTemplate15CoverError(null);
      })
      .catch((e) => {
        if (cancelled) return;
        if (e instanceof DOMException && e.name === 'AbortError') return;
        setTemplate15CoverSrc('');
        setTemplate15CoverError(
          e instanceof Error ? e.message : 'Failed to fetch Pinterest cover'
        );
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [templateId]);

  // Crypto-random art for cover + non-CTA questions (last question shows promo instead).
  useEffect(() => {
    if (templateId !== 1 && templateId !== 6) {
      setIllustrations([]);
      return;
    }
    const artCount =
      slideBodies.length > 1 ? slideBodies.length - 1 : slideBodies.length;
    if (artCount <= 0) {
      setIllustrations([]);
      return;
    }
    if (templateId === 6) {
      setIllustrations(pickNUniqueRandom(IMAGE_TEMPLATE6_BEAR_SRCS, artCount));
      return;
    }
    if (dogUrls.length === 0) {
      setIllustrations([]);
      return;
    }
    setIllustrations(pickNUniqueRandom(dogUrls, artCount));
  }, [templateId, selectedPostId, slideBodies.length, dogUrls]);

  const captionPostIdRef = useRef(selectedPostId);
  captionPostIdRef.current = selectedPostId;

  const handleGenerateCaption = useCallback(async () => {
    if (displayBodies.length === 0) return;
    const postId = selectedPostId;
    setCaptionError(null);
    setIsGeneratingCaption(true);
    try {
      const res = await fetch('/api/openai/copycat-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cover: displayBodies[0] ?? '',
          questions: displayBodies.slice(1),
        }),
      });
      const data = (await res.json()) as { caption?: string; error?: string };
      if (postId !== captionPostIdRef.current) return;
      if (!res.ok || !data.caption?.trim()) {
        throw new Error(data.error || 'Failed to generate caption');
      }
      setCaption(data.caption.trim());
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      if (postId !== captionPostIdRef.current) return;
      setCaptionError(e instanceof Error ? e.message : 'Failed to generate caption');
    } finally {
      if (postId === captionPostIdRef.current) setIsGeneratingCaption(false);
    }
  }, [displayBodies, selectedPostId]);

  useEffect(() => {
    setCaption('');
    setCaptionError(null);
  }, [selectedPostId]);

  const photoFilesRef = useRef<File[] | null>(null);
  const [photoSaveReady, setPhotoSaveReady] = useState(false);

  useEffect(() => {
    photoFilesRef.current = null;
    setPhotoSaveReady(false);
  }, [selectedPostId, templateId]);

  const handleDownload = useCallback(async () => {
    if (isDownloading) return;
    // Keep an existing caption; otherwise fill the same Caption field.
    if (!caption.trim() && !isGeneratingCaption) {
      void handleGenerateCaption();
    }
    const pending = photoFilesRef.current;
    if (pending && canSharePhotoFiles(pending)) {
      try {
        await navigator.share({ files: pending });
        photoFilesRef.current = null;
        setPhotoSaveReady(false);
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
        if (e instanceof DOMException && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) {
          setPhotoSaveReady(true);
          return;
        }
        console.error('Copycat download failed:', e);
        alert(e instanceof Error ? e.message : 'Download failed');
      }
      return;
    }
    if (!selectedPost || displayBodies.length === 0) return;
    setIsDownloading(true);
    try {
      const slides = displayBodies.map((text, index) => {
        const isCta = ctaIsOwnSlide ? false : index === ctaTabIndex && ctaTabIndex > 0;
        const isCover = index === 0;
        return {
          text,
          isCta,
          isCover,
          backgroundSrc:
            templateId === 17 ? template17BackgroundSrcAt(questionSlides, index) : undefined,
          leftAlign: Boolean(
            templateId === 2 ||
              (index > 0 && questionSlides[index - 1]?.options?.length)
          ),
          illustrationSrc:
            templateId === 15
              ? index === 0
                ? template15CoverSrc || undefined
                : undefined
              : isCta || index >= illustrations.length
                ? undefined
                : illustrations[index],
        };
      });
      if (ctaIsOwnSlide) {
        slides.push({
          text: '',
          isCta: true,
          isCover: false,
          backgroundSrc: undefined,
          leftAlign: false,
          illustrationSrc: undefined,
        });
      }
      const rendered = await renderCopycatSlides({
        templateId,
        slides,
        template14Color,
        template14Style,
        template15FrameBg,
        template18Style,
        template18Scanlines,
        template18PastelSlides,
        template19Color,
        template24Look,
        template27Audience,
        template26BunnySeed,
        template28Seed,
        template30Look: { typeface: template30Typeface, cover: template30Cover },
        template31Color,
      });
      const files = copycatSlidesAsPhotoFiles(rendered);
      if (canSharePhotoFiles(files)) {
        try {
          await navigator.share({ files });
          photoFilesRef.current = null;
          setPhotoSaveReady(false);
        } catch (e) {
          if (e instanceof DOMException && e.name === 'AbortError') return;
          if (e instanceof DOMException && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) {
            photoFilesRef.current = files;
            setPhotoSaveReady(true);
            return;
          }
          throw e;
        }
        return;
      }
      const zipBlob = await zipRenderedCopycatSlides(templateId, rendered);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `copycat-template-${templateId}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 2500);
    } catch (e) {
      console.error('Copycat download failed:', e);
      alert(e instanceof Error ? e.message : 'Download failed');
    } finally {
      setIsDownloading(false);
    }
  }, [
    selectedPost,
    displayBodies,
    isDownloading,
    caption,
    isGeneratingCaption,
    handleGenerateCaption,
    ctaTabIndex,
    ctaIsOwnSlide,
    questionSlides,
    illustrations,
    template15CoverSrc,
    templateId,
    template14Color,
    template14Style,
    template15FrameBg,
    template18Style,
    template18Scanlines,
    template18PastelSlides,
    template19Color,
    template24Look,
    template27Audience,
    template26BunnySeed,
    template28Seed,
    template30Typeface,
    template30Cover,
    template31Color,
  ]);

  if (!selectedPost) {
    return (
      <div className="flex min-h-[10rem] items-center justify-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-900/40 px-4 py-8">
        <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center">
          {postIds.length === 0 ? 'No posts loaded.' : 'Picking a random post…'}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
          {useHookPosts ? 'Hook post' : 'Random post'} · {tabCount} slides
        </p>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {competitorOptions.length > 0 ? (
            <select
              aria-label="Competitor"
              value={competitorId}
              disabled={useHookPosts}
              onChange={(event) => onCompetitorChange?.(event.target.value)}
              className="max-w-[11rem] rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs font-medium text-zinc-800 outline-none focus:border-zinc-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:focus:border-zinc-500"
            >
              {competitorOptions.map((competitor) => (
                <option key={competitor.id} value={competitor.id}>
                  {competitor.label}
                </option>
              ))}
            </select>
          ) : null}
          <button
            type="button"
            onClick={(event) => {
              const hold = captureScrollHold(event.currentTarget);
              pendingScrollRef.current = hold;
              reshufflePost();
              // Layout effect restores before paint. These frames cover WebKit
              // clamping scrollTop when the next post is shorter, then leaving
              // it there after the following post is taller again.
              requestAnimationFrame(() => {
                if (pendingScrollRef.current !== hold) return;
                restoreScrollHold(hold);
                requestAnimationFrame(() => {
                  if (pendingScrollRef.current !== hold) return;
                  restoreScrollHold(hold);
                  pendingScrollRef.current = null;
                });
              });
            }}
            disabled={isDownloading}
            className="rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-500 disabled:opacity-50"
          >
            New random post
          </button>
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={
              isDownloading ||
              slideBodies.length === 0 ||
              (templateId === 15 && !template15CoverSrc)
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-500 disabled:opacity-50"
          >
            {isDownloading ? (
              <>
                <svg
                  className="h-3.5 w-3.5 shrink-0 animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Saving…
              </>
            ) : photoSaveReady ? (
              'Save to Photos'
            ) : (
              'Download'
            )}
          </button>
        </div>
      </div>
      <div className="flex gap-1 overflow-x-auto pb-1">
        {Array.from({ length: tabCount }, (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setSelectedTab(index)}
            className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs whitespace-nowrap transition-colors ${
              selectedTab === index
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
              {index === 0 ? 'Cover' : ctaIsOwnSlide && index === ctaTabIndex ? 'CTA' : `Q${index}`}
          </button>
        ))}
      </div>
      {templateId === 15 && template15CoverError ? (
        <p className="text-xs text-red-600 dark:text-red-400">{template15CoverError}</p>
      ) : null}
      {templateId === 14 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          data-template14-style={template14Style}
          data-template14-look={template14LookLabel(template14Style)}
        >
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Style
            <select
              value={template14Style}
              onChange={(e) => {
                const next = e.target.value;
                if (isTemplate14StyleId(next)) setTemplate14Style(next);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200"
              aria-label="Card background style"
            >
              {IMAGE_TEMPLATE14_STYLE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setTemplate14Style((current) => pickDifferentTemplate14Style(current));
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            aria-label="Randomize style"
          >
            <span aria-hidden="true">🎲</span>
            Randomize
          </button>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {template14LookLabel(template14Style)}
          </span>
        </div>
      ) : null}
      {templateId === 18 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          data-template18-style={template18Style}
          data-template18-scanlines={template18Scanlines ? 'on' : 'off'}
          data-template18-look={template18LookLabel(template18Style, template18Scanlines)}
        >
          <button
            type="button"
            onClick={() => {
              const next = pickDifferentTemplate18Look(template18Style, template18Scanlines);
              setTemplate18Style(next.style);
              setTemplate18Scanlines(next.scanlines);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            aria-label="Randomize style"
          >
            <span aria-hidden="true">🎲</span>
            Randomize
          </button>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {template18LookLabel(template18Style, template18Scanlines)}
          </span>
        </div>
      ) : null}
      {templateId === 19 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          data-template19-color={template19Color}
          data-template19-look={template19ColourLabel(template19Color)}
        >
          <button
            type="button"
            onClick={() => {
              setTemplate19Color((current) => pickDifferentTemplate19Color(current));
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            aria-label="Randomize colour"
          >
            <span aria-hidden="true">🎲</span>
            Randomize
          </button>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {template19ColourLabel(template19Color)}
          </span>
        </div>
      ) : null}
      {templateId === 24 ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTemplate24Look((current) => rerollTemplate24Look(current));
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            aria-label="Randomize background, colours, and rotations"
          >
            <span aria-hidden="true">🎲</span>
            Randomize
          </button>
        </div>
      ) : null}
      {templateId === 26 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          data-template26-bunny={template26BunnySeed}
          data-template26-look={template26BunnyLabel(template26BunnySeed)}
        >
          <button
            type="button"
            onClick={() => {
              setTemplate26BunnySeed((current) => rollTemplate26BunnySeed(current));
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            aria-label="Randomize bunny"
          >
            <span aria-hidden="true">🎲</span>
            Randomize
          </button>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {template26BunnyLabel(template26BunnySeed)}
          </span>
        </div>
      ) : null}
      {templateId === 28 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          data-template28-seed={template28Seed}
          data-template28-look={template28LookLabel(template28Look)}
        >
          <button
            type="button"
            onClick={() => {
              setTemplate28Seed((current) => rollTemplate28Seed(current));
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            aria-label="Randomize cover"
          >
            <span aria-hidden="true">🎲</span>
            Randomize
          </button>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {template28LookLabel(template28Look)}
          </span>
        </div>
      ) : null}
      {templateId === 30 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          data-template30-typeface={template30Typeface}
          data-template30-cover={template30Cover}
          data-template30-look={template30LookLabel({
            typeface: template30Typeface,
            cover: template30Cover,
          })}
        >
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Type
            <select
              value={template30Typeface}
              onChange={(e) => {
                const next = e.target.value;
                if (isTemplate30Typeface(next)) setTemplate30Typeface(next);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200"
              aria-label="Question typeface"
            >
              {IMAGE_TEMPLATE30_TYPEFACE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Cover
            <select
              value={template30Cover}
              onChange={(e) => {
                const next = e.target.value;
                if (isTemplate30Cover(next)) setTemplate30Cover(next);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200"
              aria-label="Cover style"
            >
              {IMAGE_TEMPLATE30_COVER_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {template30LookLabel({ typeface: template30Typeface, cover: template30Cover })}
          </span>
        </div>
      ) : null}
      {templateId === 27 ? (
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Ask
            <select
              value={template27AudiencePick}
              onChange={(e) => {
                const next = e.target.value;
                if (isTemplate27AudiencePick(next)) setTemplate27AudiencePick(next);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200"
              aria-label="Who the cover is asking"
            >
              <option value="auto">From the post</option>
              <option value="him">Him</option>
              <option value="her">Her</option>
              <option value="partner">Partner</option>
            </select>
          </label>
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {template27CoverLabel(template27Audience)}
          </span>
        </div>
      ) : null}
      <CopycatSlidePreview
        templateId={templateId}
        tabIndex={selectedTab}
        slideCount={tabCount}
        text={ctaIsOwnSlide && selectedTab === ctaTabIndex ? '' : displayBodies[selectedTab] ?? ''}
        template18Style={template18Style}
        template18Scanlines={template18Scanlines}
        template18PastelSlides={template18PastelSlides}
        template19Color={template19Color}
        template24Look={template24Look}
        template27Audience={template27Audience}
        template26BunnySeed={template26BunnySeed}
        template28Seed={template28Seed}
        template30Typeface={template30Typeface}
        template30Cover={template30Cover}
        template31Color={template31Color}
        backgroundSrc={
          templateId === 17 ? template17BackgroundSrcAt(questionSlides, selectedTab) : undefined
        }
        leftAlign={Boolean(
          templateId === 2 ||
            (selectedTab > 0 && questionSlides[selectedTab - 1]?.options?.length)
        )}
        template14Color={template14Color}
        template14Style={template14Style}
        template15FrameBg={template15FrameBg}
        illustrationSrc={
          templateId === 15
            ? selectedTab === 0
              ? template15CoverSrc || undefined
              : undefined
            : isCtaSlide || selectedTab >= illustrations.length
              ? undefined
              : illustrations[selectedTab]
        }
        isCtaSlide={isCtaSlide}
      />
      <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Caption</p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleGenerateCaption()}
              disabled={isGeneratingCaption || slideBodies.length === 0}
              className="rounded-md border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-800 hover:border-zinc-400 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-500"
            >
              {isGeneratingCaption ? 'Generating…' : caption ? 'Regenerate' : 'Generate'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!caption.trim()) return;
                void navigator.clipboard.writeText(caption).catch(() => {});
              }}
              disabled={!caption.trim()}
              className="rounded-md border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-800 hover:border-zinc-400 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-500"
            >
              Copy
            </button>
          </div>
        </div>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="lazy gen z caption shows up here…"
          rows={3}
          className="w-full resize-y rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-zinc-500"
        />
        {captionError ? (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{captionError}</p>
        ) : (
          <p className="mt-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
            Under 10 words, plus #couplesgoals #datenightideas #relationshipgoals
            #coupleschallenge.
          </p>
        )}
      </div>
    </div>
  );
}
