"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useByJobTitle } from "@/hooks/useInsights";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Props { country: string; }

export function SalaryByJobTitleChart({ country }: Props) {
  const { data, isLoading } = useByJobTitle(country);
  if (isLoading) return <Skeleton className="h-80 w-full" />;
  const sorted = [...(data ?? [])].sort((a, b) => b.avg_salary - a.avg_salary).slice(0, 10);
  return (
    <Card>
      <CardHeader><CardTitle>Salary by Job Title — {country}</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={sorted} margin={{ bottom: 60 }}>
            <XAxis dataKey="job_title" tick={{ fontSize: 10 }} angle={-35} textAnchor="end" interval={0} />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number) => [formatCurrency(v), "Avg Salary"]} />
            <Bar dataKey="avg_salary" fill="#4F46E5" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
