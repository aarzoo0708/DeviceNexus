import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
}));

const { put } = await import("../services/api");
const { default: Profile } = await import("./Profile");
const { AuthProvider, useAuth } = await import("../contexts/AuthContext");

const testUser = {
  id: "USR-001",
  name: "Alex Morgan",
  role: "Service Manager",
  email: "alex.morgan@devicenexus.io",
  phone: "9876543210",
  department: "Technical Operations",
  isLoggedIn: true,
};

function SessionName() {
  const { user } = useAuth();
  return <span data-testid="session-name">{user?.name}</span>;
}

function ProfileWithSession() {
  return (
    <AuthProvider>
      <Profile />
      <SessionName />
    </AuthProvider>
  );
}

async function changeProfileName(user, name) {
  await user.click(screen.getByRole("button", { name: "Edit Profile" }));
  const nameInput = screen.getByDisplayValue("Alex Morgan");
  await user.clear(nameInput);
  await user.type(nameInput, name);
}

describe("Profile page", () => {
  beforeEach(() => {
    localStorage.setItem("devicenexus_user", JSON.stringify(testUser));
    put.mockReset();
    put.mockImplementation(async (_endpoint, profile) => profile);
  });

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

    expect(await screen.findByRole("heading", { name: "Jordan Morgan" })).toBeInTheDocument();
  });

  test("saves the profile to the existing user and updates the session", async () => {
    const user = userEvent.setup();
    put.mockResolvedValueOnce({ ...testUser, name: "Jordan Morgan" });

    render(<ProfileWithSession />);
    await changeProfileName(user, "Jordan Morgan");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByText("Profile updated successfully.")).toBeInTheDocument();
    expect(screen.getByTestId("session-name")).toHaveTextContent("Jordan Morgan");
    expect(put).toHaveBeenCalledWith("/users/USR-001", expect.objectContaining({
      id: "USR-001",
      name: "Jordan Morgan",
      phone: "9876543210",
      department: "Technical Operations",
    }));
  });

  test("does not send a password in the profile update request", async () => {
    const user = userEvent.setup();

    render(<ProfileWithSession />);
    await changeProfileName(user, "Jordan Morgan");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][1]).not.toHaveProperty("password");
  });

  test("keeps the edit form open and shows an error when PUT fails", async () => {
    const user = userEvent.setup();
    put.mockRejectedValueOnce(new Error("Profile update failed"));

    render(<ProfileWithSession />);
    await changeProfileName(user, "Jordan Morgan");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Profile update failed");
    expect(screen.getByDisplayValue("Jordan Morgan")).toBeInTheDocument();
  });

  test("leaves the session unchanged when PUT fails", async () => {
    const user = userEvent.setup();
    put.mockRejectedValueOnce(new Error("Profile update failed"));

    render(<ProfileWithSession />);
    await changeProfileName(user, "Jordan Morgan");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByTestId("session-name")).toHaveTextContent("Alex Morgan");
    expect(JSON.parse(localStorage.getItem("devicenexus_user")).name).toBe("Alex Morgan");
  });
});
