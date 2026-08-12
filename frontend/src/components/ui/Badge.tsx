import React from "react";

type BadgeVariant = "blue" | "cyan" | "green" | "yellow" | "red" | "gray" | "purple";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export default function Badge({ variant = "gray", children, className = "" }: BadgeProps) {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  );
}

export function GradeBadge({ value }: { value: number }) {
  return (
    <span
      className={`grade-ring grade-${value}`}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {value}
    </span>
  );
}

export function AttendanceBadge({ status }: { status: string }) {
  const map: Record<string, { variant: BadgeVariant; label: string }> = {
    obecnosc:         { variant: "green",  label: "Obecność" },
    nieobecnosc:      { variant: "red",    label: "Nieobecność" },
    spoznienie:       { variant: "yellow", label: "Spóźnienie" },
    usprawiedliwienie:{ variant: "blue",   label: "Usprawiedliwienie" },
    zwolnienie:       { variant: "gray",   label: "Zwolnienie" },
  };
  const config = map[status] ?? { variant: "gray" as BadgeVariant, label: status };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
