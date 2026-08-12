export default function Loading() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Hero skeleton ── */}
      <div className="glass" style={{ padding: "24px 28px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
            <div className="skeleton" style={{ height: 12, width: "18%", borderRadius: 4 }} />
            <div className="skeleton" style={{ height: 28, width: "48%", borderRadius: 6 }} />
            <div className="skeleton" style={{ height: 20, width: 100, borderRadius: 99 }} />
            <div className="skeleton" style={{ height: 11, width: "25%", borderRadius: 4 }} />
          </div>
          <div className="skeleton" style={{ width: 110, height: 38, borderRadius: "var(--radius-md)", flexShrink: 0 }} />
        </div>
      </div>

      {/* ── Today Card skeleton ── */}
      <div className="glass" style={{ padding: 24 }}>
        <div className="skeleton" style={{ height: 18, width: 80, borderRadius: 5, marginBottom: 18 }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8, padding: 16, borderRadius: "var(--radius-md)", border: "1px solid var(--overlay-light)" }}>
              <div className="skeleton" style={{ height: 12, width: "50%", borderRadius: 4 }} />
              <div className="skeleton" style={{ height: 26, width: "30%", borderRadius: 5 }} />
              <div className="skeleton" style={{ height: 10, width: "45%", borderRadius: 4 }} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Stats row skeleton ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", flexShrink: 0 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              <div className="skeleton" style={{ height: 22, width: "60%", borderRadius: 4 }} />
              <div className="skeleton" style={{ height: 10, width: "80%", borderRadius: 3 }} />
            </div>
          </div>
        ))}
      </div>

      {/* ── Grades + Radar skeleton ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "start" }}>
        {/* Grade list */}
        <div className="glass" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="skeleton" style={{ width: 36, height: 36, borderRadius: "var(--radius-md)" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div className="skeleton" style={{ height: 14, width: 140, borderRadius: 4 }} />
                <div className="skeleton" style={{ height: 10, width: 100, borderRadius: 3 }} />
              </div>
            </div>
            <div className="skeleton" style={{ height: 32, width: 90, borderRadius: "var(--radius-sm)" }} />
          </div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <div className="skeleton" style={{ width: 28, height: 28, borderRadius: "var(--radius-xs)", flexShrink: 0 }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="skeleton" style={{ height: 12, width: `${30 + (i * 8) % 30}%`, borderRadius: 3 }} />
                <div className="skeleton" style={{ height: 5, width: "100%", borderRadius: 99 }} />
              </div>
              <div className="skeleton" style={{ width: 36, height: 18, borderRadius: 4, flexShrink: 0 }} />
            </div>
          ))}
        </div>

        {/* Radar chart placeholder */}
        <div className="glass" style={{ width: 260, padding: 20, display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, alignSelf: "flex-start" }}>
            <div className="skeleton" style={{ width: 32, height: 32, borderRadius: "var(--radius-xs)" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <div className="skeleton" style={{ height: 12, width: 80, borderRadius: 3 }} />
              <div className="skeleton" style={{ height: 9, width: 110, borderRadius: 3 }} />
            </div>
          </div>
          {/* Hexagonal radar placeholder */}
          <div className="skeleton" style={{ width: 200, height: 200, borderRadius: "50%" }} />
        </div>
      </div>
    </div>
  );
}
