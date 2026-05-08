"use client";
import { useCallback } from "react";
import Cookies from "js-cookie";

const COOKIE_KEY = "salary_iq_auth";
const STORAGE_KEY = "salary_iq_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

export function login(token: string, username: string): void {
  localStorage.setItem(STORAGE_KEY, token);
  localStorage.setItem("salary_iq_user", username);
  Cookies.set(COOKIE_KEY, "1", { expires: 1, sameSite: "strict" });
}

export function logout(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("salary_iq_user");
  Cookies.remove(COOKIE_KEY);
  window.location.replace("/login");
}

export function getUsername(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("salary_iq_user") ?? "Admin";
}
