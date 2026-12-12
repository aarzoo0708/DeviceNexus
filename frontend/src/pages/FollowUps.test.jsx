import { jest } from "@jest/globals";
import { MemoryRouter } from "react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataProvider } from "../contexts/DataContext";
import { initialFollowUps } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
}));

const { get, post, patch } = await import("../services/api");
const { default: FollowUps } = await import("./FollowUps");

function renderFollowUps() {
  return render(
    <DataProvider>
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
    get.mockResolvedValue(initialFollowUps);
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
  });
});
