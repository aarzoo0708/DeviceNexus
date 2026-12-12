import { getNextAvailableId } from "./idGenerator";

describe("getNextAvailableId", () => {
  test.each([
    ["REQ-", [{ id: "REQ-1000" }, { id: "REQ-1002" }], "REQ-1003"],
    ["WAR-", [{ id: "WAR-501" }, { id: "WAR-503" }], "WAR-504"],
    ["FLP-", [{ id: "FLP-201" }, { id: "FLP-203" }], "FLP-204"],
  ])("returns an unused sequential %s ID", (prefix, records, expected) => {
    expect(getNextAvailableId(prefix, records)).toBe(expected);
  });

  test("uses the established starting number when a collection is empty", () => {
    expect(getNextAvailableId("REQ-", [])).toBe("REQ-1000");
    expect(getNextAvailableId("WAR-", [])).toBe("WAR-501");
    expect(getNextAvailableId("FLP-", [])).toBe("FLP-201");
  });
});
