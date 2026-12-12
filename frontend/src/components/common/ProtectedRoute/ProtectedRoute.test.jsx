import { MemoryRouter, Route, Routes } from "react-router";
import { render, screen } from "@testing-library/react";
import { AuthProvider } from "../../../contexts/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

const DEMO_SESSION = {
  id: "USR-001",
  name: "Alex Morgan",
  role: "Service Manager",
  email: "alex.morgan@devicenexus.io",
  isLoggedIn: true,
};

function renderWithRoutes(initialPath = "/service-requests") {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route
            path="/service-requests"
            element={
              <ProtectedRoute>
                <h1>Protected Service Requests</h1>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    localStorage.removeItem("devicenexus_user");
  });

  test("redirects unauthenticated users to /login", () => {
    renderWithRoutes("/service-requests");

    expect(screen.getByRole("heading", { name: "Login Page" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Protected Service Requests" })
    ).not.toBeInTheDocument();
  });

  test("allows authenticated users to access protected routes", () => {
    localStorage.setItem("devicenexus_user", JSON.stringify(DEMO_SESSION));

    renderWithRoutes("/service-requests");

    expect(
      screen.getByRole("heading", { name: "Protected Service Requests" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Login Page" })).not.toBeInTheDocument();
  });
});
