"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useByCountry } from "@/hooks/useInsights";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ["#4F46E5","#6366F1","#818CF8","#A5B4FC","#C7D2FE"];

export function SalaryByCountryChart() {
  const { data, isLoading } = useByCountry();
  if (isLoading) return <Skeleton className="h-80 w-full" />;
  const sorted = [...(data ?? [])].sort((a, b) => b.avg_salary - a.avg_salary).slice(0, 12);
  return (
    <Card>
      <CardHeader><CardTitle>Average Salary by Country</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={sorted} layout="vertical" margin={{ left: 16, right: 24 }}>
            <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="country" tick={{ fontSize: 11 }} width={110} />
            <Tooltip
              formatter={(v: number, _: string, p: any) => [
                formatCurrency(v),
                `${p.payload.employee_count} employees`,
              ]}
            />
            <Bar dataKey="avg_salary" radius={[0, 4, 4, 0]}>
              {sorted.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
