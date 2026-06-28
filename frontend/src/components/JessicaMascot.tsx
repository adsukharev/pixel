import { useEffect, useRef } from "react";
import { now } from "../game/easing";
import { drawChar } from "../game/render/characters";

// Crop window (in the cutscene's 270×480 canvas coordinates) tightly framing
// Jessica's sprite. Used as the mascot avatar in the onboarding quiz.
const CROP = { x: 195, y: 236, w: 44, h: 88 };

/**
 * Jessica rendered as a standalone pixel-art mascot (the quiz's equivalent of
 * the Duolingo owl). Reuses the cutscene's {@link drawChar} sprite with a gentle
 * idle bob, cropped to her bounding box and CSS-scaled up with crisp pixels.
 */
export function JessicaMascot({ size = "30cqw" }: { size?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, CROP.w, CROP.h);
      ctx.translate(-CROP.x, -CROP.y);
      // phase "start" → idle bob (no walk / mop / hop)
      drawChar(ctx, "jessica", {}, { phase: "start", lineIndex: 0, granted: false, activeWho: null, t: now(), hopT: -1, introT0: Infinity });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={CROP.w}
      height={CROP.h}
      style={{ width: size, height: "auto", imageRendering: "pixelated", display: "block", flex: "none" }}
    />
  );
}
