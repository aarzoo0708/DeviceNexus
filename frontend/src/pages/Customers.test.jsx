import { MemoryRouter, Route, Routes } from "react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Customers from "./Customers";
import AddCustomer from "./AddCustomer";
import { DataProvider } from "../contexts/DataContext";

describe("Customers page", () => {
  test("renders successfully", () => {
    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(screen.getByText("Add Customer")).toBeInTheDocument();
  });

  test("displays the Customers heading", () => {
    render(
      <DataProvider>
        <MemoryRouter>
          <Customers />
        </MemoryRouter>
      </DataProvider>
    );

    expect(screen.getByRole("heading", { name: "Customers" })).toBeInTheDocument();
  });

  test("opens the Add Customer form", async () => {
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

    expect(screen.getByLabelText("Full Name *")).toBeInTheDocument();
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

    await user.click(screen.getByRole("button", { name: "Add Customer" }));
    await user.type(screen.getByLabelText("Full Name *"), "Taylor Newperson");
    await user.type(screen.getByLabelText("Email Address *"), "taylor.newperson@example.com");
    await user.type(screen.getByLabelText("Phone Number *"), "9876501234");
    await user.type(screen.getByLabelText("Address *"), "123 College Road");
    await user.click(screen.getByRole("button", { name: "Add Customer" }));

    expect(screen.getByText("Taylor Newperson")).toBeInTheDocument();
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
