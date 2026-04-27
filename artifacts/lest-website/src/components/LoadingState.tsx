export default function LoadingState({ message = "Loading data..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div
        className="w-9 h-9 rounded-full border-2 animate-spin"
        style={{
          borderColor: "rgba(52, 211, 100, 0.15)",
          borderTopColor: "hsl(142, 65%, 50%)",
        }}
      />
      <p className="text-sm font-medium" style={{ color: "hsl(142, 50%, 50%)" }}>
        {message}
      </p>
    </div>
  );
}
