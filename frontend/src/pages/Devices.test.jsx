import { MemoryRouter } from "react-router";
import { jest } from "@jest/globals";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { initialCustomers, initialDevices, initialServiceRequests, initialWarranties, initialInteractions, initialFollowUps } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  del: jest.fn(),
}));

const { get, post, put, patch } = await import("../services/api");
const { DataProvider, useAppData } = await import("../contexts/DataContext");
const { default: Devices } = await import("./Devices");
const apiData = { "/customers": initialCustomers, "/devices": initialDevices, "/serviceRequests": initialServiceRequests, "/warranties": initialWarranties, "/interactions": initialInteractions, "/followUps": initialFollowUps };

function DeviceContextProbe() {
  const { devices } = useAppData();
  const device = devices.find((entry) => entry.id === "DEV-1004");
  const retiredDevice = devices.find((entry) => entry.id === "DEV-1001");
  return <>
    <output data-testid="archived-device-context">{JSON.stringify(device)}</output>
    <output data-testid="retired-device-context">{JSON.stringify(retiredDevice)}</output>
  </>;
}

function renderDevices() {
  return render(
    <DataProvider>
      <MemoryRouter>
        <DeviceContextProbe />
        <Devices />
      </MemoryRouter>
    </DataProvider>
  );
}

describe("Devices page", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    post.mockReset();
    put.mockReset();
    patch.mockReset();
    get.mockImplementation(async (endpoint) => apiData[endpoint] || []);
    post.mockImplementation(async (_endpoint, device) => device);
  });

  test("renders the devices list from JSON Server", async () => {
    renderDevices();

    expect(await screen.findByText('MacBook Pro 16"')).toBeInTheDocument();
    expect(screen.getByText("ThinkPad X1 Carbon")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith(
      "/devices",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  test("adds a new device via POST API and updates the list", async () => {
    const user = userEvent.setup();
    renderDevices();

    expect(await screen.findByText('MacBook Pro 16"')).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Register Device" }));
    const dialog = screen.getByRole("dialog");

    await user.type(
      within(dialog).getByPlaceholderText('e.g. MacBook Pro 14", ThinkPad T14, Galaxy S24'),
      "Surface Pro 9"
    );
    await user.type(
      within(dialog).getByPlaceholderText("e.g. M3 Pro 18GB RAM / 512GB SSD"),
      "i7 16GB / 512GB"
    );
    await user.type(
      within(dialog).getByPlaceholderText("e.g. C02FX390MD6R"),
      "SP9-998811"
    );
    await user.click(within(dialog).getByRole("button", { name: "Register Device" }));

    expect(await screen.findByText("Surface Pro 9")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith(
      "/devices",
      expect.objectContaining({
        id: "DEV-1009",
        name: "Surface Pro 9",
        model: "i7 16GB / 512GB",
        serialNumber: "SP9-998811",
      })
    );
  }, 15000);

  test("keeps the Add Device form open with entered values after POST fails", async () => {
    const user = userEvent.setup();
    let rejectPost;
    post.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectPost = reject; }));
    renderDevices();

    await screen.findByText('MacBook Pro 16"');
    await user.click(screen.getByRole("button", { name: "Register Device" }));
    const dialog = screen.getByRole("dialog");
    const nameInput = within(dialog).getByPlaceholderText('e.g. MacBook Pro 14", ThinkPad T14, Galaxy S24');
    const serialInput = within(dialog).getByPlaceholderText("e.g. C02FX390MD6R");
    await user.type(nameInput, "Preserved Device");
    await user.type(serialInput, "KEEP-DEVICE-001");
    await user.click(within(dialog).getByRole("button", { name: "Register Device" }));

    const pendingButton = within(dialog).getByRole("button", { name: "Registering..." });
    expect(pendingButton).toBeDisabled();
    await user.click(pendingButton);
    expect(post).toHaveBeenCalledTimes(1);

    rejectPost(new Error("Device registration failed"));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Device registration failed");
    expect(within(dialog).getByDisplayValue("Preserved Device")).toBeInTheDocument();
    expect(within(dialog).getByDisplayValue("KEEP-DEVICE-001")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  test("keeps the Edit Device form open with entered values after PUT fails", async () => {
    const user = userEvent.setup();
    let rejectPut;
    put.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectPut = reject; }));
    renderDevices();

    const row = (await screen.findByText('MacBook Pro 16"')).closest("tr");
    await user.click(within(row).getByTitle("Edit Device"));
    const dialog = screen.getByRole("dialog");
    const nameInput = within(dialog).getByDisplayValue('MacBook Pro 16"');
    await user.clear(nameInput);
    await user.type(nameInput, "Preserved Edit Name");
    await user.click(within(dialog).getByRole("button", { name: "Save Changes" }));

    const pendingButton = within(dialog).getByRole("button", { name: "Saving..." });
    expect(pendingButton).toBeDisabled();
    await user.click(pendingButton);
    expect(put).toHaveBeenCalledTimes(1);

    rejectPut(new Error("Device update failed"));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Device update failed");
    expect(within(dialog).getByDisplayValue("Preserved Edit Name")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  test("archives a device without removing its historical relationships", async () => {
    const user = userEvent.setup();
    window.confirm = jest.fn(() => true);
    const device = initialDevices.find((entry) => entry.id === "DEV-1004");
    patch.mockImplementationOnce(async (_endpoint, fields) => ({ ...device, ...fields }));
    renderDevices();

    const row = (await screen.findByText('iPad Pro 12.9"')).closest("tr");
    await user.click(within(row).getByTitle("Delete or Retire Device"));

    expect(window.confirm).toHaveBeenCalledWith(expect.stringMatching(/archive.*not be permanently deleted/i));
    expect(patch).toHaveBeenCalledWith("/devices/DEV-1004", expect.objectContaining({ archivedAt: expect.any(String) }));
    expect(await screen.findByText('iPad Pro 12.9"')).toBeInTheDocument();
    const savedDevice = JSON.parse(screen.getByTestId("archived-device-context").textContent);
    expect(savedDevice.archivedAt).toBeTruthy();
    expect(savedDevice.customerId).toBe(device.customerId);
  });

  test("leaves device state unchanged when archive PATCH fails", async () => {
    const user = userEvent.setup();
    window.confirm = jest.fn(() => true);
    patch.mockRejectedValueOnce(new Error("Archive failed"));
    renderDevices();
    const row = (await screen.findByText('iPad Pro 12.9"')).closest("tr");
    await user.click(within(row).getByTitle("Delete or Retire Device"));

    expect(await screen.findByRole("alert")).toHaveTextContent("Archive failed");
    expect(screen.getByText('iPad Pro 12.9"')).toBeInTheDocument();
    expect(JSON.parse(screen.getByTestId("archived-device-context").textContent)).toEqual(expect.objectContaining({ customerId: "CUST-002" }));
  });

  test("syncs the server response when retiring a device with an open request", async () => {
    const user = userEvent.setup();
    window.confirm = jest.fn(() => true);
    const device = initialDevices.find((entry) => entry.id === "DEV-1001");
    patch.mockResolvedValueOnce({ ...device, status: "Retired", serverMarker: "retired-by-server" });
    renderDevices();

    const row = (await screen.findByText('MacBook Pro 16"')).closest("tr");
    await user.click(within(row).getByTitle("Delete or Retire Device"));

    expect(patch).toHaveBeenCalledWith("/devices/DEV-1001", { status: "Retired" });
    expect(JSON.parse(screen.getByTestId("retired-device-context").textContent)).toMatchObject({
      status: "Retired",
      customerId: device.customerId,
      serverMarker: "retired-by-server",
    });
  });
});
