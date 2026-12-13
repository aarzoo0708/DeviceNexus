import { jest } from "@jest/globals";
import { MemoryRouter } from "react-router";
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
const { default: Warranty } = await import("./Warranty");

const apiData = {
  "/customers": initialCustomers,
  "/devices": initialDevices,
  "/followUps": initialFollowUps,
  "/interactions": initialInteractions,
  "/serviceRequests": initialServiceRequests,
  "/warranties": initialWarranties,
};

function WarrantyContextProbe() {
  const { warranties } = useAppData();
  return <output data-testid="context-warranty">{JSON.stringify(warranties.find((entry) => entry.id === "WAR-501"))}</output>;
}

function renderWarranty() {
  return render(
    <DataProvider>
      <WarrantyContextProbe />
      <MemoryRouter>
        <Warranty />
      </MemoryRouter>
    </DataProvider>
  );
}

describe("Warranty page", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    get.mockImplementation(async (endpoint) => apiData[endpoint] || []);
  });

  test("renders warranty records from JSON Server", async () => {
    renderWarranty();

    expect(await screen.findByText("WAR-501")).toBeInTheDocument();
    expect(screen.getByText("AppleCare+ Enterprise")).toBeInTheDocument();
  });

  test("registers a new warranty via POST API", async () => {
    const user = userEvent.setup();
    post.mockImplementation(async (_endpoint, payload) => ({
      ...payload,
      id: "WAR-999",
    }));

    renderWarranty();

    await user.click(await screen.findByRole("button", { name: /Register Warranty/i }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Register Warranty" }));

    expect(post).toHaveBeenCalledWith(
      "/warranties",
      expect.objectContaining({
        warrantyType: "OEM Limited 1-Year",
        provider: "Official Manufacturer Care",
      })
    );
    expect(await screen.findByText("WAR-999")).toBeInTheDocument();
  });

  test("keeps warranty form values and prevents duplicate POST after failure", async () => {
    const user = userEvent.setup();
    let rejectPost;
    post.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectPost = reject; }));
    renderWarranty();

    await user.click(await screen.findByRole("button", { name: /Register Warranty/i }));
    const dialog = screen.getByRole("dialog");
    const providerInput = within(dialog).getByPlaceholderText("e.g. Official Manufacturer Care");
    const coverageInput = within(dialog).getByPlaceholderText("Describe terms, repair coverage, parts covered...");
    await user.clear(providerInput);
    await user.type(providerInput, "Preserved Warranty Provider");
    await user.clear(coverageInput);
    await user.type(coverageInput, "Preserved coverage details.");
    await user.click(within(dialog).getByRole("button", { name: "Register Warranty" }));

    const pendingButton = within(dialog).getByRole("button", { name: "Registering..." });
    expect(pendingButton).toBeDisabled();
    await user.click(pendingButton);
    expect(post).toHaveBeenCalledTimes(1);

    rejectPost(new Error("Warranty save failed"));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Warranty save failed");
    expect(within(dialog).getByDisplayValue("Preserved Warranty Provider")).toBeInTheDocument();
    expect(within(dialog).getByDisplayValue("Preserved coverage details.")).toBeInTheDocument();
  });

  test("syncs server-returned warranty fields into shared context after extension", async () => {
    const user = userEvent.setup();
    const original = initialWarranties.find((entry) => entry.id === "WAR-501");
    patch.mockResolvedValueOnce({
      ...original,
      expiryDate: "15 Jan 2028",
      status: "Active",
      serverNote: "Updated by API",
    });
    renderWarranty();

    await user.click((await screen.findAllByRole("button", { name: "View Policy" }))[0]);
    await user.click(screen.getByRole("button", { name: /Extend 1 Year/ }));

    await waitFor(() => expect(JSON.parse(screen.getByTestId("context-warranty").textContent)).toMatchObject({
      expiryDate: "15 Jan 2028",
      serverNote: "Updated by API",
      customerId: original.customerId,
    }));
  });
});
