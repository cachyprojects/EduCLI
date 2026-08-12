import React from "react";

interface IconPlaceholderProps {
  size?: number;
  label?: string;
  className?: string;
}

export default function IconPlaceholder({ size = 40, label = "ICO", className = "" }: IconPlaceholderProps) {
  return (
    <div
      className={`icon-placeholder ${className}`}
      style={{ width: size, height: size, minWidth: size, minHeight: size }}
      title={`Placeholder for icon: ${label}`}
    >
      {label.slice(0, 3)}
    </div>
  );
}

// App icon placeholder (larger, for PWA install screen)
export function AppIconPlaceholder({ size = 96 }: { size?: number }) {
  return (
    <div
      className="icon-placeholder"
      style={{
        width: size,
        height: size,
        borderRadius: "20%",
        fontSize: "0.7rem",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <span style={{ fontSize: "1.8rem" }}>📚</span>
      <span style={{ fontSize: "0.55rem" }}>ICON</span>
    </div>
  );
}
