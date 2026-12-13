import { jest } from "@jest/globals";
import { useEffect, useRef } from "react";
import { MemoryRouter } from "react-router";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  initialCustomers,
  initialDevices,
  initialFollowUps,
  initialInteractions,
  initialServiceRequests,
  initialWarranties,
} from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
}));

const { get, post, patch } = await import("../services/api");
const { DataProvider, useAppData } = await import("../contexts/DataContext");
const { default: ServiceRequests } = await import("./ServiceRequests");

const apiData = {
  "/customers": initialCustomers,
  "/devices": initialDevices,
  "/followUps": initialFollowUps,
  "/interactions": initialInteractions,
  "/serviceRequests": initialServiceRequests,
  "/warranties": initialWarranties,
};

function RequestContextProbe() {
  const { serviceRequests } = useAppData();
  const request = serviceRequests.find((entry) => entry.id === "REQ-1024");
  return <output data-testid="context-request">{JSON.stringify(request)}</output>;
}

function ArchivedCustomerProbe() {
  const { customers } = useAppData();
  return <output data-testid="customer-archive-probe">{JSON.stringify(customers.find((customer) => customer.id === "CUST-001"))}</output>;
}

function ArchivedSelectorFixtures({ customers, devices }) {
  const { actions } = useAppData();
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    actions.loadCustomers(customers);
    actions.updateDevice(devices.find((device) => device.id === "DEV-1003"));
  }, [actions, customers, devices]);
  return null;
}

function renderServiceRequests() {
  return render(
    <DataProvider>
      <RequestContextProbe />
      <ArchivedCustomerProbe />
      <MemoryRouter>
        <ServiceRequests />
      </MemoryRouter>
    </DataProvider>
  );
}

