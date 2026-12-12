import { jest } from "@jest/globals";
import { MemoryRouter } from "react-router";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataProvider } from "../contexts/DataContext";
import { initialServiceRequests } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
}));

const { get, post, patch } = await import("../services/api");
const { default: ServiceRequests } = await import("./ServiceRequests");

function renderServiceRequests() {
  return render(
    <DataProvider>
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
    get.mockResolvedValue(initialServiceRequests);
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
      timeline: [...target.timeline, { step: "Resolved", date: "Now", note: "Resolved" }],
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
  });

  test("displays error banner with retry when API fetch fails", async () => {
    const user = userEvent.setup();
    get.mockRejectedValueOnce(new Error("Server offline"));
    get.mockResolvedValueOnce(initialServiceRequests);

    renderServiceRequests();

    expect(await screen.findByRole("alert")).toHaveTextContent("Server offline");

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("REQ-1024")).toBeInTheDocument();
  });
});
