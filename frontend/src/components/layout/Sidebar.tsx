"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BarChart2, LayoutDashboard, LogOut, Menu, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout, getUsername } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/employees", label: "Employees", icon: Users },
  { href: "/insights", label: "Insights", icon: BarChart2 },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onMenuClick: () => void;
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const [username, setUsername] = useState("");
  useEffect(() => { setUsername(getUsername()); }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-lg">
            <BarChart2 className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">SalaryIQ</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden text-white/60 hover:text-white transition-colors p-1 rounded"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                active
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-brand-200 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className={cn("h-4 w-4 flex-shrink-0", active ? "text-white" : "text-brand-300")} />
              {label}
              {active && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-white/10 space-y-2">
        <div className="flex items-center gap-2.5 px-3 py-2">
          <div className="h-7 w-7 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-white">{username[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{username}</p>
            <p className="text-xs text-brand-300">HR Manager</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          className="w-full justify-start gap-2 text-brand-300 hover:text-white hover:bg-white/10 h-9"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </Button>
      </div>
    </div>
  );
}

export function Sidebar({ open, onClose, onMenuClick }: SidebarProps) {
  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden fixed top-3.5 left-4 z-50 h-9 w-9 rounded-lg bg-brand-900 flex items-center justify-center shadow-lg text-white"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-60 flex-col bg-brand-900">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <aside
        className={cn(
          "flex lg:hidden fixed inset-y-0 left-0 z-40 w-72 flex-col bg-brand-900 shadow-2xl",
          "transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent onClose={onClose} />
      </aside>
    </>
  );
}
