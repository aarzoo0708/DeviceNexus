function DataSyncNotice({ collectionStatus, retryCollection }) {
  const failedCollections = Object.entries(collectionStatus)
    .filter(([, state]) => state.status === "error");

  if (failedCollections.length === 0) return null;

  return (
    <div role="alert" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
      <p>Some data could not be synced. Showing saved or demo data for {failedCollections.map(([name, state]) => `${name} (${state.error})`).join(", ")}.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {failedCollections.map(([name]) => (
          <button key={name} type="button" className="rounded-lg border border-current px-3 py-1 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => retryCollection(name)}>
            Retry {name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default DataSyncNotice;
