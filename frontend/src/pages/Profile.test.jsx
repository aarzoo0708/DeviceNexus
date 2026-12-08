import { render, screen } from "@testing-library/react";
import Profile from "./Profile";
import { AuthProvider } from "../contexts/AuthContext";

describe("Profile page", () => {
  test("renders successfully", () => {
    render(
      <AuthProvider>
        <Profile />
      </AuthProvider>
    );

    expect(screen.getByText("Edit Profile")).toBeInTheDocument();
  });

  test("displays the User Profile heading", () => {
    render(
      <AuthProvider>
        <Profile />
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "User Profile" })).toBeInTheDocument();
  });
});
