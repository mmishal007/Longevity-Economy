import { Moon, Sun } from "lucide-react";

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  testId: string;
}

export default function ThemeToggle({ isDark, onToggle, testId }: ThemeToggleProps) {
  const label = `Switch to ${isDark ? "light" : "dark"} mode`;

  return (
    <button
      type="button"
      className="pb-theme-toggle"
      onClick={onToggle}
      aria-label={label}
      title={label}
      data-testid={testId}
    >
      {isDark ? <Sun className="w-5 h-5" aria-hidden="true" /> : <Moon className="w-5 h-5" aria-hidden="true" />}
    </button>
  );
}
