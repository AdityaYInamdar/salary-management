"use client";
import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { EmployeeTable } from "@/components/employees/EmployeeTable";
import { EmployeeFilters } from "@/components/employees/EmployeeFilters";
import { EmployeeForm } from "@/components/employees/EmployeeForm";
import { DeleteConfirmDialog } from "@/components/employees/DeleteConfirmDialog";
import { useEmployees, useDeleteEmployee } from "@/hooks/useEmployees";
import type { Employee } from "@/types";

export default function EmployeesPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [formOpen, setFormOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const { data, isLoading } = useEmployees({
    page, page_size: pageSize, search: search || undefined,
    country: country || undefined, department: department || undefined,
    status: status || undefined, employment_type: employmentType || undefined,
    sort_by: sortBy, sort_order: sortOrder,
  });

  const deleteMutation = useDeleteEmployee();

  const handleSort = useCallback((col: string) => {
    if (col === sortBy) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortOrder("asc");
    }
    setPage(1);
  }, [sortBy]);

  const handleFilterChange = (fn: () => void) => { fn(); setPage(1); };

  const handleEdit = (emp: Employee) => { setEditEmployee(emp); setFormOpen(true); };
  const handleDelete = (emp: Employee) => setDeleteTarget(emp);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleFormClose = () => { setFormOpen(false); setEditEmployee(undefined); };

  const handleClearFilters = () => {
    setSearch(""); setCountry(""); setDepartment("");
    setStatus(""); setEmploymentType(""); setPage(1);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar title="Employees" subtitle="Manage your workforce" />
      <div className="flex-1 p-6 space-y-5">
        <PageHeader
          title="Employees"
          subtitle={data ? `${data.total.toLocaleString()} total employees` : ""}
          action={
            <Button onClick={() => { setEditEmployee(undefined); setFormOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" /> Add Employee
            </Button>
          }
        />
        <EmployeeFilters
          search={search} country={country} department={department}
          status={status} employmentType={employmentType}
          onSearchChange={(v) => handleFilterChange(() => setSearch(v))}
          onCountryChange={(v) => handleFilterChange(() => setCountry(v))}
          onDepartmentChange={(v) => handleFilterChange(() => setDepartment(v))}
          onStatusChange={(v) => handleFilterChange(() => setStatus(v))}
          onEmploymentTypeChange={(v) => handleFilterChange(() => setEmploymentType(v))}
          onClear={handleClearFilters}
        />
        <EmployeeTable
          data={data?.data ?? []}
          total={data?.total ?? 0}
          page={page}
          pageSize={pageSize}
          totalPages={data?.total_pages ?? 0}
          isLoading={isLoading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onPageChange={setPage}
          onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
          onSort={handleSort}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
      <EmployeeForm key={editEmployee?.id ?? "new-employee"} employee={editEmployee} open={formOpen} onClose={handleFormClose} />
      <DeleteConfirmDialog employee={deleteTarget} onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
