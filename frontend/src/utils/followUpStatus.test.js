import { getFollowUpStatus } from "./followUpStatus";

describe("getFollowUpStatus", () => {
  const today = new Date(2026, 11, 13, 15);

  test("marks an unfinished follow-up with a past due date overdue", () => {
    expect(getFollowUpStatus({ status: "Upcoming", dueDate: "2026-12-12" }, today)).toBe("Overdue");
  });

  test("keeps a future follow-up upcoming", () => {
    expect(getFollowUpStatus({ status: "Overdue", dueDate: "2026-12-14" }, today)).toBe("Upcoming");
  });

  test("does not mark a completed follow-up overdue", () => {
    expect(getFollowUpStatus({ status: "Completed", dueDate: "2026-01-01" }, today)).toBe("Completed");
  });

  test("keeps the saved status when the due date is missing or invalid", () => {
    expect(getFollowUpStatus({ status: "Upcoming", dueDate: "not-a-date" }, today)).toBe("Upcoming");
    expect(getFollowUpStatus({ status: "Overdue" }, today)).toBe("Overdue");
  });
});
