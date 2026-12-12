import { jest } from "@jest/globals";
import { MemoryRouter, Route, Routes } from "react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

const { get, post } = await import("../services/api");
const { AuthProvider } = await import("../contexts/AuthContext");
const { default: Login } = await import("./Login");

const DEMO_USER = {
  id: "USR-001",
  name: "Alex Morgan",
  role: "Service Manager",
  email: "alex.morgan@devicenexus.io",
  password: "demo123",
  phone: "9876543210",
  department: "Technical Operations",
};

function renderLogin(initialEntry = "/login") {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<h1>Dashboard Workspace</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("Login page", () => {
  beforeEach(() => {
    localStorage.removeItem("devicenexus_user");
    get.mockReset();
    post.mockReset();
  });

  test("signs in successfully with valid credentials and redirects to dashboard", async () => {
    const user = userEvent.setup();
    get.mockResolvedValueOnce([DEMO_USER]);

    renderLogin();

    await user.type(screen.getByLabelText("Email Address"), "alex.morgan@devicenexus.io");
    await user.type(screen.getByLabelText("Password"), "demo123");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("heading", { name: "Dashboard Workspace" })).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/users?email=alex.morgan%40devicenexus.io");

    const stored = JSON.parse(localStorage.getItem("devicenexus_user"));
    expect(stored.email).toBe("alex.morgan@devicenexus.io");
    expect(stored.password).toBeUndefined();
  });

  test("shows an error alert when login credentials are invalid", async () => {
    const user = userEvent.setup();
    get.mockResolvedValueOnce([DEMO_USER]);

    renderLogin();

    await user.type(screen.getByLabelText("Email Address"), "alex.morgan@devicenexus.io");
    await user.type(screen.getByLabelText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password.");
    expect(screen.queryByRole("heading", { name: "Dashboard Workspace" })).not.toBeInTheDocument();
  });

  test("shows validation messages when submitted empty", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
  });

  test("creates a new account in Create Account mode", async () => {
    const user = userEvent.setup();
    get.mockResolvedValueOnce([]);
    post.mockResolvedValueOnce({
      id: "USR-099",
      name: "Riya Sharma",
      role: "Service Executive",
      email: "riya@example.com",
      password: "password123",
    });

    renderLogin();

    await user.click(screen.getByRole("tab", { name: "Create Account" }));
    await user.type(screen.getByLabelText("Full Name"), "Riya Sharma");
    await user.type(screen.getByLabelText("Email Address"), "riya@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByRole("heading", { name: "Dashboard Workspace" })).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith(
      "/users",
      expect.objectContaining({
        name: "Riya Sharma",
        email: "riya@example.com",
      })
    );
  });
});
