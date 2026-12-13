import { MemoryRouter } from "react-router";
import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { initialCustomers } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
}));

const { get } = await import("../services/api");
const { DataProvider } = await import("../contexts/DataContext");
const { default: Customers } = await import("./Customers");

function renderCustomers() {
  return render(
    <DataProvider>
      <MemoryRouter>
        <Customers />
      </MemoryRouter>
    </DataProvider>
  );
}

describe("Customers page", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockImplementation((endpoint) =>
      Promise.resolve(endpoint === "/customers" ? initialCustomers : [])
    );
  });

  it("renders successfully", async () => {
    renderCustomers();

    expect(await screen.findByRole("heading", { name: "Customers" })).toBeInTheDocument();
  });

  it("displays the customer list", async () => {
    renderCustomers();

    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    expect(await screen.findByText("Priya Kapoor")).toBeInTheDocument();
  });
});
