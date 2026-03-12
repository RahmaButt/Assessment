import { useTheme } from "../theme.jsx";

export default function ThemeSwitcher() {
  const { mode, toggleTheme } = useTheme();

  return (
    <button type="button" className="ghost-btn theme-switcher" onClick={toggleTheme}>
      {mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    </button>
  );
}
