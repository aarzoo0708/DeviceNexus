import { MemoryRouter } from "react-router";
import { jest } from "@jest/globals";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { initialCustomers, initialDevices } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  del: jest.fn(),
}));

const { get, post } = await import("../services/api");
const { DataProvider } = await import("../contexts/DataContext");
const { default: Devices } = await import("./Devices");

const apiData = {
  "/customers": initialCustomers,
  "/devices": initialDevices,
};

function renderDevices() {
  return render(
    <DataProvider>
      <MemoryRouter>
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
});