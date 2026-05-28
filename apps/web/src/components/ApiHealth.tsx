import { useQuery } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@thrive/ui/components/alert";
import { eden } from "../lib/eden";

export function ApiHealth() {
  const { data } = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const { data } = await eden.health.get();
      return data;
    },
  });

  return (
    <Alert>
      <AlertDescription>API: {data?.status ?? "…"}</AlertDescription>
    </Alert>
  );
}
