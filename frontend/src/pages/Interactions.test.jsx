import { MemoryRouter } from "react-router";
import { jest } from "@jest/globals";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { initialCustomers, initialInteractions } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

const { get, post } = await import("../services/api");
const { DataProvider } = await import("../contexts/DataContext");
const { default: Interactions } = await import("./Interactions");

const apiData = {
  "/customers": initialCustomers,
  "/interactions": initialInteractions,
};

function renderInteractions() {
  return render(
    <DataProvider>
      <MemoryRouter>
        <Interactions />
      </MemoryRouter>
    </DataProvider>
  );
}

describe("Interactions page", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    post.mockReset();
    get.mockImplementation(async (endpoint) => apiData[endpoint] || []);
    post.mockImplementation(async (_endpoint, interaction) => interaction);
  });

  test("renders the interactions list from JSON Server", async () => {
    renderInteractions();

    expect(await screen.findByText("Keyboard replacement follow-up")).toBeInTheDocument();
    expect(screen.getByText("Device pickup confirmation")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith(
      "/interactions",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  test("logs a new interaction via POST API and updates the timeline", async () => {
    const user = userEvent.setup();
    renderInteractions();

    expect(await screen.findByText("Keyboard replacement follow-up")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Log Interaction/i }));
    const dialog = screen.getByRole("dialog");

    await user.type(
      within(dialog).getByPlaceholderText(
        "e.g. Repair status update, Quote discussion, Follow-up call"
      ),
      "Screen calibration confirmed"
    );
    await user.type(
      within(dialog).getByPlaceholderText(
        "Summarize what the customer said, agreed cost, next steps..."
      ),
      "Customer approved calibration timeline for Friday."
    );
    await user.click(within(dialog).getByRole("button", { name: "Save Log" }));

    expect(await screen.findByText("Screen calibration confirmed")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith(
      "/interactions",
      expect.objectContaining({
        id: "INT-1009",
        subject: "Screen calibration confirmed",
        notes: "Customer approved calibration timeline for Friday.",
        channel: "Phone Call",
      })
    );
  }, 30000);
});