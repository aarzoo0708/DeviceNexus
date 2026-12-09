import { MemoryRouter, Route, Routes } from "react-router";
import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataProvider, useAppData } from "../contexts/DataContext";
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
const { default: CustomerDetails } = await import("./CustomerDetails");

function CustomerCount() {
  const { customers } = useAppData();
  return (
    <>
      <span data-testid="customer-count">{customers.length}</span>
      <span data-testid="first-customer-name">{customers[0]?.name}</span>
    </>
  );
}

function CustomerRoutes() {
  return (
    <>
      <Routes>
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/add" element={<AddCustomer />} />
      </Routes>
      <CustomerCount />
    </>
  );
}

async function fillCustomerForm(user) {
  await user.type(screen.getByLabelText("Full Name *"), "Taylor Newperson");
  await user.type(screen.getByLabelText("Email Address *"), "taylor.newperson@example.com");
  await user.type(screen.getByLabelText("Phone Number *"), "9876501234");
  await user.type(screen.getByLabelText("Address *"), "123 College Road");
}

describe("Customers page", () => {
  beforeEach(() => {
    localStorage.removeItem("devicenexus_customers");
    get.mockClear();
    post.mockReset();
    put.mockReset();
    del.mockReset();
    get.mockResolvedValue(initialCustomers);
    post.mockImplementation(async (_endpoint, customer) => ({ ...customer, id: 101 }));
    put.mockImplementation(async (_endpoint, customer) => customer);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("renders successfully", async () => {
    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByRole("button", { name: "Add Customer" })).toBeInTheDocument();
  });

  test("displays the Customers heading", async () => {
    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByRole("heading", { name: "Customers" })).toBeInTheDocument();
  });

  test("fetches and displays customers from the API", async () => {
    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/customers", expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  test("searches customers with numeric IDs without throwing", async () => {
    const user = userEvent.setup();
    get.mockResolvedValueOnce([{ ...initialCustomers[0], id: 101 }]);

    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    const search = screen.getByRole("textbox", { name: /search by customer/i });
    await user.type(search, "101");

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.queryByText("Priya Kapoor")).not.toBeInTheDocument();
  });

  test("searches customers with string IDs", async () => {
    const user = userEvent.setup();

    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: /search by customer/i }), "CUST-001");

    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.queryByText("Priya Kapoor")).not.toBeInTheDocument();
  });

  test("continues searching by customer name and email", async () => {
    const user = userEvent.setup();

    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    const search = screen.getByRole("textbox", { name: /search by customer/i });
    await user.type(search, "Rahul");
    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.queryByText("Priya Kapoor")).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, "rahul@example.com");
    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.queryByText("Priya Kapoor")).not.toBeInTheDocument();
  });

  test("shows an error and retries when the API request fails", async () => {
    const user = userEvent.setup();
    get.mockRejectedValueOnce(new Error("Server unavailable"));

    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Rahul Sharma")).toBeInTheDocument();
    expect(get).toHaveBeenCalledTimes(2);
  });

  test("shows the empty state when the API returns no customers", async () => {
    get.mockResolvedValueOnce([]);

    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(await screen.findByText("No customers found.")).toBeInTheDocument();
  });

  test("opens the Add Customer form", async () => {
    const user = userEvent.setup();

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers"]}>
          <CustomerRoutes />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    expect(screen.getByLabelText("Full Name *")).toBeInTheDocument();
  });

  test("adds a customer with valid details", async () => {
    const user = userEvent.setup();

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers"]}>
          <CustomerRoutes />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Customer" }));
    await fillCustomerForm(user);
    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    expect(await screen.findByText("Taylor Newperson")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/customers", expect.objectContaining({
      name: "Taylor Newperson",
      email: "taylor.newperson@example.com",
    }));
    expect(screen.getByTestId("customer-count")).toHaveTextContent("6");
  });

  test("keeps the form open and does not update Context when POST fails", async () => {
    const user = userEvent.setup();
    post.mockRejectedValueOnce(new Error("Server unavailable"));

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers"]}>
          <CustomerRoutes />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(await screen.findByRole("button", { name: "Add Customer" }));
    await fillCustomerForm(user);
    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable");
    expect(screen.getByLabelText("Full Name *")).toHaveValue("Taylor Newperson");
    expect(screen.getByTestId("customer-count")).toHaveTextContent("5");
    expect(screen.queryByText("Taylor Newperson")).not.toBeInTheDocument();
  });

  test("updates an existing customer with the server response", async () => {
    const user = userEvent.setup();
    const updatedCustomer = { ...initialCustomers[0], name: "Rahul Sharma Updated" };
    put.mockResolvedValueOnce(updatedCustomer);

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers/CUST-001"]}>
          <Routes>
            <Route path="/customers/:id" element={<CustomerDetails />} />
          </Routes>
          <CustomerCount />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(screen.getByRole("button", { name: "Edit Customer" }));
    const nameInput = screen.getByLabelText("Full Name *");
    await user.clear(nameInput);
    await user.type(nameInput, "Rahul Sharma Updated");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByRole("heading", { name: "Rahul Sharma Updated" })).toBeInTheDocument();
    expect(put).toHaveBeenCalledWith("/customers/CUST-001", expect.objectContaining({
      id: "CUST-001",
      name: "Rahul Sharma Updated",
    }));
    expect(screen.getByTestId("first-customer-name")).toHaveTextContent("Rahul Sharma Updated");
  });

  test("keeps the edit form open and Context unchanged when PUT fails", async () => {
    const user = userEvent.setup();
    put.mockRejectedValueOnce(new Error("Update failed"));

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers/CUST-001"]}>
          <Routes>
            <Route path="/customers/:id" element={<CustomerDetails />} />
          </Routes>
          <CustomerCount />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(screen.getByRole("button", { name: "Edit Customer" }));
    const nameInput = screen.getByLabelText("Full Name *");
    await user.clear(nameInput);
    await user.type(nameInput, "Rahul Sharma Updated");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Update failed");
    expect(screen.getByLabelText("Full Name *")).toHaveValue("Rahul Sharma Updated");
    expect(screen.getByTestId("first-customer-name")).toHaveTextContent("Rahul Sharma");
    expect(screen.getByRole("heading", { name: "Rahul Sharma" })).toBeInTheDocument();
  });

  test("deletes a customer after confirmation and removes it from the list", async () => {
    const user = userEvent.setup();
    jest.spyOn(window, "confirm").mockReturnValue(true);
    del.mockResolvedValueOnce(null);
    get.mockResolvedValueOnce(initialCustomers.slice(1));

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers/CUST-001"]}>
          <Routes>
            <Route path="/customers/:id" element={<CustomerDetails />} />
            <Route path="/customers" element={<Customers />} />
          </Routes>
          <CustomerCount />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(screen.getByRole("button", { name: "Delete Customer" }));

    expect(window.confirm).toHaveBeenCalledWith("Are you sure you want to delete customer CUST-001?");
    expect(del).toHaveBeenCalledWith("/customers/CUST-001");
    expect(await screen.findByText("Priya Kapoor")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Rahul Sharma" })).not.toBeInTheDocument();
    expect(screen.getByTestId("customer-count")).toHaveTextContent("4");
  });

  test("keeps the customer when DELETE fails", async () => {
    const user = userEvent.setup();
    jest.spyOn(window, "confirm").mockReturnValue(true);
    del.mockRejectedValueOnce(new Error("Delete failed"));

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers/CUST-001"]}>
          <Routes>
            <Route path="/customers/:id" element={<CustomerDetails />} />
          </Routes>
          <CustomerCount />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(screen.getByRole("button", { name: "Delete Customer" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Delete failed");
    expect(screen.getByRole("heading", { name: "Rahul Sharma" })).toBeInTheDocument();
    expect(screen.getByTestId("customer-count")).toHaveTextContent("5");
  });

  test("does not send DELETE when confirmation is canceled", async () => {
    const user = userEvent.setup();
    jest.spyOn(window, "confirm").mockReturnValue(false);

    render(
      <DataProvider>
        <MemoryRouter initialEntries={["/customers/CUST-001"]}>
          <Routes>
            <Route path="/customers/:id" element={<CustomerDetails />} />
          </Routes>
          <CustomerCount />
        </MemoryRouter>
      </DataProvider>
    );

    await user.click(screen.getByRole("button", { name: "Delete Customer" }));

    expect(del).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Rahul Sharma" })).toBeInTheDocument();
    expect(screen.getByTestId("customer-count")).toHaveTextContent("5");
  });

  test("shows validation errors when required fields are empty", async () => {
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

    await user.click(screen.getByRole("button", { name: "Add Customer" }));
    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    expect(screen.getByText("Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(screen.getByText("Enter 7-15 digits, with an optional + country code.")).toBeInTheDocument();
    expect(screen.getByText("Address is required.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Add Customer" })).toBeInTheDocument();
  });
});
