import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DeleteConfirmDialog } from "@/components/employees/DeleteConfirmDialog";
import type { Employee } from "@/types";

const mockEmployee: Employee = {
  id: "1", employee_id: "EMP-00001", first_name: "Jane", last_name: "Smith",
  email: "jane@test.com", job_title: "Engineer", department: "Engineering",
  country: "USA", salary: 90000, currency: "USD", employment_type: "Full-time",
  hire_date: "2023-01-01", status: "Active", created_at: "", updated_at: "",
};

describe("DeleteConfirmDialog", () => {
  it("renders employee name in dialog", () => {
    render(<DeleteConfirmDialog employee={mockEmployee} onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByText(/Jane Smith/)).toBeInTheDocument();
  });

  it("calls onConfirm when delete clicked", async () => {
    const onConfirm = vi.fn();
    render(<DeleteConfirmDialog employee={mockEmployee} onConfirm={onConfirm} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("calls onCancel when cancel clicked", async () => {
    const onCancel = vi.fn();
    render(<DeleteConfirmDialog employee={mockEmployee} onConfirm={() => {}} onCancel={onCancel} />);
    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("does not render when employee is null", () => {
    render(<DeleteConfirmDialog employee={null} onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.queryByText(/delete employee/i)).not.toBeInTheDocument();
  });
});
