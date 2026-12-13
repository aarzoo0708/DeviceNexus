import { jest } from "@jest/globals";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
  put: jest.fn(),
  del: jest.fn(),
}));

const { get } = await import("../services/api");
const { DataProvider, useAppData } = await import("./DataContext");
const { default: DataSyncNotice } = await import("../components/common/DataSyncNotice/DataSyncNotice");

function DataProbe() {
  const data = useAppData();
  return (
    <>
      <button type="button" onClick={() => {
        data.actions.updateCustomer({ id: "CUST-001", name: "Edited locally" });
        data.actions.archiveCustomer({ id: "CUST-001", archivedAt: "2026-12-13" });
        data.actions.addCustomer({ id: "CUST-LOCAL", name: "Local customer" });
        data.actions.deleteFollowUp("FLP-201");
      }}>Make local changes</button>
      <output data-testid="customers">{JSON.stringify(data.customers)}</output>
      <output data-testid="follow-ups">{JSON.stringify(data.followUps)}</output>
      <output data-testid="status">{JSON.stringify(data.collectionStatus)}</output>
      <DataSyncNotice collectionStatus={data.collectionStatus} retryCollection={data.retryCollection} />
    </>
  );
}

describe("DataContext collection loading", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
  });

  test("merges pending local edits, archives, creates and deletes into the server response", async () => {
    let resolveCustomers;
    let resolveFollowUps;
    get.mockImplementation((endpoint) => {
      if (endpoint === "/customers") return new Promise((resolve) => { resolveCustomers = resolve; });
      if (endpoint === "/followUps") return new Promise((resolve) => { resolveFollowUps = resolve; });
      return Promise.resolve([]);
    });

    const user = userEvent.setup();
    render(<DataProvider><DataProbe /></DataProvider>);
    await waitFor(() => expect(get).toHaveBeenCalledWith("/customers", expect.anything()));
    await user.click(screen.getByRole("button", { name: "Make local changes" }));

    await act(async () => {
      resolveCustomers([
        { id: "CUST-001", name: "Server name", email: "server@example.com" },
        { id: "CUST-REMOTE", name: "Remote customer" },
      ]);
      resolveFollowUps([
        { id: "FLP-201", subject: "Deleted locally" },
        { id: "FLP-REMOTE", subject: "Remote follow-up" },
      ]);
    });

    const customers = JSON.parse(screen.getByTestId("customers").textContent);
    expect(customers).toHaveLength(3);
    expect(customers.find((item) => item.id === "CUST-001")).toMatchObject({
      name: "Edited locally",
      email: "server@example.com",
      archivedAt: "2026-12-13",
    });
    expect(customers.filter((item) => item.id === "CUST-LOCAL")).toHaveLength(1);
    expect(customers.some((item) => item.id === "CUST-REMOTE")).toBe(true);

    const followUps = JSON.parse(screen.getByTestId("follow-ups").textContent);
    expect(followUps).toEqual([{ id: "FLP-REMOTE", subject: "Remote follow-up" }]);
    expect(JSON.parse(screen.getByTestId("status").textContent).customers.status).toBe("loaded");
  });

  test("shows a sync error and lets the user retry a failed collection", async () => {
    get.mockImplementation((endpoint) => {
      if (endpoint === "/customers") {
        return get.mock.calls.filter(([path]) => path === "/customers").length === 1
          ? Promise.reject(new Error("Network unavailable"))
          : Promise.resolve([{ id: "CUST-REMOTE", name: "Loaded customer" }]);
      }
      return Promise.resolve([]);
    });

    const user = userEvent.setup();
    render(<DataProvider><DataProbe /></DataProvider>);
    expect(await screen.findByRole("alert")).toHaveTextContent("saved or demo data");
    await user.click(screen.getByRole("button", { name: "Retry customers" }));
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    expect(screen.getByTestId("customers")).toHaveTextContent("Loaded customer");
  });
});
