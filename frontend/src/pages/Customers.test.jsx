import { MemoryRouter, Route, Routes } from "react-router";
import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataProvider } from "../contexts/DataContext";
import { initialCustomers } from "../data/initialData";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  del: jest.fn(),
}));

const { get, post, put, del } = await import("../services/api");
const { default: Customers } = await import("./Customers");
const { default: AddCustomer } = await import("./AddCustomer");

async function fillCustomerForm(user) {
  await user.type(screen.getByLabelText("Full Name *"), "Taylor Newperson");
  await user.type(screen.getByLabelText("Email Address *"), "taylor.newperson@example.com");
  await user.type(screen.getByLabelText("Phone Number *"), "9876501234");
  await user.type(screen.getByLabelText("Address *"), "123 College Road");
}

describe("Customers page", () => {
  beforeEach(() => {
    localStorage.removeItem("devicenexus_customers");
    get.mockReset();
    post.mockReset();
    put.mockReset();
    del.mockReset();
    get.mockResolvedValue(initialCustomers);
    post.mockImplementation(async (_endpoint, customer) => ({ ...customer, id: 101 }));
  });

  test("fetches and displays customers from the API", async () => {
    render(
      <DataProvider>
        <MemoryRouter><Customers /></MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    expect(await screen.findByText("Priya Kapoor")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/customers", expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  test("adds a customer with valid details", async () => {
    const user = userEvent.setup();
    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers"]}>
          <Routes>
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/add" element={<AddCustomer />} />
          </Routes>
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(await screen.findByRole("button", { name: "Add Customer" }));
    await fillCustomerForm(user);
    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    expect(await screen.findByText("Taylor Newperson")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/customers", expect.objectContaining({
      name: "Taylor Newperson",
      email: "taylor.newperson@example.com",
    }));
  });
});
