import { jest } from "@jest/globals";
import { MemoryRouter } from "react-router";
import { useEffect, useRef } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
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
const { default: FollowUps } = await import("./FollowUps");

const apiData = {
  "/customers": initialCustomers,
  "/devices": initialDevices,
  "/followUps": initialFollowUps,
  "/interactions": initialInteractions,
  "/serviceRequests": initialServiceRequests,
  "/warranties": initialWarranties,
};

function CustomerContextProbe({ customers }) {
  const { customers: contextCustomers, actions } = useAppData();
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    actions.loadCustomers(customers);
  }, [actions, customers]);
  return <span data-testid="context-customers">{contextCustomers.map((customer) => customer.name).join(", ")}</span>;
}

function FollowUpContextProbe() {
  const { followUps } = useAppData();
  return <output data-testid="context-follow-up">{JSON.stringify(followUps.find((item) => item.id === "FLP-201"))}</output>;
}

function renderFollowUps(customers = initialCustomers) {
  return render(
    <DataProvider>
      <CustomerContextProbe customers={customers} />
      <FollowUpContextProbe />
      <MemoryRouter>
        <FollowUps />
      </MemoryRouter>
    </DataProvider>
  );
}

describe("FollowUps page", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    get.mockImplementation(async (endpoint) => apiData[endpoint] || []);
    post.mockImplementation(async (_endpoint, item) => item);
  });

  test("renders follow-up list from JSON Server", async () => {
    renderFollowUps();

    expect(
      await screen.findByText("Keyboard Replacement Diagnostic & Quote Callback")
    ).toBeInTheDocument();
    expect(screen.getByText("FLP-201")).toBeInTheDocument();
  });

  test("reschedules a follow-up via PATCH API", async () => {
    const user = userEvent.setup();
    const target = initialFollowUps[0];
    patch.mockResolvedValueOnce({
      ...target,
      status: "Upcoming",
      dueDate: "2026-12-20",
      notes: "Server-returned notes",
      serverMarker: "saved",
    });

    renderFollowUps();

    await screen.findByText("FLP-201");
    const rescheduleButtons = screen.getAllByTitle("Reschedule");
    await user.click(rescheduleButtons[0]);

    await user.click(screen.getByRole("button", { name: "Customer requested callback later" }));
    await user.click(screen.getByRole("button", { name: "Confirm Reschedule" }));

    expect(patch).toHaveBeenCalledWith(
      "/followUps/FLP-201",
      expect.objectContaining({ status: "Upcoming" })
    );
    expect(JSON.parse(screen.getByTestId("context-follow-up").textContent)).toMatchObject({
      dueDate: "2026-12-20",
      notes: "Server-returned notes",
      serverMarker: "saved",
      customerId: target.customerId,
    });
  });

  test("syncs server-returned completion fields into shared context", async () => {
    const user = userEvent.setup();
    const target = initialFollowUps[0];
    patch.mockResolvedValueOnce({
      ...target,
      status: "Completed",
      completedAt: "13 Dec 2026, 10:00 AM",
      serverMarker: "completed-by-server",
    });
    renderFollowUps();

    await screen.findByText(target.id);
    const cardTitle = await screen.findByText(target.subject);
    const card = cardTitle.closest("div.panel");
    await user.click(within(card).getByRole("button", { name: /Done/ }));

    await waitFor(() => expect(JSON.parse(screen.getByTestId("context-follow-up").textContent)).toMatchObject({
        status: "Completed",
        completedAt: "13 Dec 2026, 10:00 AM",
        serverMarker: "completed-by-server",
        customerId: target.customerId,
      }));
  });

  test("filters service requests and interactions by the selected customer", async () => {
    const user = userEvent.setup();
    renderFollowUps();

    await screen.findByText("FLP-201");
    await user.click(screen.getByRole("button", { name: "Schedule Follow-up" }));
    const dialog = screen.getByRole("dialog");
    const selects = within(dialog).getAllByRole("combobox");

    await user.selectOptions(selects[0], "CUST-002");
    let relatedOptions = within(selects[2]).getAllByRole("option").map((option) => option.value);
    expect(relatedOptions).toContain("REQ-1023");
    expect(relatedOptions).not.toContain("REQ-1024");

    await user.selectOptions(selects[1], "Interaction");
    const interactionSelect = within(dialog).getAllByRole("combobox")[2];
    relatedOptions = within(interactionSelect).getAllByRole("option").map((option) => option.value);
    expect(relatedOptions).toContain("INT-1002");
    expect(relatedOptions).toContain("INT-1006");
    expect(relatedOptions).not.toContain("INT-1001");
  });

  test("shows no unrelated records when the selected customer has none", async () => {
    const user = userEvent.setup();
    const isolatedCustomer = {
      id: "CUST-999",
      name: "Isolated Customer",
      email: "isolated@example.com",
      phone: "9876500000",
    };
    renderFollowUps([isolatedCustomer]);

    await screen.findByText("FLP-201");
    await user.click(screen.getByRole("button", { name: "Schedule Follow-up" }));
    const dialog = screen.getByRole("dialog");
    const selects = within(dialog).getAllByRole("combobox");
    expect(within(dialog).getByRole("status")).toHaveTextContent("No related records available");
    expect(within(selects[2]).queryByRole("option", { name: /REQ-/ })).not.toBeInTheDocument();

    await user.selectOptions(selects[1], "Interaction");
    expect(within(dialog).getByRole("status")).toHaveTextContent("No related records available");
    const interactionSelect = within(dialog).getAllByRole("combobox")[2];
    expect(within(interactionSelect).queryByRole("option", { name: /INT-/ })).not.toBeInTheDocument();
  });

  test("submits a follow-up with the selected customer's ID", async () => {
    const user = userEvent.setup();
    renderFollowUps();

    await screen.findByText("FLP-201");
    await user.click(screen.getByRole("button", { name: "Schedule Follow-up" }));
    const dialog = screen.getByRole("dialog");
    const selects = within(dialog).getAllByRole("combobox");
    await user.selectOptions(selects[0], "CUST-002");
    await user.type(
      within(dialog).getByPlaceholderText("e.g. Discuss battery replacement quote, Warranty renewal callback..."),
      "Call about repair"
    );
    await user.type(
      within(dialog).getByPlaceholderText("What needs to be discussed or confirmed during this follow-up?"),
      "Discuss the service request update."
    );
    await user.click(within(dialog).getByRole("button", { name: "Schedule Follow-up" }));

    expect(post).toHaveBeenCalledWith("/followUps", expect.objectContaining({
      customerId: "CUST-002",
    }));
  });

  test("keeps follow-up form values and prevents duplicate POST after failure", async () => {
    const user = userEvent.setup();
    let rejectPost;
    post.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectPost = reject; }));
    renderFollowUps();

    await screen.findByText("FLP-201");
    await user.click(screen.getByRole("button", { name: "Schedule Follow-up" }));
    const dialog = screen.getByRole("dialog");
    const subject = within(dialog).getByPlaceholderText("e.g. Discuss battery replacement quote, Warranty renewal callback...");
    const notes = within(dialog).getByPlaceholderText("What needs to be discussed or confirmed during this follow-up?");
    await user.type(subject, "Preserve this callback");
    await user.type(notes, "Keep these follow-up notes.");
    await user.click(within(dialog).getByRole("button", { name: "Schedule Follow-up" }));

    const pendingButton = within(dialog).getByRole("button", { name: "Scheduling..." });
    expect(pendingButton).toBeDisabled();
    await user.click(pendingButton);
    expect(post).toHaveBeenCalledTimes(1);

    rejectPost(new Error("Follow-up save failed"));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Follow-up save failed");
    expect(within(dialog).getByDisplayValue("Preserve this callback")).toBeInTheDocument();
    expect(within(dialog).getByDisplayValue("Keep these follow-up notes.")).toBeInTheDocument();
  });
});
