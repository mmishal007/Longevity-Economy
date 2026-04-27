import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div
        className="rounded-full p-4"
        style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)" }}
      >
        <AlertCircle className="w-7 h-7" style={{ color: "hsl(0, 72%, 60%)" }} />
      </div>
      <div className="text-center">
        <p className="font-medium text-sm" style={{ color: "hsl(0, 60%, 65%)" }}>
          Failed to load data
        </p>
        <p className="text-xs mt-1" style={{ color: "hsl(145, 10%, 45%)" }}>
          {message}
        </p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, hsl(142, 65%, 35%), hsl(160, 60%, 38%))",
            color: "white",
          }}
          data-testid="button-retry"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}
