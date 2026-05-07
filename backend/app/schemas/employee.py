from __future__ import annotations
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field

EmploymentType = Literal["Full-time", "Part-time", "Contract", "Intern"]
EmployeeStatus = Literal["Active", "Inactive", "On Leave"]


class EmployeeBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    job_title: str = Field(..., min_length=2, max_length=200)
    department: str = Field(..., min_length=1, max_length=100)
    country: str = Field(..., min_length=1, max_length=100)
    salary: float = Field(..., gt=0, le=10_000_000)
    currency: str = Field(default="USD", max_length=3)
    employment_type: EmploymentType
    hire_date: str
    status: EmployeeStatus = "Active"


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    job_title: Optional[str] = Field(None, min_length=2, max_length=200)
    department: Optional[str] = None
    country: Optional[str] = None
    salary: Optional[float] = Field(None, gt=0, le=10_000_000)
    currency: Optional[str] = None
    employment_type: Optional[EmploymentType] = None
    hire_date: Optional[str] = None
    status: Optional[EmployeeStatus] = None


class EmployeeResponse(EmployeeBase):
    id: str
    employee_id: str
    created_at: str
    updated_at: str

    model_config = {"from_attributes": True}


class EmployeeListResponse(BaseModel):
    data: list[EmployeeResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class EmployeeFilters(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    search: Optional[str] = None
    country: Optional[str] = None
    department: Optional[str] = None
    job_title: Optional[str] = None
    status: Optional[str] = None
    employment_type: Optional[str] = None
    sort_by: str = "created_at"
    sort_order: Literal["asc", "desc"] = "desc"
