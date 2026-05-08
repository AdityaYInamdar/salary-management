"use client";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Topbar } from "@/components/layout/Topbar";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
import { SalaryByCountryChart } from "@/components/insights/SalaryByCountryChart";
import { SalaryByJobTitleChart } from "@/components/insights/SalaryByJobTitleChart";
import { DepartmentBreakdown } from "@/components/insights/DepartmentBreakdown";
import { TopEarnersTable } from "@/components/insights/TopEarnersTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useOverviewStats, useByCountry } from "@/hooks/useInsights";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { DollarSign, TrendingDown, TrendingUp, BarChart2 } from "lucide-react";

const COUNTRIES = [
  "United States","United Kingdom","India","Germany","Canada","Australia",
  "France","Netherlands","Singapore","Brazil","Japan","Spain","Sweden","Poland","Mexico",
];

const SALARY_BUCKETS = [
  { label: "< $30k", min: 0, max: 30000 },
  { label: "$30–50k", min: 30000, max: 50000 },
  { label: "$50–70k", min: 50000, max: 70000 },
  { label: "$70–100k", min: 70000, max: 100000 },
  { label: "$100–150k", min: 100000, max: 150000 },
  { label: "$150–200k", min: 150000, max: 200000 },
  { label: "> $200k", min: 200000, max: Infinity },
];

export default function InsightsPage() {
  const [selectedCountry, setSelectedCountry] = useState("United States");
  const { data: overview, isLoading } = useOverviewStats();
  const { data: byCountry } = useByCountry();

  const distribution = byCountry
    ? SALARY_BUCKETS.map((b) => ({
        label: b.label,
        count: byCountry.filter((c) => c.avg_salary >= b.min && c.avg_salary < b.max).length,
      }))
    : [];

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar title="Insights" subtitle="Salary analytics and trends" />
      <div className="flex-1 p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <PageHeader title="Salary Insights" subtitle="Organisation-wide compensation analytics" />
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Job title analysis for:</span>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard title="Min Salary" value={formatCurrency(overview?.min_salary ?? 0)} icon={TrendingDown} iconClassName="bg-red-50" />
            <KpiCard title="Max Salary" value={formatCurrency(overview?.max_salary ?? 0)} icon={TrendingUp} iconClassName="bg-emerald-50" />
            <KpiCard title="Average Salary" value={formatCurrency(overview?.avg_salary ?? 0)} icon={DollarSign} />
            <KpiCard title="Total Payroll" value={formatCurrency(overview?.total_payroll ?? 0)} icon={BarChart2} iconClassName="bg-amber-50" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SalaryByCountryChart />
          <SalaryByJobTitleChart country={selectedCountry} />
        </div>

        <DepartmentBreakdown />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopEarnersTable limit={10} />
          <Card>
            <CardHeader><CardTitle>Salary Distribution by Country Avg</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={distribution}>
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} name="Countries" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
