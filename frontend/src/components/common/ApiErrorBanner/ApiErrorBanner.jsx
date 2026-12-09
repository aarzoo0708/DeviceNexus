import { FiAlertCircle } from "react-icons/fi";

function ApiErrorBanner({ message, onRetry }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-medium flex items-center justify-between gap-3"
    >
      <span className="flex items-center gap-2">
        <FiAlertCircle size={16} className="shrink-0" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-2.5 py-1 rounded-lg border border-rose-300 dark:border-rose-700 bg-white dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-200 font-semibold transition-colors cursor-pointer shrink-0"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export default ApiErrorBanner;
