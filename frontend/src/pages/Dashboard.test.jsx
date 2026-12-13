import { jest } from "@jest/globals";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
  put: jest.fn(),
  del: jest.fn(),
}));

const { get } = await import("../services/api");
const { DataProvider } = await import("../contexts/DataContext");
const { AuthProvider } = await import("../contexts/AuthContext");
const { default: Dashboard } = await import("./Dashboard");

const apiData = {
  "/customers": [
    { id: "CUST-1", name: "Active Customer" },
    { id: "CUST-2", name: "Archived Customer", archivedAt: "2026-01-01" },
  ],
  "/devices": [
    { id: "DEV-1", name: "Active Device", customerId: "CUST-1" },
    { id: "DEV-2", name: "Archived Device", customerId: "CUST-1", archivedAt: "2026-01-01" },
  ],
  "/serviceRequests": [
    { id: "REQ-1", status: "New", issue: "New request", createdDate: "2026-12-12", customerId: "CUST-1", deviceId: "DEV-1" },
    { id: "REQ-1", status: "New", issue: "Duplicate request", createdDate: "2026-12-12", customerId: "CUST-1", deviceId: "DEV-1" },
    { id: "REQ-2", status: "On Hold", issue: "Paused request", createdDate: "2026-12-11", customerId: "CUST-1", deviceId: "DEV-1" },
    { id: "REQ-3", status: "Resolved", issue: "Resolved request", createdDate: "2026-12-10", customerId: "CUST-1", deviceId: "DEV-1" },
  ],
  "/warranties": [
    { id: "WAR-1", deviceId: "DEV-1", expiryDate: "2027-12-13" },
    { id: "WAR-2", deviceId: "DEV-1", expiryDate: "2027-12-13" },
    { id: "WAR-3", deviceId: "DEV-2", expiryDate: "2025-12-13" },
  ],
  "/interactions": [
    { id: "INT-1", channel: "Email", subject: "Valid contact", staff: "Alex", date: "12 Dec 2026", time: "10:00 AM" },
    { id: "INT-1", channel: "Email", subject: "Duplicate contact", staff: "Alex", date: "12 Dec 2026", time: "10:00 AM" },
    { id: "INT-2", channel: "Email", subject: "Invalid date contact", staff: "Alex", date: "not-a-date", time: "" },
  ],
  "/followUps": [],
};

function renderDashboard(data = apiData) {
  get.mockImplementation(async (endpoint) => data[endpoint] || []);
  return render(
    <DataProvider>
      <AuthProvider>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </AuthProvider>
    </DataProvider>
  );
}

describe("Dashboard", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
  });

  test("counts unique requests and active records, including On Hold", async () => {
    renderDashboard();

    const customerCard = await screen.findByRole("button", { name: /TOTAL CUSTOMERS/ });
    expect(customerCard).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: /TOTAL DEVICES/ })).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: /OPEN REQUESTS/ })).toHaveTextContent("2");
    expect(screen.getByRole("button", { name: /ACTIVE WARRANTIES/ })).toHaveTextContent("1");

    expect(within(screen.getByRole("button", { name: "View New requests" })).getByText("1")).toBeInTheDocument();
    expect(within(screen.getByRole("button", { name: "View On Hold requests" })).getByText("1")).toBeInTheDocument();
    expect(within(screen.getByRole("button", { name: "View Resolved requests" })).getByText("1")).toBeInTheDocument();

    const activity = screen.getByRole("heading", { name: "Recent Activity" }).closest("section");
    expect(within(activity).getByRole("button", { name: /Service Request REQ-1/ })).toBeInTheDocument();
    expect(within(activity).getByRole("button", { name: /Valid contact/ })).toBeInTheDocument();
    expect(within(activity).queryByRole("button", { name: /Duplicate contact|Invalid date contact/ })).not.toBeInTheDocument();
  });

  test("shows empty states and zero totals when collections are empty", async () => {
    const emptyData = Object.fromEntries(Object.keys(apiData).map((endpoint) => [endpoint, []]));
    renderDashboard(emptyData);

    expect(await screen.findByRole("button", { name: /TOTAL CUSTOMERS/ })).toHaveTextContent("0");
    expect(screen.getByRole("button", { name: /OPEN REQUESTS/ })).toHaveTextContent("0");
    expect(screen.getByText("No service requests found.")).toBeInTheDocument();
    expect(screen.getByText("No recent activity recorded.")).toBeInTheDocument();
  });
});
