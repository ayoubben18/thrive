import { Button } from "@thrive/ui/components/button";
import { useState } from "react";

type Theme = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next === "dark");
    setTheme(next);
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={toggle}>
      {theme === "light" ? "Dark" : "Light"}
    </Button>
  );
}
