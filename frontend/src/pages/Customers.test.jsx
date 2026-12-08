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
});
