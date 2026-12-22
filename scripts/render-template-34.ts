// Dev-only renderer for image template 34. napi-canvas is not the DOM canvas.
// @ts-nocheck
import { mkdirSync, writeFileSync } from 'fs';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { copycatPostSlideBodies } from '../app/lib/copycat/flamingo-cards';
import { getHhTalkPosts } from '../app/lib/copycat/hhtalk';
import { getMisunderstoodCou4Posts } from '../app/lib/copycat/misunderstood-cou4';
import { IMAGE_TEMPLATE2_Q5_PROMO_SRC } from '../app/lib/image-template-2-cover';
import {
  IMAGE_TEMPLATE34_BG_SRC,
  paintTemplate34Slide,
} from '../app/lib/image-template-34-pink-heart';

const W = 1080;
const H = 1440;

GlobalFonts.registerFromPath(
  'public/fonts/source-serif-pro/SourceSerifPro-Bold.ttf',
  'Source Serif Pro'
);

function renderSlide(path, options) {
  const canvas = createCanvas(W, H);
  paintTemplate34Slide(canvas.getContext('2d'), W, H, {
    fontFamily: 'Source Serif Pro',
    labelFontFamily: 'Source Serif Pro',
    ...options,
  });
  writeFileSync(path, canvas.toBuffer('image/png'));
}

function pickPosts() {
  const hhtalk = getHhTalkPosts();
  const withOptions = getMisunderstoodCou4Posts().find((post) =>
    post.slideText.some((slide) => slide.options?.length)
  );
  const first = hhtalk[0];
  const second = withOptions ?? hhtalk[1];
  if (!first || !second) throw new Error('Need two Copycat posts to render samples');
  return [first, second];
}

async function main() {
  const outDir = process.env.TEMPLATE34_OUT || '/tmp/template-34';
  const artifactDir = process.env.TEMPLATE34_ARTIFACTS || '/opt/cursor/artifacts';
  mkdirSync(outDir, { recursive: true });
  mkdirSync(artifactDir, { recursive: true });
  mkdirSync('public/image-templates', { recursive: true });
  const promo = await loadImage(`public${IMAGE_TEMPLATE2_Q5_PROMO_SRC}`);
  const background = await loadImage(`public${IMAGE_TEMPLATE34_BG_SRC}`);

  const coverText = 'If we had a kid together... be honest';
  renderSlide('public/image-templates/template-34-cover.png', {
    text: coverText,
    tabIndex: 0,
    isCover: true,
    isCta: false,
    background,
  });

  const posts = pickPosts();
  posts.forEach((post, postIndex) => {
    const bodies = copycatPostSlideBodies(post);
    const prefix = `template-34-sample-${postIndex + 1}`;
    const last = bodies.length - 1;
    const slides = [
      { name: 'cover', index: 0, isCover: true, isCta: false },
      { name: 'question', index: 1, isCover: false, isCta: last === 1 },
      { name: 'cta', index: last, isCover: false, isCta: true },
    ];
    slides.forEach((slide) => {
      const path = `${artifactDir}/${prefix}-${slide.name}.png`;
      renderSlide(path, {
        text: bodies[slide.index] ?? '',
        tabIndex: slide.index,
        slideCount: bodies.length,
        isCover: slide.isCover,
        isCta: slide.isCta,
        promo: slide.isCta ? promo : null,
        background,
      });
      renderSlide(`${outDir}/${prefix}-${slide.name}.png`, {
        text: bodies[slide.index] ?? '',
        tabIndex: slide.index,
        slideCount: bodies.length,
        isCover: slide.isCover,
        isCta: slide.isCta,
        promo: slide.isCta ? promo : null,
        background,
      });
    });
    console.log(prefix, post.id, bodies[0]);
  });

  renderSlide(`${outDir}/ref-cover.png`, {
    text: coverText,
    tabIndex: 0,
    isCover: true,
    isCta: false,
    background,
  });
  renderSlide(`${outDir}/ref-question.png`, {
    text: 'What’s one habit of mine you’d hate to see our kid pick up?',
    tabIndex: 1,
    isCover: false,
    isCta: false,
    background,
  });
  console.log(artifactDir);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
