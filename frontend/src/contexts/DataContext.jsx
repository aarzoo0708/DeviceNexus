import { createContext, useContext, useEffect, useState } from "react";
import { get } from "../services/api";
import {
  initialCustomers,
  initialDevices,
  initialServiceRequests,
  initialWarranties,
  initialInteractions,
  initialFollowUps,
} from "../data/initialData";

const DataContext = createContext(null);

const collections = {
  customers: ["devicenexus_customers", initialCustomers],
  devices: ["devicenexus_devices", initialDevices],
  serviceRequests: ["devicenexus_requests", initialServiceRequests],
  warranties: ["devicenexus_warranties", initialWarranties],
  interactions: ["devicenexus_interactions", initialInteractions],
  followUps: ["devicenexus_followups", initialFollowUps],
};

const collectionEndpoints = {
  customers: "/customers",
  devices: "/devices",
  serviceRequests: "/serviceRequests",
  warranties: "/warranties",
  interactions: "/interactions",
  followUps: "/followUps",
};

function loadCollection(key, seed) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && Array.isArray(parsed.items)) return parsed.items;
    }
  } catch (err) {
    console.error(`Failed to load ${key} from storage:`, err);
  }
  return seed;
}

export function DataProvider({ children }) {
  const [data, setData] = useState(() => Object.fromEntries(
    Object.entries(collections).map(([name, [key, seed]]) => [name, loadCollection(key, seed)])
  ));
  const [customersLoaded, setCustomersLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const initialData = data;

    Object.entries(collectionEndpoints).forEach(async ([name, endpoint]) => {
      try {
        const items = await get(endpoint, { signal: controller.signal });
        if (controller.signal.aborted || !Array.isArray(items)) return;

        setData((current) => current[name] === initialData[name]
          ? { ...current, [name]: items }
          : current);
        if (name === "customers") setCustomersLoaded(true);
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(`Failed to load ${name} from the server:`, err);
        }
      }
    });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    try {
      Object.entries(collections).forEach(([name, [key]]) => {
        localStorage.setItem(key, JSON.stringify(data[name]));
      });
    } catch (err) {
      console.error("Failed to save state to localStorage:", err);
    }
  }, [data]);

  const update = (name, updater) => setData((current) => ({
    ...current,
    [name]: updater(current[name]),
  }));

  const actions = {
    loadCustomers: (items) => {
      update("customers", () => items);
      setCustomersLoaded(true);
    },
    addCustomer: (item) => update("customers", (list) => [item, ...list]),
    updateCustomer: (item) => update("customers", (list) => list.map((entry) => entry.id === item.id ? { ...entry, ...item } : entry)),
    deleteCustomer: (id) => update("customers", (list) => list.filter((entry) => String(entry.id) !== String(id))),
    addDevice: (item) => update("devices", (list) => [item, ...list]),
    updateDevice: (item) => update("devices", (list) => list.map((entry) => entry.id === item.id ? { ...entry, ...item } : entry)),
    deleteDevice: (id) => update("devices", (list) => list.filter((entry) => entry.id !== id)),
    retireDevice: (id) => update("devices", (list) => list.map((entry) => entry.id === id ? { ...entry, status: "Retired" } : entry)),
    addServiceRequest: (item) => update("serviceRequests", (list) => [item, ...list]),
    updateServiceRequestStatus: ({ id, status }) => update("serviceRequests", (list) => list.map((entry) => {
      if (entry.id !== id) return entry;
      const now = new Date();
      const date = `${now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}, ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
      return { ...entry, status, timeline: [...(entry.timeline || []), { step: status, date, note: `Status updated to '${status}' by staff member` }] };
    })),
    addWarranty: (item) => update("warranties", (list) => [item, ...list]),
    extendWarranty: ({ id, additionalYears = 1 }) => update("warranties", (list) => list.map((entry) => {
      if (entry.id !== id) return entry;
      const expiry = new Date(entry.expiryDate);
      expiry.setFullYear(expiry.getFullYear() + additionalYears);
      return { ...entry, expiryDate: expiry.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }), status: "Active", daysRemaining: (entry.daysRemaining || 0) + additionalYears * 365 };
    })),
    addInteraction: (item) => update("interactions", (list) => [item, ...list]),
    addFollowUp: (item) => update("followUps", (list) => [item, ...list]),
    completeFollowUp: ({ id, completionNotes }) => update("followUps", (list) => list.map((entry) => {
      if (entry.id !== id) return entry;
      const now = new Date();
      const completedAt = `${now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}, ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
      return { ...entry, status: "Completed", completedAt, completionNotes: completionNotes || "Marked as completed by staff." };
    })),
    rescheduleFollowUp: ({ id, newDate, newTime, reason }) => update("followUps", (list) => list.map((entry) => {
      if (entry.id !== id) return entry;
      const notes = reason ? (entry.notes ? `${entry.notes}\n[Rescheduled to ${newDate} ${newTime || ""}: ${reason}]` : `[Rescheduled to ${newDate} ${newTime || ""}: ${reason}]`) : entry.notes;
      return { ...entry, dueDate: newDate, ...(newTime ? { dueTime: newTime } : {}), status: "Upcoming", completedAt: null, notes };
    })),
    deleteFollowUp: (id) => update("followUps", (list) => list.filter((entry) => entry.id !== id)),
    resetAllDemoData: () => {
      Object.values(collections).forEach(([key]) => localStorage.removeItem(key));
      setData(Object.fromEntries(Object.entries(collections).map(([name, [, seed]]) => [name, [...seed]])));
    },
  };

  return <DataContext.Provider value={{ ...data, customersLoaded, actions }}>{children}</DataContext.Provider>;
}

export function useAppData() {
  const value = useContext(DataContext);
  if (!value) throw new Error("useAppData must be used within DataProvider");
  return value;
}
