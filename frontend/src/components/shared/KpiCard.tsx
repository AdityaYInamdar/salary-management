import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconClassName?: string;
  trend?: { value: number; direction: "up" | "down" | "neutral" };
  className?: string;
}

export function KpiCard({ title, value, subtitle, icon: Icon, iconClassName, trend, className }: KpiCardProps) {
  return (
    <Card className={cn("transition-shadow hover:shadow-md", className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 truncate">{value}</p>
            {subtitle && <p className="mt-1 text-sm text-slate-500 truncate">{subtitle}</p>}
            {trend && (
              <div className={cn("mt-2 flex items-center gap-1 text-xs font-medium",
                trend.direction === "up" ? "text-emerald-600" : trend.direction === "down" ? "text-red-600" : "text-slate-500"
              )}>
                {trend.direction === "up" ? <TrendingUp className="h-3 w-3" /> : trend.direction === "down" ? <TrendingDown className="h-3 w-3" /> : null}
                {trend.value}%
              </div>
            )}
          </div>
          <div className={cn("rounded-lg p-2.5 bg-brand-50", iconClassName)}>
            <Icon className="h-5 w-5 text-brand-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
