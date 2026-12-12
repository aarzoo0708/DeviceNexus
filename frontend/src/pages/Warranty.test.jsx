import { jest } from "@jest/globals";
import { MemoryRouter } from "react-router";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataProvider } from "../contexts/DataContext";
import { initialWarranties } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
}));

const { get, post, patch } = await import("../services/api");
const { default: Warranty } = await import("./Warranty");

function renderWarranty() {
  return render(
    <DataProvider>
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
    get.mockResolvedValue(initialWarranties);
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
});
