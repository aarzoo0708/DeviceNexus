import { jest } from "@jest/globals";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
}));

const { get, patch } = await import("../services/api");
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

describe("Profile page", () => {
  let storedUser;

  beforeEach(() => {
    localStorage.setItem("devicenexus_user", JSON.stringify(testUser));
    get.mockReset();
    patch.mockReset();
    storedUser = { ...testUser, password: "existing-password" };
    get.mockResolvedValue(storedUser);
  });

  test("fetches and displays the user profile", async () => {
    const serverUser = { ...testUser, name: "Server Name", email: "server@example.com" };
    get.mockResolvedValueOnce(serverUser);

    render(<AuthProvider><Profile /></AuthProvider>);

    expect(await screen.findByRole("heading", { name: "Server Name" })).toBeInTheDocument();
    expect(screen.getAllByText("server@example.com").length).toBeGreaterThan(0);
    expect(get).toHaveBeenCalledWith("/users/USR-001", expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  test("updates the profile name and displays the updated name", async () => {
    const user = userEvent.setup();
    let resolvePatch;
    const pendingPatch = new Promise((resolve) => {
      resolvePatch = resolve;
    });
    patch.mockImplementationOnce(async (_endpoint, profileFields) => {
      expect(profileFields).not.toHaveProperty("password");
      storedUser = { ...storedUser, ...profileFields };
      return pendingPatch;
    });

    render(<ProfileWithSession />);

    await user.click(await screen.findByRole("button", { name: "Edit Profile" }));
    const nameInput = screen.getByDisplayValue("Alex Morgan");
    await user.clear(nameInput);
    await user.type(nameInput, "Jordan Morgan");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(screen.getByTestId("session-name")).toHaveTextContent("Alex Morgan");
    expect(screen.getByRole("heading", { name: "Alex Morgan" })).toBeInTheDocument();

    await act(async () => {
      resolvePatch({ ...storedUser, id: testUser.id });
      await pendingPatch;
    });

    expect(await screen.findByRole("heading", { name: "Jordan Morgan" })).toBeInTheDocument();
    expect(screen.getByTestId("session-name")).toHaveTextContent("Jordan Morgan");
    expect(storedUser.password).toBe("existing-password");
    expect(screen.queryByText("existing-password")).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("devicenexus_user"))).not.toHaveProperty("password");
    expect(patch).toHaveBeenCalledWith("/users/USR-001", {
      name: "Jordan Morgan",
      email: "alex.morgan@devicenexus.io",
      role: "Service Manager",
      phone: "9876543210",
      department: "Technical Operations",
    });

    patch.mockRejectedValueOnce(new Error("Profile update failed"));
    await user.click(screen.getByRole("button", { name: "Edit Profile" }));
    const nextNameInput = screen.getByDisplayValue("Jordan Morgan");
    await user.clear(nextNameInput);
    await user.type(nextNameInput, "Casey Morgan");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Profile update failed");
    expect(screen.getByTestId("session-name")).toHaveTextContent("Jordan Morgan");
    expect(screen.getByRole("heading", { name: "Jordan Morgan" })).toBeInTheDocument();
    expect(screen.getByDisplayValue("Casey Morgan")).toBeInTheDocument();
    expect(storedUser.name).toBe("Jordan Morgan");
    expect(JSON.parse(localStorage.getItem("devicenexus_user")).name).toBe("Jordan Morgan");
  });
});
