import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthFlow } from "../src/components/AuthFlow";
import { ThemeToggle } from "../src/components/ThemeToggle";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background p-6">
      <View className="mb-4 flex flex-row items-center justify-end">
        <ThemeToggle />
      </View>
      <AuthFlow />
    </SafeAreaView>
  );
}
