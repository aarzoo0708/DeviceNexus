import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider } from "../contexts/AuthContext";
import { DataProvider } from "../contexts/DataContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import Settings from "./Settings";

function renderSettings() {
  return render(
    <ThemeProvider>
      <DataProvider>
        <AuthProvider>
          <Settings />
        </AuthProvider>
      </DataProvider>
    </ThemeProvider>
  );
}

describe("Settings page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders Settings page sections", () => {
    renderSettings();

    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByText("Appearance & Theme")).toBeInTheDocument();
    expect(screen.getByText("Notification & Alert Preferences")).toBeInTheDocument();
  });

  test("changes application theme preference", async () => {
    const user = userEvent.setup();
    renderSettings();

    const themeSelect = screen.getByDisplayValue("Dark Mode (Default)");
    await user.selectOptions(themeSelect, "light");

    expect(themeSelect).toHaveValue("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem("devicenexus_theme")).toBe("light");
  });
});
