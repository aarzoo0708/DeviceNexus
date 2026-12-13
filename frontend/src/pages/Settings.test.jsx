import { jest } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  del: jest.fn(),
}));

const api = await import("../services/api");
const { DataProvider, useAppData } = await import("../contexts/DataContext");
const { AuthProvider, useAuth } = await import("../contexts/AuthContext");
const { ThemeProvider } = await import("../contexts/ThemeContext");
const { default: Settings } = await import("./Settings");
const { initialCustomers, initialDevices, initialServiceRequests, initialWarranties, initialInteractions, initialFollowUps } = await import("../data/initialData");

const collectionData = {
  "/customers": initialCustomers,
  "/devices": initialDevices,
  "/serviceRequests": initialServiceRequests,
  "/warranties": initialWarranties,
  "/interactions": initialInteractions,
  "/followUps": initialFollowUps,
};

function StateProbe() {
  const data = useAppData();
  const { user } = useAuth();
  return (
    <output data-testid="application-state">
      {JSON.stringify({
        customers: data.customers.map(({ id }) => id),
        devices: data.devices.map(({ id }) => id),
        serviceRequests: data.serviceRequests.map(({ id }) => id),
        warranties: data.warranties.map(({ id }) => id),
        interactions: data.interactions.map(({ id }) => id),
        followUps: data.followUps.map(({ id }) => id),
        user: user?.id,
      })}
    </output>
  );
}

function renderSettings() {
  return render(
    <ThemeProvider>
      <DataProvider>
        <AuthProvider>
          <Settings />
          <StateProbe />
        </AuthProvider>
      </DataProvider>
    </ThemeProvider>
  );
}

describe("Settings page", () => {
  beforeEach(() => {
    localStorage.clear();
    api.get.mockReset();
    api.post.mockReset();
    api.put.mockReset();
    api.patch.mockReset();
    api.del.mockReset();
    api.get.mockImplementation(async (endpoint) => collectionData[endpoint] || []);
    localStorage.setItem("devicenexus_user", JSON.stringify({ id: "user-1", name: "Demo User", email: "demo@example.com", isLoggedIn: true }));
  });

  test("renders Settings page sections", () => {
    renderSettings();

    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByText("Appearance & Theme")).toBeInTheDocument();
    expect(screen.getByText("Notification & Alert Preferences")).toBeInTheDocument();
  });

  test("changes application theme preference", async () => {
    const user = userEvent.setup();
    renderSettings();

    const themeSelect = screen.getByDisplayValue("Dark Mode (Default)");
    await user.selectOptions(themeSelect, "light");

    expect(themeSelect).toHaveValue("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem("devicenexus_theme")).toBe("light");
  });

  test("reports that an unsafe reset was not run and preserves Context, cache, and session", async () => {
    const user = userEvent.setup();
    renderSettings();
    await waitFor(() => expect(screen.getByTestId("application-state").textContent).toContain('"user":"user-1"'));
    const stateBefore = screen.getByTestId("application-state").textContent;
    const cacheBefore = Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)]));

    await user.click(screen.getByRole("button", { name: "Reset Demo Data" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Demo data was not reset");
    expect(screen.getByRole("alert")).toHaveTextContent("no records, cached data, or signed-in user were changed");
    expect(screen.getByTestId("application-state").textContent).toBe(stateBefore);
    expect(Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)]))).toEqual(cacheBefore);
    expect(api.post).not.toHaveBeenCalled();
    expect(api.put).not.toHaveBeenCalled();
    expect(api.patch).not.toHaveBeenCalled();
    expect(api.del).not.toHaveBeenCalled();
  });

  test("keeps Context and the signed-in user unchanged when server collections are unavailable", async () => {
    const user = userEvent.setup();
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
    api.get.mockRejectedValue(new Error("JSON Server unavailable"));
    try {
      renderSettings();
      const stateBefore = screen.getByTestId("application-state").textContent;
      await user.click(screen.getByRole("button", { name: "Reset Demo Data" }));

      expect(await screen.findByRole("alert")).toHaveTextContent("Demo data was not reset");
      expect(screen.getByTestId("application-state").textContent).toBe(stateBefore);
      expect(JSON.parse(localStorage.getItem("devicenexus_user")).id).toBe("user-1");
      expect(api.post).not.toHaveBeenCalled();
      expect(api.put).not.toHaveBeenCalled();
      expect(api.patch).not.toHaveBeenCalled();
      expect(api.del).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });
});
