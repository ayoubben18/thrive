import { Button } from "@thrive/ui/components/button";
import { useState } from "react";
import { ApiHealth } from "./components/ApiHealth";
import { AuthFlow } from "./components/AuthFlow";
import { ThemeToggle } from "./components/ThemeToggle";

export function App() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  function toggleDir() {
    const next = dir === "ltr" ? "rtl" : "ltr";
    document.documentElement.dir = next;
    setDir(next);
  }

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 bg-background p-8 text-foreground">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Thrive</h1>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button type="button" variant="outline" size="sm" onClick={toggleDir}>
            {dir === "ltr" ? "RTL" : "LTR"}
          </Button>
        </div>
      </header>
      <ApiHealth />
      <AuthFlow />
    </main>
  );
}
