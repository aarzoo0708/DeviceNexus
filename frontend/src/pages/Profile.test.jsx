import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";

jest.unstable_mockModule("../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
}));

const { get } = await import("../services/api");
const { AuthProvider } = await import("../contexts/AuthContext");
const { default: Profile } = await import("./Profile");

const user = {
  id: "USR-001",
  name: "Alex Morgan",
  role: "Service Manager",
  email: "alex.morgan@devicenexus.io",
  phone: "9876543210",
  department: "Technical Operations",
  isLoggedIn: true,
};

function renderProfile() {
  localStorage.setItem("devicenexus_user", JSON.stringify(user));
  get.mockResolvedValue(user);

  return render(
    <AuthProvider>
      <Profile />
    </AuthProvider>
  );
}

describe("Profile page", () => {
  it("renders successfully", async () => {
    renderProfile();

    expect(await screen.findByRole("heading", { name: "Alex Morgan" })).toBeInTheDocument();
  });

  it("displays the user's name and email", async () => {
    renderProfile();

    expect((await screen.findAllByText("Alex Morgan")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("alex.morgan@devicenexus.io")).length).toBeGreaterThan(0);
  });
});
