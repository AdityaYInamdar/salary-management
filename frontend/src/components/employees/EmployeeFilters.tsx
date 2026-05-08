"use client";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const COUNTRIES = [
  "United States","United Kingdom","India","Germany","Canada","Australia",
  "France","Netherlands","Singapore","Brazil","Japan","Spain","Sweden","Poland","Mexico",
];
const DEPARTMENTS = [
  "Engineering","Product","Design","Data Science","Marketing",
  "Sales","Finance","HR","Operations","Legal","Customer Success",
];

interface EmployeeFiltersProps {
  search: string;
  country: string;
  department: string;
  status: string;
  employmentType: string;
  onSearchChange: (v: string) => void;
  onCountryChange: (v: string) => void;
  onDepartmentChange: (v: string) => void;
  onStatusChange: (v: string) => void;
  onEmploymentTypeChange: (v: string) => void;
  onClear: () => void;
}

export function EmployeeFilters({
  search, country, department, status, employmentType,
  onSearchChange, onCountryChange, onDepartmentChange, onStatusChange,
  onEmploymentTypeChange, onClear,
}: EmployeeFiltersProps) {
  const hasFilters = search || country || department || status || employmentType;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by name, email, title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>
      <Select value={country || "all"} onValueChange={(v) => onCountryChange(v === "all" ? "" : v)}>
        <SelectTrigger className="w-[160px]"><SelectValue placeholder="Country" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Countries</SelectItem>
          {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={department || "all"} onValueChange={(v) => onDepartmentChange(v === "all" ? "" : v)}>
        <SelectTrigger className="w-[160px]"><SelectValue placeholder="Department" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Depts</SelectItem>
          {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={status || "all"} onValueChange={(v) => onStatusChange(v === "all" ? "" : v)}>
        <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="Active">Active</SelectItem>
          <SelectItem value="Inactive">Inactive</SelectItem>
          <SelectItem value="On Leave">On Leave</SelectItem>
        </SelectContent>
      </Select>
      <Select value={employmentType || "all"} onValueChange={(v) => onEmploymentTypeChange(v === "all" ? "" : v)}>
        <SelectTrigger className="w-[150px]"><SelectValue placeholder="Type" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="Full-time">Full-time</SelectItem>
          <SelectItem value="Part-time">Part-time</SelectItem>
          <SelectItem value="Contract">Contract</SelectItem>
          <SelectItem value="Intern">Intern</SelectItem>
        </SelectContent>
      </Select>
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onClear} className="text-slate-500">
          <X className="h-4 w-4 mr-1" /> Clear
        </Button>
      )}
    </div>
  );
}
