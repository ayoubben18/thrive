import { Alert, AlertDescription } from "@thrive/ui/components/alert";
import { Button } from "@thrive/ui/components/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@thrive/ui/components/card";
import { Input } from "@thrive/ui/components/input";
import { Label } from "@thrive/ui/components/label";
import { type FormEvent, useState } from "react";
import { authClient } from "../lib/auth-client";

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
          <Button type="button" variant="outline" onClick={() => authClient.signOut()}>
            Log out
          </Button>
        </CardFooter>
      </Card>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const result =
      mode === "signup"
        ? await authClient.signUp.email({ email, password, name: email.split("@")[0] || email })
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
        <form id="auth-form" onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </form>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-2">
        <Button type="submit" form="auth-form">
          {mode === "signup" ? "Sign up" : "Log in"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setMode(mode === "signup" ? "login" : "signup")}
        >
          {mode === "signup" ? "Have an account? Log in" : "Need an account? Sign up"}
        </Button>
      </CardFooter>
    </Card>
  );
}
