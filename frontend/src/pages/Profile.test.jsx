import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

const { default: Profile } = await import("./Profile");
const { AuthProvider } = await import("../contexts/AuthContext");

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

  test("updates the profile name", async () => {
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <Profile />
      </AuthProvider>
    );

    await user.click(screen.getByRole("button", { name: "Edit Profile" }));

    const nameInput = screen.getByDisplayValue("Alex Morgan");
    await user.clear(nameInput);
    await user.type(nameInput, "Jordan Morgan");

    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(screen.getByRole("heading", { name: "Jordan Morgan" })).toBeInTheDocument();
  });
});
