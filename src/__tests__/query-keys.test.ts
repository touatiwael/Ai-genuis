import { describe, it, expect } from "vitest";
import { queryKeys } from "../lib/query-keys";

describe("queryKeys", () => {
  it("creates stable thread keys", () => {
    expect(queryKeys.threads.all).toEqual(["tutor-threads"]);
    expect(queryKeys.threads.detail("abc")).toEqual(["tutor-threads", "abc"]);
  });

  it("creates stable admin keys", () => {
    expect(queryKeys.admin.users).toEqual(["admin", "users"]);
    expect(queryKeys.admin.reports).toEqual(["admin", "reports"]);
  });

  it("creates teacher assignment keys with optional classId", () => {
    expect(queryKeys.teacher.assignments()).toEqual(["teacher", "assignments"]);
    expect(queryKeys.teacher.assignments("c1")).toEqual(["teacher", "assignments", "c1"]);
  });

  it("creates feedback keys by message", () => {
    expect(queryKeys.feedback.byMessage("m1")).toEqual(["feedback", "m1"]);
  });
});
