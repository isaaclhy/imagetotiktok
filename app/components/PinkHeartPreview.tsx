'use client';

import { useEffect, useRef } from 'react';
import { IMAGE_TEMPLATE2_Q5_PROMO_SRC } from '@/app/lib/image-template-2-cover';
import {
  IMAGE_TEMPLATE34_BG_SRC,
  IMAGE_TEMPLATE34_FALLBACK_BG,
  IMAGE_TEMPLATE34_FONT_STACK,
  IMAGE_TEMPLATE34_SLIDE_COUNT,
  loadTemplate34Fonts,
  paintTemplate34Slide,
} from '@/app/lib/image-template-34-pink-heart';

const EXPORT_W = 1080;
const EXPORT_H = 1440;

let promoImage: Promise<HTMLImageElement | null> | null = null;
let backgroundImage: Promise<HTMLImageElement | null> | null = null;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadPromoImage(): Promise<HTMLImageElement | null> {
  if (!promoImage) promoImage = loadImage(IMAGE_TEMPLATE2_Q5_PROMO_SRC);
  return promoImage;
}

function loadBackgroundImage(): Promise<HTMLImageElement | null> {
  if (!backgroundImage) backgroundImage = loadImage(IMAGE_TEMPLATE34_BG_SRC);
  return backgroundImage;
}

type PinkHeartPreviewProps = {
  text: string;
  tabIndex: number;
  slideCount?: number;
  isCover?: boolean;
  isCta?: boolean;
};

/**
 * Draws with the same `paintTemplate34Slide` call as the download, at the
 * export resolution, then scales it into the 3:4 frame.
 */
export function PinkHeartPreview({
  text,
  tabIndex,
  slideCount = IMAGE_TEMPLATE34_SLIDE_COUNT,
  isCover,
  isCta,
}: PinkHeartPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coverSlide = isCover ?? (tabIndex === 0 && !isCta);
  const cta = isCta ?? (tabIndex === slideCount - 1 && slideCount > 1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const draw = async () => {
      canvas.width = EXPORT_W;
      canvas.height = EXPORT_H;
      const ctx = canvas.getContext('2d');
      if (!ctx || cancelled) return;
      await loadTemplate34Fonts();
      if (cancelled) return;
      const [promo, background] = await Promise.all([
        cta ? loadPromoImage() : Promise.resolve(null),
        loadBackgroundImage(),
      ]);
      if (cancelled) return;
      paintTemplate34Slide(ctx, EXPORT_W, EXPORT_H, {
        text,
        tabIndex,
        slideCount,
        isCover: coverSlide,
        isCta: cta,
        promo,
        background,
        fontFamily: IMAGE_TEMPLATE34_FONT_STACK,
        labelFontFamily: IMAGE_TEMPLATE34_FONT_STACK,
      });
    };

    void draw();
    return () => {
      cancelled = true;
    };
  }, [text, tabIndex, slideCount, coverSlide, cta]);

  return (
    <div className="absolute inset-0" style={{ backgroundColor: IMAGE_TEMPLATE34_FALLBACK_BG }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="Pink heart glow question slide"
      />
    </div>
  );
}
