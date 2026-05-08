import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { KpiCard } from "@/components/shared/KpiCard";
import { Users } from "lucide-react";

describe("KpiCard", () => {
  it("renders title and value", () => {
    render(<KpiCard title="Total Employees" value="10,000" icon={Users} />);
    expect(screen.getByText("Total Employees")).toBeInTheDocument();
    expect(screen.getByText("10,000")).toBeInTheDocument();
  });

  it("renders subtitle when provided", () => {
    render(<KpiCard title="Test" value="42" icon={Users} subtitle="active" />);
    expect(screen.getByText("active")).toBeInTheDocument();
  });

  it("renders without optional props", () => {
    render(<KpiCard title="Test" value={0} icon={Users} />);
    expect(screen.getByText("Test")).toBeInTheDocument();
  });
});
