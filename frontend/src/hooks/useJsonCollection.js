import { useCallback, useState } from "react";
import { useAppData } from "../contexts/DataContext";

/**
 * Fetches and manages a JSON Server collection with loading, error, and retry state.
 * @param {string} endpoint - Relative JSON Server collection path (e.g. "/serviceRequests").
 * @param {string} resourceLabel - Human-readable label for fallback error messages.
 */
export function useJsonCollection(endpoint, _resourceLabel) {
  const data = useAppData();
  const { actions, retryCollection, collectionStatus } = data;
  const [mutationError, setMutationError] = useState("");
  const collectionNames = {
    "/serviceRequests": "serviceRequests",
    "/warranties": "warranties",
    "/followUps": "followUps",
    "/notifications": "notifications",
  };
  const name = collectionNames[endpoint];
  if (!name) throw new Error(`Unsupported shared collection endpoint: ${endpoint}`);

  const setItems = useCallback((itemsOrUpdater) => {
    actions.replaceCollection(name, itemsOrUpdater);
  }, [actions, name]);
  const retry = useCallback(() => retryCollection(name), [retryCollection, name]);

  return {
    items: data[name],
    setItems,
    isLoading: collectionStatus[name].status === "loading",
    errorMsg: mutationError || collectionStatus[name].error,
    setErrorMsg: setMutationError,
    retry,
  };
}
