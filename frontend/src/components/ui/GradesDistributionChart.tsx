"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import Card from "@/components/ui/Card";
import { parseGradeValue } from "@/lib/gradeUtils";

const COLORS: Record<string, string> = {
  "6": "#10b981", // success emerald
  "5": "#34d399", // light green
  "4": "#818cf8", // indigo
  "3": "#fbbf24", // amber
  "2": "#f97316", // orange
  "1": "#ef4444", // red
};

export default function GradesDistributionChart({ grades }: { grades: any[] }) {
  const counts = { "6": 0, "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 };

  grades.forEach((g) => {
    const val = g.grade.value;
    const match = val.match(/^([1-6])/); // just get the base number
    if (match) {
      const num = match[1] as keyof typeof counts;
      if (counts[num] !== undefined) counts[num]++;
    }
  });

  const data = Object.keys(counts)
    .filter((k) => counts[k as keyof typeof counts] > 0)
    .map((k) => ({
      name: `Ocena ${k}`,
      value: counts[k as keyof typeof counts],
      fill: COLORS[k],
    }))
    .reverse(); // od 6 do 1

  if (data.length === 0) return null;

  return (
    <Card delay={0.05} style={{ padding: 20, height: 280, display: "flex", flexDirection: "column" }}>
      <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 8, color: "var(--text-primary)" }}>
        Rozkład Ocen
      </h3>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius="60%"
              outerRadius="80%"
              paddingAngle={5}
              dataKey="value"
              stroke="none"
              animationBegin={100}
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)" }}
              itemStyle={{ color: "var(--text-primary)", fontWeight: 600 }}
              formatter={(val: any) => [val, "Ilość"]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
