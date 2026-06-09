'use client';

export function FxChart() {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const stroke = 18;
  const gap = 3; // gap between segments in px (arc length)
  const r = cx - stroke / 2 - 4;
  const circumference = 2 * Math.PI * r;
  const lostPct = 8;
  const lostArc = (lostPct / 100) * circumference - gap;
  const safeArc = circumference - lostArc - gap * 2;

  // Rose (lost) sits at top-right → offset so it starts near 12 o'clock on right side
  // SVG rotated -90deg so 0 = top. Green starts at 0, rose follows after green.
  const roseOffset = -(safeArc + gap);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100%",
      minHeight: 300,
      borderRadius: "1rem",
      border: "1px solid rgba(255,255,255,0.10)",
      background: "rgba(0,0,0,0.20)",
      padding: "1.5rem",
      boxSizing: "border-box",
      overflow: "hidden",
    }}>

      {/* Header */}
      <p style={{
        margin: "0 0 0.35rem 0",
        padding: 0,
        fontSize: "0.9375rem",
        fontWeight: 700,
        color: "rgba(255,255,255,0.90)",
        lineHeight: 1.35,
        border: "none",
        background: "none",
      }}>
        Where an international wire goes
      </p>
      <p style={{
        margin: "0 0 1.25rem 0",
        padding: 0,
        fontSize: "0.8125rem",
        color: "rgba(255,255,255,0.45)",
        lineHeight: 1.5,
        border: "none",
        background: "none",
      }}>
        Up to 8% lost to FX spreads, correspondent banks &amp; &quot;processing fees&quot;.
      </p>

      {/* Chart + legend wrapper */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
        border: "none",
        background: "none",
        outline: "none",
      }}>

        {/* SVG donut — wrapper must be position:relative with explicit border:none */}
        <div style={{
          position: "relative",
          width: size,
          height: size,
          flexShrink: 0,
          border: "none !important",
          outline: "none",
          boxShadow: "none",
          background: "none",
        }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{
              display: "block",
              transform: "rotate(-90deg)",
              border: "none",
              outline: "none",
              overflow: "visible",
            }}
          >
            {/* Dark background fill inside ring */}
            <circle
              cx={cx} cy={cy} r={r}
              fill="rgba(0,0,0,0.35)"
              stroke="none"
            />
            {/* Background track */}
            <circle
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth={stroke}
            />
            {/* Green — reaches producer */}
            <circle
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke="#10b981"
              strokeWidth={stroke}
              strokeDasharray={`${safeArc} ${circumference - safeArc}`}
              strokeDashoffset={0}
              strokeLinecap="butt"
            />
            {/* Rose — lost (8%), positioned after the green with a gap */}
            <circle
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke="#f43f5e"
              strokeWidth={stroke}
              strokeDasharray={`${lostArc} ${circumference - lostArc}`}
              strokeDashoffset={roseOffset}
              strokeLinecap="butt"
            />
          </svg>

          {/* Centre label — sits on top of SVG */}
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            border: "none",
            background: "none",
          }}>
            <span style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "#f43f5e",
              lineHeight: 1,
              fontFamily: "inherit",
            }}>
              8%
            </span>
            <span style={{
              fontSize: "0.6875rem",
              color: "rgba(255,255,255,0.50)",
              textAlign: "center",
              marginTop: 6,
              lineHeight: 1.3,
            }}>
              lost on every wire
            </span>
          </div>
        </div>

        {/* Legend */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "1.5rem",
          marginTop: "1.25rem",
          border: "none",
          background: "none",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
            <span style={{
              display: "inline-block",
              width: 10,
              height: 10,
              minWidth: 10,
              borderRadius: "50%",
              background: "#10b981",
              border: "none",
            }} />
            <span style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.60)" }}>
              Reaches producer
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
            <span style={{
              display: "inline-block",
              width: 10,
              height: 10,
              minWidth: 10,
              borderRadius: "50%",
              background: "#f43f5e",
              border: "none",
            }} />
            <span style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.60)" }}>
              Lost
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
