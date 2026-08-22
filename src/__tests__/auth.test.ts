import { describe, it, expect } from "vitest";
import { dashboardPathForRole } from "../lib/auth";

describe("dashboardPathForRole", () => {
  it("returns /admin for admin role", () => {
    expect(dashboardPathForRole("admin")).toBe("/admin");
  });

  it("returns /teacher for teacher role", () => {
    expect(dashboardPathForRole("teacher")).toBe("/teacher");
  });

  it("returns /student for student role", () => {
    expect(dashboardPathForRole("student")).toBe("/student");
  });
});
