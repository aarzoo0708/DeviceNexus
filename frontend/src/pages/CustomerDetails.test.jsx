import { jest } from "@jest/globals";
import { MemoryRouter, Route, Routes } from "react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { initialCustomers, initialDevices, initialServiceRequests, initialWarranties, initialInteractions, initialFollowUps } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({ get: jest.fn(), put: jest.fn(), patch: jest.fn() }));

const { get, patch } = await import("../services/api");
const { DataProvider, useAppData } = await import("../contexts/DataContext");
const { default: CustomerDetails } = await import("./CustomerDetails");
const apiData = { "/customers": initialCustomers, "/devices": initialDevices, "/serviceRequests": initialServiceRequests, "/warranties": initialWarranties, "/interactions": initialInteractions, "/followUps": initialFollowUps };

function CustomerProbe() {
  const { customers, devices, serviceRequests } = useAppData();
  return <output data-testid="customer-context">{JSON.stringify({ customer: customers.find((customer) => customer.id === "CUST-001"), deviceCount: devices.filter((device) => device.customerId === "CUST-001").length, requestCount: serviceRequests.filter((request) => request.customerId === "CUST-001").length })}</output>;
}

function renderCustomerDetails() {
  return render(<DataProvider><CustomerProbe /><MemoryRouter initialEntries={["/customers/CUST-001"]}><Routes><Route path="/customers/:id" element={<CustomerDetails />} /><Route path="/customers" element={<p>Customer list</p>} /></Routes></MemoryRouter></DataProvider>);
}

describe("CustomerDetails archive flow", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    patch.mockReset();
    get.mockImplementation(async (endpoint) => apiData[endpoint] || []);
  });

  test("archives a customer while preserving its linked records", async () => {
    const user = userEvent.setup();
    const customer = initialCustomers[0];
    window.confirm = jest.fn(() => true);
    patch.mockImplementationOnce(async (_endpoint, fields) => ({ ...customer, ...fields }));
    renderCustomerDetails();

    await user.click(await screen.findByRole("button", { name: "Archive Customer" }));

    expect(window.confirm).toHaveBeenCalledWith(expect.stringMatching(/archive.*related history.*not be permanently deleted/i));
    expect(patch).toHaveBeenCalledWith("/customers/CUST-001", expect.objectContaining({ archivedAt: expect.any(String) }));
    expect(await screen.findByText("Customer list")).toBeInTheDocument();
    const savedCustomer = JSON.parse(screen.getByTestId("customer-context").textContent);
    expect(savedCustomer.customer.archivedAt).toBeTruthy();
    expect(savedCustomer.customer.id).toBe(customer.id);
    expect(savedCustomer.deviceCount).toBe(2);
    expect(savedCustomer.requestCount).toBeGreaterThan(0);
  });

  test("keeps customer state and page unchanged when archive PATCH fails", async () => {
    const user = userEvent.setup();
    window.confirm = jest.fn(() => true);
    patch.mockRejectedValueOnce(new Error("Archive failed"));
    renderCustomerDetails();

    await user.click(await screen.findByRole("button", { name: "Archive Customer" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Archive failed");
    expect(screen.getByRole("heading", { name: "Rahul Sharma" })).toBeInTheDocument();
    expect(JSON.parse(screen.getByTestId("customer-context").textContent).customer).not.toHaveProperty("archivedAt");
  });
});
