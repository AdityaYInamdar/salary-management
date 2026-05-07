from __future__ import annotations


class EmployeeNotFoundError(Exception):
    def __init__(self, employee_id: str) -> None:
        super().__init__(f"Employee with id '{employee_id}' not found")
        self.employee_id = employee_id


class DuplicateEmailError(Exception):
    def __init__(self, email: str) -> None:
        super().__init__(f"Employee with email '{email}' already exists")
        self.email = email
