"use client";
import { BarChart2, Building2, Globe, Users, DollarSign, TrendingUp, UserCheck, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Topbar } from "@/components/layout/Topbar";
import { KpiCard } from "@/components/shared/KpiCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { TopEarnersTable } from "@/components/insights/TopEarnersTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useOverviewStats, useByCountry, useHeadcountByStatus, useDashboardExtras } from "@/hooks/useInsights";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

const PIE_COLORS = ["#4F46E5", "#F59E0B", "#10B981", "#EF4444"];

export default function DashboardPage() {
  const { data: overview, isLoading: ovLoading } = useOverviewStats();
  const { data: byCountry, isLoading: ctLoading } = useByCountry();
  const { data: byStatus } = useHeadcountByStatus();
  const { data: extras } = useDashboardExtras();

  const topCountries = [...(byCountry ?? [])].sort((a, b) => b.employee_count - a.employee_count).slice(0, 10);
  const activePercent = overview ? Math.round((overview.active_employees / overview.total_employees) * 100) : 0;

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar title="Dashboard" subtitle="Organisation overview" />
      <div className="flex-1 p-6 space-y-6">
        <PageHeader title="Overview" subtitle="Key metrics across all 10,000 employees" />

        {ovLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard title="Total Employees" value={formatNumber(overview?.total_employees ?? 0)} subtitle={`${formatNumber(overview?.active_employees ?? 0)} active`} icon={Users} />
              <KpiCard title="Average Salary" value={formatCurrency(overview?.avg_salary ?? 0)} icon={DollarSign} iconClassName="bg-emerald-50" />
              <KpiCard title="Monthly Payroll" value={formatCurrency((overview?.total_payroll ?? 0) / 12)} icon={TrendingUp} iconClassName="bg-amber-50" />
              <KpiCard title="Countries" value={overview?.countries_count ?? 0} subtitle={`${overview?.departments_count ?? 0} departments`} icon={Globe} iconClassName="bg-purple-50" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard title="Highest Paid Role" value={extras?.highest_paid_job_title ?? "—"} icon={BarChart2} iconClassName="bg-indigo-50" />
              <KpiCard title="Largest Department" value={extras?.largest_department ?? "—"} icon={Building2} iconClassName="bg-sky-50" />
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm font-medium text-slate-500">Active Rate</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">{activePercent}%</p>
                  <Progress value={activePercent} className="mt-3" />
                </CardContent>
              </Card>
              <KpiCard
                title="Newest Hire"
                value={extras?.newest_hire_name ?? "—"}
                subtitle={extras?.newest_hire_date ? formatDate(extras.newest_hire_date) : ""}
                icon={Calendar}
                iconClassName="bg-rose-50"
              />
            </div>
          </>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3">
            <CardHeader><CardTitle>Top Countries by Headcount</CardTitle></CardHeader>
            <CardContent>
              {ctLoading ? <Skeleton className="h-64 w-full" /> : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={topCountries} layout="vertical" margin={{ left: 8 }}>
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="country" tick={{ fontSize: 11 }} width={110} />
                    <Tooltip />
                    <Bar dataKey="employee_count" fill="#4F46E5" radius={[0, 4, 4, 0]} name="Employees" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>By Employment Type</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={byStatus ?? []} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {(byStatus ?? []).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <TopEarnersTable limit={5} />
      </div>
    </div>
  );
}
