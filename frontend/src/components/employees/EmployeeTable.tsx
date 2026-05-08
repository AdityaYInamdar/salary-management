"use client";
import { useState } from "react";
import {
  useReactTable, getCoreRowModel, flexRender,
  type ColumnDef, type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import type { Employee } from "@/types";

function StatusBadge({ status }: { status: string }) {
  const variant = status === "Active" ? "success" : status === "Inactive" ? "danger" : "warning";
  return <Badge variant={variant}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</Badge>;
}

function TypeBadge({ type }: { type: string }) {
  const variant = type === "Full-time" ? "success" : type === "Contract" ? "warning" : type === "Part-time" ? "blue" : "purple";
  return <Badge variant={variant}>{type}</Badge>;
}

function DeptBadge({ dept }: { dept: string }) {
  return <Badge variant="gray">{dept}</Badge>;
}

interface EmployeeTableProps {
  data: Employee[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isLoading: boolean;
  sortBy: string;
  sortOrder: "asc" | "desc";
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSort: (col: string) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export function EmployeeTable({
  data, total, page, pageSize, totalPages, isLoading,
  sortBy, sortOrder, onPageChange, onPageSizeChange, onSort, onEdit, onDelete,
}: EmployeeTableProps) {
  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: "employee_id",
      header: "ID",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs text-slate-500">{getValue<string>()}</span>
      ),
    },
    {
      id: "name",
      header: () => (
        <button onClick={() => onSort("first_name")} className="flex items-center gap-1 hover:text-slate-900">
          Name <ArrowUpDown className="h-3 w-3" />
        </button>
      ),
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-slate-900">
            {row.original.first_name} {row.original.last_name}
          </div>
          <div className="text-xs text-slate-400">{row.original.email}</div>
        </div>
      ),
    },
    {
      accessorKey: "job_title",
      header: () => (
        <button onClick={() => onSort("job_title")} className="flex items-center gap-1 hover:text-slate-900">
          Job Title <ArrowUpDown className="h-3 w-3" />
        </button>
      ),
      cell: ({ getValue }) => <span className="text-sm">{getValue<string>()}</span>,
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ getValue }) => <DeptBadge dept={getValue<string>()} />,
    },
    {
      accessorKey: "country",
      header: () => (
        <button onClick={() => onSort("country")} className="flex items-center gap-1 hover:text-slate-900">
          Country <ArrowUpDown className="h-3 w-3" />
        </button>
      ),
    },
    {
      accessorKey: "salary",
      header: () => (
        <button onClick={() => onSort("salary")} className="flex items-center gap-1 hover:text-slate-900 ml-auto">
          Salary <ArrowUpDown className="h-3 w-3" />
        </button>
      ),
      cell: ({ getValue }) => (
        <div className="text-right font-medium">{formatCurrency(getValue<number>())}</div>
      ),
    },
    {
      accessorKey: "employment_type",
      header: "Type",
      cell: ({ getValue }) => <TypeBadge type={getValue<string>()} />,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ getValue }) => <StatusBadge status={getValue<string>()} />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Edit employee" onClick={() => onEdit(row.original)}>
            <Pencil className="h-3.5 w-3.5 text-slate-500" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete employee" onClick={() => onDelete(row.original)}>
            <Trash2 className="h-3.5 w-3.5 text-red-400" />
          </Button>
        </div>
      ),
    },
  ];

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel(), manualPagination: true, manualSorting: true, pageCount: totalPages });

  if (isLoading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!isLoading && data.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white flex flex-col items-center justify-center py-16 gap-3">
        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
          <ArrowUpDown className="h-6 w-6 text-slate-400" />
        </div>
        <p className="text-slate-500 font-medium">No employees found</p>
        <p className="text-sm text-slate-400">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-slate-200 bg-slate-50">
                {hg.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Rows per page:</span>
          <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
            <SelectTrigger className="h-8 w-[70px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[20, 50, 100].map((s) => <SelectItem key={s} value={String(s)}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <span className="ml-2">{total.toLocaleString()} total</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
          <Button variant="outline" size="icon" onClick={() => onPageChange(page - 1)} disabled={page <= 1} className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} className="h-8 w-8">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
