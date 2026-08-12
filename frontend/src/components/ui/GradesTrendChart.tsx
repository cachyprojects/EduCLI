"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import Card from "@/components/ui/Card";
import { parseGradeValue } from "@/lib/gradeUtils";

export default function GradesTrendChart({ grades }: { grades: any[] }) {
  if (!grades || grades.length < 2) return null;

  // Local parser if not exported
  const parseValue = (val: string) => {
    const match = val.match(/^([1-6])([+-])?$/);
    if (!match) return null;
    let base = parseInt(match[1], 10);
    if (match[2] === "+") base += 0.5;
    if (match[2] === "-") base -= 0.25;
    return base;
  };

  // Sort grades by date ascending
  const sorted = [...grades].sort((a, b) => new Date(a.grade.date).getTime() - new Date(b.grade.date).getTime());

  let totalWeight = 0;
  let totalWeightedSum = 0;
  
  const data: any[] = [];
  
  // Group by date to avoid multiple points on the same day if possible, or just plot sequentially
  sorted.forEach((g) => {
    const val = parseValue(g.grade.value);
    const weight = g.column?.weight || 1;
    
    if (val !== null) {
      totalWeight += weight;
      totalWeightedSum += val * weight;
      
      const currentAvg = totalWeight > 0 ? (totalWeightedSum / totalWeight).toFixed(2) : 0;
      
      // Simplify date to short format
      const dateObj = new Date(g.grade.date);
      const dateStr = `${dateObj.getDate().toString().padStart(2, '0')}.${(dateObj.getMonth() + 1).toString().padStart(2, '0')}`;
      
      data.push({
        date: dateStr,
        avg: parseFloat(currentAvg as string),
        fullDate: dateObj.toLocaleDateString("pl-PL")
      });
    }
  });

  if (data.length < 2) return null;

  return (
    <Card delay={0.1} style={{ padding: 20, height: 280, display: "flex", flexDirection: "column" }}>
      <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 16, color: "var(--text-primary)" }}>
        Trend Średniej (Oceny Ogółem)
      </h3>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--overlay-light)" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="var(--text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
              minTickGap={20}
            />
            <YAxis 
              domain={[1, 6]} 
              stroke="var(--text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
              tickCount={6}
            />
            <Tooltip
              contentStyle={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text-primary)" }}
              itemStyle={{ color: "var(--accent)", fontWeight: 700 }}
              labelStyle={{ color: "var(--text-muted)", marginBottom: 4, fontSize: "0.8rem" }}
              formatter={(val: any) => [val, "Średnia"]}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDate || ""}
            />
            <Line 
              type="monotone" 
              dataKey="avg" 
              stroke="var(--accent)" 
              strokeWidth={3} 
              dot={{ r: 3, fill: "var(--bg-base)", stroke: "var(--accent)", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "var(--accent)", stroke: "var(--bg-base)", strokeWidth: 2 }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
