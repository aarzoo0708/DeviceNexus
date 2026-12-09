import { useState, useEffect, useCallback } from "react";
import { get } from "../services/api";

function isRequestCanceled(err) {
  return (
    err?.name === "AbortError" ||
    err?.name === "CanceledError" ||
    err?.code === "ERR_CANCELED"
  );
}

/**
 * Fetches and manages a JSON Server collection with loading, error, and retry state.
 * @param {string} endpoint - Relative JSON Server collection path (e.g. "/serviceRequests").
 * @param {string} resourceLabel - Human-readable label for fallback error messages.
 */
export function useJsonCollection(endpoint, resourceLabel) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const fetched = await get(endpoint, { signal: controller.signal });
        setItems(Array.isArray(fetched) ? fetched : []);
        setErrorMsg("");
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setErrorMsg(
          err.message || `Failed to load ${resourceLabel} from the server.`
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [endpoint, resourceLabel]);

  const retry = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const fetched = await get(endpoint);
      setItems(Array.isArray(fetched) ? fetched : []);
    } catch (err) {
      setErrorMsg(
        err.message || `Failed to load ${resourceLabel} from the server.`
      );
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, resourceLabel]);

  return { items, setItems, isLoading, errorMsg, setErrorMsg, retry };
}
