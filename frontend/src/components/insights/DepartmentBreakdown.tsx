"use client";
import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useByDepartment } from "@/hooks/useInsights";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function DepartmentBreakdown() {
  const { data, isLoading } = useByDepartment();
  if (isLoading) return <Skeleton className="h-80 w-full" />;
  return (
    <Card>
      <CardHeader><CardTitle>Department Overview</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={data ?? []} margin={{ bottom: 60 }}>
            <XAxis dataKey="department" tick={{ fontSize: 10 }} angle={-35} textAnchor="end" interval={0} />
            <YAxis yAxisId="salary" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
            <YAxis yAxisId="count" orientation="right" tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number, name: string) => name === "avg_salary" ? [formatCurrency(v), "Avg Salary"] : [v, "Headcount"]} />
            <Legend />
            <Bar yAxisId="salary" dataKey="avg_salary" fill="#6366F1" radius={[4, 4, 0, 0]} name="Avg Salary" />
            <Line yAxisId="count" type="monotone" dataKey="employee_count" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} name="Headcount" />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
