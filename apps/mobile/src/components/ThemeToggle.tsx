import { useColorScheme } from "nativewind";
import { Platform } from "react-native";

import { Button } from "./ui/button";
import { Text } from "./ui/text";

export function ThemeToggle() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  function handlePress() {
    toggleColorScheme();
    // NativeWind v4 on Expo Web tracks colorScheme in JS but doesn't always
    // flip the `.dark` class on documentElement that our CSS vars in
    // packages/tokens key off of. Mirror the swap here on web; native targets
    // are unaffected (no documentElement, useColorScheme drives styles directly).
    if (Platform.OS === "web") {
      type DomShim = {
        document?: {
          documentElement: { classList: { toggle: (cls: string, force?: boolean) => void } };
        };
      };
      const root = (globalThis as DomShim).document?.documentElement;
      root?.classList.toggle("dark", !isDark);
    }
  }

  return (
    <Button variant="outline" size="sm" onPress={handlePress}>
      <Text>{isDark ? "Light" : "Dark"}</Text>
    </Button>
  );
}
