"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateEmployee, useUpdateEmployee } from "@/hooks/useEmployees";
import type { Employee } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";

const schema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  email: z.string().email(),
  job_title: z.string().min(2).max(200),
  department: z.string().min(1),
  country: z.string().min(1),
  salary: z.coerce.number().positive().max(10_000_000),
  currency: z.string().default("USD"),
  employment_type: z.enum(["Full-time", "Part-time", "Contract", "Intern"]),
  hire_date: z.string().min(1),
  status: z.enum(["Active", "Inactive", "On Leave"]),
});

type FormData = z.infer<typeof schema>;

const DEPARTMENTS = ["Engineering","Product","Design","Data Science","Marketing","Sales","Finance","HR","Operations","Legal","Customer Success"];
const COUNTRIES = ["United States","United Kingdom","India","Germany","Canada","Australia","France","Netherlands","Singapore","Brazil","Japan","Spain","Sweden","Poland","Mexico"];

interface EmployeeFormProps {
  employee?: Employee;
  open: boolean;
  onClose: () => void;
}

export function EmployeeForm({ employee, open, onClose }: EmployeeFormProps) {
  const isEdit = Boolean(employee);
  const create = useCreateEmployee();
  const update = useUpdateEmployee();

  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: "", last_name: "", email: "", job_title: "",
      department: "Engineering", country: "United States", salary: 0,
      currency: "USD", employment_type: "Full-time",
      hire_date: new Date().toISOString().split("T")[0], status: "Active",
    },
  });

  useEffect(() => {
    if (employee) {
      reset({
        first_name: employee.first_name,
        last_name: employee.last_name,
        email: employee.email,
        job_title: employee.job_title,
        department: employee.department,
        country: employee.country,
        salary: employee.salary,
        currency: employee.currency,
        employment_type: employee.employment_type,
        hire_date: employee.hire_date,
        status: employee.status,
      });
    } else {
      reset();
    }
  }, [employee, reset, open]);

  const onSubmit = async (data: FormData) => {
    if (isEdit && employee) {
      await update.mutateAsync({ id: employee.id, data });
    } else {
      await create.mutateAsync(data);
    }
    onClose();
  };

  const fieldError = (field: keyof FormData) =>
    errors[field] ? <p className="text-xs text-red-500 mt-1">{errors[field]?.message}</p> : null;

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit Employee" : "Add Employee"}</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 px-6 py-4">
          <form id="employee-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>First Name *</Label>
                <Input {...register("first_name")} className="mt-1" placeholder="Jane" />
                {fieldError("first_name")}
              </div>
              <div>
                <Label>Last Name *</Label>
                <Input {...register("last_name")} className="mt-1" placeholder="Smith" />
                {fieldError("last_name")}
              </div>
            </div>
            <div>
              <Label>Email *</Label>
              <Input {...register("email")} type="email" className="mt-1" placeholder="jane@company.com" />
              {fieldError("email")}
            </div>
            {isEdit && employee && (
              <div>
                <Label>Employee ID</Label>
                <Input value={employee.employee_id} disabled className="mt-1 font-mono bg-slate-50" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Job Title *</Label>
                <Input {...register("job_title")} className="mt-1" placeholder="Software Engineer" />
                {fieldError("job_title")}
              </div>
              <div>
                <Label>Department *</Label>
                <Select value={watch("department")} onValueChange={(v) => setValue("department", v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Country *</Label>
                <Select value={watch("country")} onValueChange={(v) => setValue("country", v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Employment Type *</Label>
                <Select value={watch("employment_type")} onValueChange={(v: any) => setValue("employment_type", v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Full-time","Part-time","Contract","Intern"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Salary (USD) *</Label>
                <Input {...register("salary")} type="number" className="mt-1" placeholder="85000" />
                {fieldError("salary")}
              </div>
              <div>
                <Label>Hire Date *</Label>
                <Input {...register("hire_date")} type="date" className="mt-1" />
                {fieldError("hire_date")}
              </div>
            </div>
            <div>
              <Label>Status *</Label>
              <Select value={watch("status")} onValueChange={(v: any) => setValue("status", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </form>
        </ScrollArea>
        <div className="flex gap-3 border-t border-slate-200 px-6 py-4">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button type="submit" form="employee-form" disabled={isSubmitting} className="flex-1">
            {isSubmitting ? "Saving..." : isEdit ? "Update Employee" : "Add Employee"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
