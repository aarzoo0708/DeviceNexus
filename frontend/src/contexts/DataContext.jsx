import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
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
  notifications: ["devicenexus_notifications", []],
};

const collectionEndpoints = {
  customers: "/customers",
  devices: "/devices",
  serviceRequests: "/serviceRequests",
  warranties: "/warranties",
  interactions: "/interactions",
  followUps: "/followUps",
  notifications: "/notifications",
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

function mergePendingChanges(serverItems, changes) {
  const merged = [...serverItems];
  for (const [id, change] of changes) {
    const index = merged.findIndex((item) => String(item.id) === id);
    if (change.deleted) {
      if (index !== -1) merged.splice(index, 1);
    } else if (change.added) {
      if (index === -1) merged.unshift(change.item);
      else merged[index] = { ...merged[index], ...change.item };
    } else if (index !== -1) {
      merged[index] = { ...merged[index], ...change.fields };
    } else {
      merged.unshift({ ...change.base, id, ...change.fields });
    }
  }
  return merged;
}

function recordChanges(before, after, changes) {
  const beforeById = new Map(before.map((item) => [String(item.id), item]));
  const afterById = new Map(after.map((item) => [String(item.id), item]));

  for (const [id, item] of beforeById) {
    if (!afterById.has(id)) {
      changes.set(id, { deleted: true });
    } else if (changes.get(id)?.added) {
      changes.set(id, { added: true, item: afterById.get(id) });
    } else {
      const fields = { ...(changes.get(id)?.fields || {}) };
      for (const [key, value] of Object.entries(afterById.get(id))) {
        if (JSON.stringify(value) !== JSON.stringify(item[key])) fields[key] = value;
      }
      if (Object.keys(fields).length) changes.set(id, { base: changes.get(id)?.base || item, fields });
    }
  }

  for (const [id, item] of afterById) {
    if (!beforeById.has(id)) changes.set(id, { added: true, item });
  }
}

export function DataProvider({ children }) {
  const [data, setData] = useState(() => Object.fromEntries(
    Object.entries(collections).map(([name, [key, seed]]) => [name, loadCollection(key, seed)])
  ));
  const [collectionStatus, setCollectionStatus] = useState(() =>
    Object.fromEntries(Object.keys(collectionEndpoints).map((name) => [name, { status: "loading", error: "" }]))
  );
  const collectionStatusRef = useRef(collectionStatus);
  const pendingChangesRef = useRef(Object.fromEntries(
    Object.keys(collectionEndpoints).map((name) => [name, new Map()])
  ));

  const setStatus = useCallback((name, status, error = "") => {
    const nextStatus = { status, error };
    collectionStatusRef.current = { ...collectionStatusRef.current, [name]: nextStatus };
    setCollectionStatus((current) => ({ ...current, [name]: nextStatus }));
  }, []);

  const loadCollectionFromServer = useCallback(async (name, endpoint, signal) => {
    setStatus(name, "loading");
    try {
      const items = await get(endpoint, signal ? { signal } : {});
      if (!Array.isArray(items)) throw new Error(`The ${name} response was not a list.`);
      if (signal?.aborted) return;
      const mergedItems = mergePendingChanges(items, pendingChangesRef.current[name]);
      setData((current) => ({ ...current, [name]: mergedItems }));
      pendingChangesRef.current[name].clear();
      setStatus(name, "loaded");
    } catch (err) {
      if (signal?.aborted || err?.name === "CanceledError" || err?.name === "AbortError") return;
      setStatus(name, "error", err.message || `Failed to load ${name} from the server.`);
    }
  }, [setStatus]);

  useEffect(() => {
    const controller = new AbortController();
    Object.entries(collectionEndpoints).forEach(([name, endpoint]) => {
      loadCollectionFromServer(name, endpoint, controller.signal);
    });

    return () => controller.abort();
  }, [loadCollectionFromServer]);

  useEffect(() => {
    try {
      Object.entries(collections).forEach(([name, [key]]) => {
        localStorage.setItem(key, JSON.stringify(data[name]));
      });
    } catch (err) {
      console.error("Failed to save state to localStorage:", err);
    }
  }, [data]);

  const update = (name, updater) => setData((current) => {
    const nextItems = updater(current[name]);
    if (collectionStatusRef.current[name]?.status !== "loaded") {
      recordChanges(current[name], nextItems, pendingChangesRef.current[name]);
    }
    return { ...current, [name]: nextItems };
  });

  const actions = {
    replaceCollection: (name, itemsOrUpdater) => update(name, (items) =>
      typeof itemsOrUpdater === "function" ? itemsOrUpdater(items) : itemsOrUpdater
    ),
    loadCustomers: (items) => {
      update("customers", () => items);
      setStatus("customers", "loaded");
    },
    addCustomer: (item) => update("customers", (list) => [item, ...list]),
    updateCustomer: (item) => update("customers", (list) => list.map((entry) => entry.id === item.id ? { ...entry, ...item } : entry)),
    archiveCustomer: (item) => update("customers", (list) => list.map((entry) => String(entry.id) === String(item.id) ? { ...entry, ...item } : entry)),
    addDevice: (item) => update("devices", (list) => [item, ...list]),
    updateDevice: (item) => update("devices", (list) => list.map((entry) => entry.id === item.id ? { ...entry, ...item } : entry)),
    archiveDevice: (item) => update("devices", (list) => list.map((entry) => String(entry.id) === String(item.id) ? { ...entry, ...item } : entry)),
    retireDevice: (device) => update("devices", (list) => list.map((entry) => entry.id === device.id ? { ...entry, ...device } : entry)),
    addServiceRequest: (item) => update("serviceRequests", (list) => [item, ...list]),
    updateServiceRequest: (item) => update("serviceRequests", (list) => list.map((entry) =>
      entry.id === item.id ? { ...entry, ...item } : entry
    )),
    addWarranty: (item) => update("warranties", (list) => [item, ...list]),
    extendWarranty: (warranty) => update("warranties", (list) => list.map((entry) =>
      entry.id === warranty.id ? { ...entry, ...warranty } : entry
    )),
    addInteraction: (item) => update("interactions", (list) => [item, ...list]),
    addFollowUp: (item) => update("followUps", (list) => [item, ...list]),
    completeFollowUp: (followUp) => update("followUps", (list) => list.map((entry) =>
      entry.id === followUp.id ? { ...entry, ...followUp } : entry
    )),
    rescheduleFollowUp: (followUp) => update("followUps", (list) => list.map((entry) =>
      entry.id === followUp.id ? { ...entry, ...followUp } : entry
    )),
    deleteFollowUp: (id) => update("followUps", (list) => list.filter((entry) => entry.id !== id)),
  };

  const retryCollection = (name) => loadCollectionFromServer(name, collectionEndpoints[name]);
  const customersLoaded = collectionStatus.customers.status === "loaded";

  return <DataContext.Provider value={{ ...data, customersLoaded, collectionStatus, retryCollection, actions }}>{children}</DataContext.Provider>;
}

export function useAppData() {
  const value = useContext(DataContext);
  if (!value) throw new Error("useAppData must be used within DataProvider");
  return value;
}