describe("ServiceRequests page", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    get.mockImplementation(async (endpoint) => apiData[endpoint] || []);
  });

  test("renders service request list from JSON Server", async () => {
    renderServiceRequests();

    expect(
      await screen.findByText("Keyboard not working - keys stuck after liquid spill")
    ).toBeInTheDocument();
    expect(screen.getByText("REQ-1024")).toBeInTheDocument();
  });

  test("updates service request status via PATCH API", async () => {
    const user = userEvent.setup();
    const target = initialServiceRequests[0];
    patch.mockResolvedValueOnce({
      ...target,
      status: "Resolved",
      timeline: [...target.timeline, { step: "Resolved", date: "Server timestamp", note: "Server timeline" }],
      serverMetadata: { revision: 7 },
    });

    renderServiceRequests();

    await screen.findByText("REQ-1024");
    const viewButtons = screen.getAllByRole("button", { name: "View Ticket" });
    await user.click(viewButtons[0]);

    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Resolved" }));

    expect(patch).toHaveBeenCalledWith(
      "/serviceRequests/REQ-1024",
      expect.objectContaining({ status: "Resolved" })
    );
    const contextRequest = JSON.parse(screen.getByTestId("context-request").textContent);
    expect(contextRequest.status).toBe("Resolved");
    expect(contextRequest.timeline.at(-1)).toEqual({
      step: "Resolved",
      date: "Server timestamp",
      note: "Server timeline",
    });
    expect(contextRequest.serverMetadata).toEqual({ revision: 7 });
    expect(await within(dialog).findByText("Server timeline")).toBeInTheDocument();
  });

  test("creates a service request and closes the form after success", async () => {
    const user = userEvent.setup();
    post.mockImplementationOnce(async (_endpoint, request) => ({ ...request, id: "REQ-1999" }));
    renderServiceRequests();

    await screen.findByText("REQ-1024");
    await user.click(screen.getByRole("button", { name: "New Request" }));
    const dialog = screen.getByRole("dialog");
    await user.type(
      within(dialog).getByPlaceholderText("e.g. Battery drains rapidly, Screen cracked, Keyboard keys sticking"),
      "New request from the modal"
    );
    await user.click(within(dialog).getByRole("button", { name: "Create Ticket" }));

    expect(await screen.findByText("New request from the modal")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/serviceRequests", expect.objectContaining({ issue: "New request from the modal" }));
  });

  test("excludes archived customers and devices from new request selectors", async () => {
    const user = userEvent.setup();
    const archivedCustomers = initialCustomers.map((customer) => customer.id === "CUST-001" ? { ...customer, archivedAt: "2026-12-01T00:00:00.000Z" } : customer);
    const archivedDevices = initialDevices.map((device) => device.id === "DEV-1003" ? { ...device, archivedAt: "2026-12-01T00:00:00.000Z" } : device);
    localStorage.setItem("devicenexus_customers", JSON.stringify(archivedCustomers));
    localStorage.setItem("devicenexus_devices", JSON.stringify(archivedDevices));
    get.mockImplementation(async (endpoint) => {
      if (endpoint === "/customers" || endpoint === "/devices") throw new Error("Use archived local fixture");
      return apiData[endpoint] || [];
    });
    render(
      <DataProvider>
        <ArchivedSelectorFixtures customers={archivedCustomers} devices={archivedDevices} />
        <ArchivedCustomerProbe />
        <MemoryRouter><ServiceRequests /></MemoryRouter>
      </DataProvider>
    );

    expect(JSON.parse(screen.getByTestId("customer-archive-probe").textContent).archivedAt).toBeTruthy();

    await screen.findByText("REQ-1024");
    await user.click(screen.getByRole("button", { name: "New Request" }));
    const dialog = screen.getByRole("dialog");
    const selects = within(dialog).getAllByRole("combobox");
    await waitFor(() => expect(within(selects[0]).queryByRole("option", { name: /Rahul Sharma/ })).not.toBeInTheDocument());
    expect(within(selects[0]).getByRole("option", { name: /Priya Kapoor/ })).toBeInTheDocument();
    await user.selectOptions(selects[0], "CUST-002");
    expect(within(selects[1]).queryByRole("option", { name: /DEV-1003/ })).not.toBeInTheDocument();
  });

  test("keeps service request form values and prevents duplicate POST after failure", async () => {
    const user = userEvent.setup();
    let rejectPost;
    post.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectPost = reject; }));
    renderServiceRequests();

    await screen.findByText("REQ-1024");
    await user.click(screen.getByRole("button", { name: "New Request" }));
    const dialog = screen.getByRole("dialog");
    const issueInput = within(dialog).getByPlaceholderText("e.g. Battery drains rapidly, Screen cracked, Keyboard keys sticking");
    await user.type(issueInput, "Preserve this request");
    await user.click(within(dialog).getByRole("button", { name: "Create Ticket" }));

    const pendingButton = within(dialog).getByRole("button", { name: "Creating..." });
    expect(pendingButton).toBeDisabled();
    await user.click(pendingButton);
    expect(post).toHaveBeenCalledTimes(1);

    rejectPost(new Error("Request save failed"));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Request save failed");
    expect(within(dialog).getByDisplayValue("Preserve this request")).toBeInTheDocument();
  });

  test("leaves service request Context unchanged when status PATCH fails", async () => {
    const user = userEvent.setup();
    patch.mockRejectedValueOnce(new Error("Status update failed"));
    renderServiceRequests();

    await screen.findByText("REQ-1024");
    const originalRequest = JSON.parse(screen.getByTestId("context-request").textContent);
    await user.click(screen.getAllByRole("button", { name: "View Ticket" })[0]);
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Resolved" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Status update failed");
    const contextRequest = JSON.parse(screen.getByTestId("context-request").textContent);
    expect(contextRequest).toEqual(originalRequest);
  });

  test("displays error banner with retry when API fetch fails", async () => {
    const user = userEvent.setup();
    let hasFailed = false;
    get.mockImplementation(async (endpoint) => {
      if (endpoint === "/serviceRequests" && !hasFailed) {
        hasFailed = true;
        throw new Error("Server offline");
      }
      return apiData[endpoint] || [];
    });

    renderServiceRequests();

    expect(await screen.findByRole("alert")).toHaveTextContent("Server offline");

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("REQ-1024")).toBeInTheDocument();
  });
});
