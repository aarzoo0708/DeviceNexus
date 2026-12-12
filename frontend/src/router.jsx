import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/common/ProtectedRoute/ProtectedRoute";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Customers = lazy(() => import("./pages/Customers"));
const AddCustomer = lazy(() => import("./pages/AddCustomer"));
const CustomerDetails = lazy(() => import("./pages/CustomerDetails"));
const Devices = lazy(() => import("./pages/Devices"));
const ServiceRequests = lazy(() => import("./pages/ServiceRequests"));
const Warranty = lazy(() => import("./pages/Warranty"));
const Interactions = lazy(() => import("./pages/Interactions"));
const FollowUps = lazy(() => import("./pages/FollowUps"));
const Settings = lazy(() => import("./pages/Settings"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

function withSuspense(LazyPage) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[40vh] flex items-center justify-center text-sm font-medium text-text-secondary">
          Loading page...
        </div>
      }
    >
      <LazyPage />
    </Suspense>
  );
}

const router = createBrowserRouter([
  {
    path: "/login",
    element: withSuspense(Login),
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),

    // Every page below shares the sidebar and navbar from AppLayout.
    children: [
      { index: true, element: withSuspense(Dashboard) },
      { path: "customers", element: withSuspense(Customers) },
      { path: "customers/add", element: withSuspense(AddCustomer) },
      { path: "customers/:id", element: withSuspense(CustomerDetails) },
      { path: "devices", element: withSuspense(Devices) },
      { path: "service-requests", element: withSuspense(ServiceRequests) },
      { path: "warranty", element: withSuspense(Warranty) },
      { path: "interactions", element: withSuspense(Interactions) },
      { path: "follow-ups", element: withSuspense(FollowUps) },
      { path: "settings", element: withSuspense(Settings) },
      { path: "profile", element: withSuspense(Profile) },
    ],
  },

  {
    path: "*",
    element: withSuspense(NotFound),
  },
]);

export default router;
