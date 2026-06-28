import { useController, useGameState } from "../game/useGame";

const BULLETS = [
  "Trade stocks, ETFs and crypto",
  "Survive crashes, beat the market",
  "Get your investor profile",
];

/** The Trade Republic-styled onboarding screen shown before the game starts. */
export function StartScreen() {
  const controller = useController();
  const { phase } = useGameState();
  const startMode = phase === "start";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        fontFamily: "'TR Sans Display', sans-serif",
        opacity: startMode ? 1 : 0,
        pointerEvents: startMode ? "auto" : "none",
        transition: "opacity .3s ease",
      }}
    >
      {/* status bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "11cqw",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 6.5cqw",
          color: "#000",
          fontWeight: 680,
          fontSize: "3.6cqw",
        }}
      >
        <span>9:41</span>
        <span style={{ display: "flex", alignItems: "center", gap: "1.6cqw" }}>
          5G
          <span style={{ display: "inline-flex", alignItems: "center" }}>
            <span
              style={{
                width: "6cqw",
                height: "3cqw",
                border: "0.5cqw solid #000",
                borderRadius: "0.8cqw",
                display: "inline-block",
                position: "relative",
              }}
            >
              <span style={{ position: "absolute", inset: "0.5cqw", background: "#000", borderRadius: "0.2cqw" }} />
            </span>
            <span style={{ width: "0.6cqw", height: "1.3cqw", background: "#000", borderRadius: "0 0.4cqw 0.4cqw 0", marginLeft: "0.3cqw" }} />
          </span>
        </span>
      </div>

      {/* content */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "90cqw",
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "1.5cqw 5.5cqw 4.5cqw",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "1.2cqw", color: "#9747FF", fontWeight: 680, fontSize: "2.9cqw", letterSpacing: "0.16em" }}>
            ▸ NEW GAME
          </div>
          <div style={{ color: "#000", fontWeight: 680, fontSize: "7.4cqw", lineHeight: 1.06, letterSpacing: "-0.02em", marginTop: "2.4cqw" }}>
            From janitor to CEO
          </div>
          <div style={{ color: "#8C939C", fontWeight: 500, fontSize: "3.6cqw", lineHeight: 1.42, marginTop: "2.6cqw" }}>
            Learn how to invest by playing. Climb from the mailroom to the corner office — one trade at a time.
          </div>
          <div style={{ marginTop: "3.4cqw" }}>
            {BULLETS.map((label, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "3cqw",
                  padding: "2.4cqw 0",
                  borderBottom: i < BULLETS.length - 1 ? "0.25cqw solid #F4F3F3" : undefined,
                }}
              >
                <span
                  style={{
                    flex: "none",
                    width: "5.8cqw",
                    height: "5.8cqw",
                    borderRadius: "1.6cqw",
                    background: "#02CA50",
                    color: "#fff",
                    fontWeight: 680,
                    fontSize: "3cqw",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ flex: 1, color: "#1a1a1a", fontWeight: 580, fontSize: "3.7cqw" }}>{label}</span>
                <span style={{ color: "#BCC2CA", fontSize: "3.6cqw" }}>›</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              controller.startGame();
            }}
            style={{
              height: "13.5cqw",
              borderRadius: "7cqw",
              background: "#000",
              color: "#fff",
              fontWeight: 680,
              fontSize: "4.2cqw",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            Start game
          </div>
          <div style={{ textAlign: "center", color: "#BCC2CA", fontWeight: 500, fontSize: "3cqw", marginTop: "3cqw" }}>
            Takes about 5&nbsp;minutes · No real money
          </div>
        </div>
      </div>
    </div>
  );
}
