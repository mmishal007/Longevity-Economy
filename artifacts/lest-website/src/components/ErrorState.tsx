import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="pb-card p-8 flex flex-col items-center gap-4 text-center max-w-md mx-auto" style={{ borderColor: "var(--error-color)" }}>
      <AlertCircle className="w-9 h-9" style={{ color: "var(--error-color)" }} />
      <div>
        <p className="font-extrabold text-lg">Failed to load data</p>
        <p className="text-sm mt-1" style={{ color: "var(--grey)" }}>{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="pb-btn pb-btn-blue" data-testid="button-retry">
          <RefreshCw className="w-4 h-4" />
          Try again
        </button>
      )}
    </div>
  );
}
