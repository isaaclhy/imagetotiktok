// Dev-only renderer for image template 33. napi-canvas is not the DOM canvas.
// @ts-nocheck
import { mkdirSync, writeFileSync } from 'fs';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { IMAGE_TEMPLATE2_Q5_PROMO_SRC } from '../app/lib/image-template-2-cover';
import { paintTemplate33Slide } from '../app/lib/image-template-33-pink-highlight';

const W = 1080;
const H = 1440;

GlobalFonts.registerFromPath(
  'public/fonts/delicious-handrawn/DeliciousHandrawn-Regular.ttf',
  'Delicious Handrawn'
);
GlobalFonts.registerFromPath('public/fonts/gochi-hand/GochiHand-Regular.ttf', 'Gochi Hand');
GlobalFonts.registerFromPath('public/fonts/patrick-hand/PatrickHand-400.ttf', 'Patrick Hand');
GlobalFonts.registerFromPath('public/fonts/tiktok-sans/TikTokSans-700.ttf', 'TikTok Sans');

function renderSlide(path, options) {
  const canvas = createCanvas(W, H);
  paintTemplate33Slide(canvas.getContext('2d'), W, H, {
    fontFamily: '"Delicious Handrawn", "Gochi Hand", "Patrick Hand", cursive',
    labelFontFamily: '"Delicious Handrawn", cursive',
    slideCount: 7,
    ...options,
  });
  writeFileSync(path, canvas.toBuffer('image/png'));
}

async function main() {
  const outDir = process.env.TEMPLATE33_OUT || '/tmp/template-33';
  mkdirSync(outDir, { recursive: true });
  mkdirSync('public/image-templates', { recursive: true });
  const promo = await loadImage(`public${IMAGE_TEMPLATE2_Q5_PROMO_SRC}`);
  const coverText = 'To my person...';
  const questions = [
    "What's a small thing I do that makes you feel loved?",
    'When did you first realize you were falling for me?',
    "If we could sit on the couch with no phones and say every honest thing we've been holding back, what would you tell me first?",
  ];

  renderSlide(`${outDir}/cover.png`, { text: coverText, tabIndex: 0, isCover: true, isCta: false });
  renderSlide('public/image-templates/template-33-cover.png', {
    text: coverText,
    tabIndex: 0,
    isCover: true,
    isCta: false,
  });
  questions.forEach((text, index) => {
    renderSlide(`${outDir}/q${index + 1}.png`, {
      text,
      tabIndex: index + 1,
      isCover: false,
      isCta: false,
    });
  });
  renderSlide(`${outDir}/cta.png`, {
    text: questions[2],
    tabIndex: 5,
    slideCount: 6,
    isCover: false,
    isCta: true,
    promo,
  });

  renderSlide(`${outDir}/ref-cover.png`, {
    text: 'To my\n**Man...**',
    tabIndex: 0,
    isCover: true,
    isCta: false,
  });
  renderSlide(`${outDir}/ref-2.png`, {
    text: "I know you're **exhausted** and **stressed**, and some days you feel like **giving up..**",
    tabIndex: 1,
    isCover: false,
    isCta: false,
  });
  renderSlide(`${outDir}/ref-3.png`, {
    text: 'You gave **today** your **best.** I believe in you tomorrow, too. I\'m proud of your **courage** and the **effort** you keep making..',
    tabIndex: 2,
    isCover: false,
    isCta: false,
  });
  renderSlide(`${outDir}/ref-4.png`, {
    text: "Look **how far** you've come. **You can do this.** Whenever you need me, I'm here. **I love**\n**you..**",
    tabIndex: 3,
    isCover: false,
    isCta: false,
  });
  console.log(outDir);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
