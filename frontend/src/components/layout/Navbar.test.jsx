import { MemoryRouter } from "react-router";
import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.unstable_mockModule("../../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
  del: jest.fn(),
}));

const { get } = await import("../../services/api");
const { DataProvider } = await import("../../contexts/DataContext");
const { AuthProvider } = await import("../../contexts/AuthContext");
const { default: Navbar } = await import("./Navbar");
const { default: NotificationDropdown } = await import("./NotificationDropdown");

const sampleNotifications = [
  {
    id: "notif-1",
    title: "New Service Request",
    message: "REQ-1023 (Dell XPS 15): Battery draining rapidly within 2 hours — status is 'New'.",
    time: "17 Aug 2026",
    unread: true,
    type: "request",
    path: "/service-requests?request=REQ-1023",
  },
  {
    id: "notif-5",
    title: "Service Request Update",
    message: "REQ-1024 (DEV-1001): Keyboard not working — status is 'In Progress' (Sameer Verma).",
    time: "17 Aug 2026, 02:15 PM",
    unread: false,
    type: "request",
    path: "/service-requests?request=REQ-1024",
  },
  {
    id: "notif-3",
    title: "Warranty Policy Active",
    message: 'WAR-501 for MacBook Pro 16" (DEV-1001) expires on 15 Jan 2027.',
    time: "16 Aug 2026",
    unread: true,
    type: "warranty",
    path: "/warranty?policy=WAR-501",
  },
  {
    id: "notif-2",
    title: "Registered Device Record",
    message: "ThinkPad X1 Carbon (DEV-1006, S/N PF-4A9011X) — Active Laptop.",
    time: "01 Mar 2024",
    unread: true,
    type: "device",
    path: "/devices?device=DEV-1006",
  },
];

function renderNavbar() {
  return render(
    <AuthProvider>
      <DataProvider>
        <MemoryRouter>
          <Navbar onToggleSidebar={jest.fn()} />
        </MemoryRouter>
      </DataProvider>
    </AuthProvider>
  );
}

describe("Navbar Notifications", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    get.mockResolvedValue(sampleNotifications);
  });

  test("opens the notification dropdown", async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole("button", { name: "Notifications" }));

    expect(await screen.findByRole("heading", { name: "Notifications" })).toBeInTheDocument();
  });

  test("displays fetched notification items correctly", async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole("button", { name: "Notifications" }));

    expect(await screen.findByText("New Service Request")).toBeInTheDocument();
    expect(screen.getByText("Service Request Update")).toBeInTheDocument();
    expect(screen.getByText("Warranty Policy Active")).toBeInTheDocument();
    expect(screen.getByText("Registered Device Record")).toBeInTheDocument();
    expect(screen.getByText("3 new")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith(
      "/notifications",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  test("opens a notification with the keyboard", async () => {
    const user = userEvent.setup();
    const onNotificationClick = jest.fn();
    render(
      <NotificationDropdown
        notifications={sampleNotifications}
        unreadCount={3}
        onNotificationClick={onNotificationClick}
        onDismissNotification={jest.fn()}
      />
    );

    const notificationButton = screen.getByRole("button", {
      name: "Open notification: New Service Request",
    });
    notificationButton.focus();
    await user.keyboard("{Enter}");

    expect(onNotificationClick).toHaveBeenCalledWith("notif-1");
  });
});
