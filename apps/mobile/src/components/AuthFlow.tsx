import { CircleAlert } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { authClient } from "../lib/auth-client";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Text } from "./ui/text";

export function AuthFlow() {
  const { data } = authClient.useSession();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (data?.user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Logged in as {data.user.email}</CardTitle>
        </CardHeader>
        <CardFooter>
          <Button variant="outline" onPress={() => authClient.signOut()}>
            <Text>Log out</Text>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  async function handleSubmit() {
    setError(null);
    const result =
      mode === "signup"
        ? await authClient.signUp.email({
            email,
            password,
            name: email.split("@")[0] || email,
          })
        : await authClient.signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message ?? "Something went wrong");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "signup" ? "Create your account" : "Log in"}</CardTitle>
      </CardHeader>
      <CardContent>
        <View className="flex flex-col gap-3">
          <View className="flex flex-col gap-1.5">
            <Label nativeID="email-label">Email</Label>
            <Input
              aria-label="Email"
              aria-labelledby="email-label"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
          <View className="flex flex-col gap-1.5">
            <Label nativeID="password-label">Password</Label>
            <Input
              aria-label="Password"
              aria-labelledby="password-label"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
          {error ? (
            <Alert icon={CircleAlert} variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </View>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-2">
        <Button onPress={handleSubmit}>
          <Text>{mode === "signup" ? "Sign up" : "Log in"}</Text>
        </Button>
        <Button variant="ghost" onPress={() => setMode(mode === "signup" ? "login" : "signup")}>
          <Text>{mode === "signup" ? "Have an account? Log in" : "Need an account? Sign up"}</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}
