export default function LoadingState({ message = "Loading data..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div
        className="w-10 h-10 rounded-full border-4 border-green-200 animate-spin"
        style={{ borderTopColor: "hsl(142, 71%, 35%)" }}
      />
      <p className="text-green-600 text-sm font-medium">{message}</p>
    </div>
  );
}
