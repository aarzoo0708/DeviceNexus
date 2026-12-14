import { jest } from "@jest/globals";
import { MemoryRouter, Route, Routes } from "react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  initialCustomers,
  initialDevices,
  initialServiceRequests,
} from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
}));

const { get, patch } = await import("../services/api");
const { DataProvider } = await import("../contexts/DataContext");
const { default: CustomerDetails } = await import("./CustomerDetails");

function renderCustomerDetails() {
  return render(
    <DataProvider>
      <MemoryRouter initialEntries={["/customers/CUST-001"]}>
        <Routes>
          <Route path="/customers/:id" element={<CustomerDetails />} />
          <Route path="/customers" element={<p>Customer list</p>} />
        </Routes>
      </MemoryRouter>
    </DataProvider>
  );
}

describe("CustomerDetails page", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockImplementation((endpoint) => {
      if (endpoint === "/customers") return Promise.resolve(initialCustomers);
      if (endpoint === "/devices") return Promise.resolve(initialDevices);
      if (endpoint === "/serviceRequests") return Promise.resolve(initialServiceRequests);
      return Promise.resolve([]);
    });
  });

  test("renders customer details", async () => {
    renderCustomerDetails();

    expect(await screen.findByRole("heading", { name: "Rahul Sharma" })).toBeInTheDocument();
    expect(screen.getByText("rahul@example.com")).toBeInTheDocument();
  });

  test("archives a customer when confirmed", async () => {
    const user = userEvent.setup();
    window.confirm = jest.fn(() => true);
    patch.mockResolvedValue({
      ...initialCustomers[0],
      archivedAt: "2026-08-20T00:00:00.000Z",
    });

    renderCustomerDetails();

    const archiveButton = await screen.findByRole("button", { name: "Archive Customer" });
    await user.click(archiveButton);

    expect(window.confirm).toHaveBeenCalled();
    expect(patch).toHaveBeenCalled();
    expect(await screen.findByText("Customer list")).toBeInTheDocument();
  });
});
