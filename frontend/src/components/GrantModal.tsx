import { useEffect, useRef, useState } from "react";
import { useController, useGameState } from "../game/useGame";

const TARGET = 1000;
const COUNT_MS = 1800; // duration of the $0 → $1,000 count-up
const HOLD_MS = 3000; // let the funded account sit on screen before the quiz

// easeOutCubic — fast start, gentle settle onto the target
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Cutscene shown once the player accepts the bet: a fake investment account is
 * funded, its balance counting up from $0 to $1,000. When the count finishes it
 * automatically hands off into the onboarding quiz — there is no button.
 */
export function GrantModal() {
  const controller = useController();
  const { granted, quiz } = useGameState();

  const [amount, setAmount] = useState(0);
  const [done, setDone] = useState(false);
  const startedRef = useRef(false);

  // count-up animation, kicked off once when the modal first appears
  useEffect(() => {
    if (!granted || quiz || startedRef.current) return;
    startedRef.current = true;

    let raf = 0;
    let t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min((t - t0) / COUNT_MS, 1);
      setAmount(TARGET * ease(p));
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setAmount(TARGET);
        setDone(true);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [granted, quiz]);

  // once funded, hold a beat then hand off into the quiz
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => controller.startQuiz(), HOLD_MS);
    return () => clearTimeout(id);
  }, [done, controller]);

  if (!granted || quiz) return null;

  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(5,6,10,.64)" }}>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "76%",
          background: "#2b2218",
          border: "1cqw solid #120d08",
          boxShadow: "inset 0 0 0 0.6cqw #4d3d2c, 0 1cqw 0 rgba(0,0,0,.55)",
          boxSizing: "border-box",
          padding: "7cqw 5cqw 6cqw",
          textAlign: "center",
          animation: "cardin .35s ease-out",
        }}
      >
        <div style={{ fontFamily: "'Press Start 2P'", fontSize: "2.6cqw", color: "#e0a23b", letterSpacing: "0.12cqw" }}>INVESTMENT ACCOUNT</div>
        <div
          style={{
            fontFamily: "'Press Start 2P'",
            fontSize: "6.4cqw",
            color: "#5fd07a",
            margin: "4.5cqw 0 1.5cqw",
            textShadow: "0 0.6cqw 0 rgba(0,0,0,.5)",
            transform: done ? "scale(1.06)" : "scale(1)",
            transition: "transform .25s ease-out",
          }}
        >
          {money(amount)}
        </div>
        <div style={{ fontSize: "3.9cqw", color: "#cdbfa8", lineHeight: 1.4 }}>
          {done ? "account funded · let's begin" : "funding your account…"}
        </div>
      </div>
    </div>
  );
}
