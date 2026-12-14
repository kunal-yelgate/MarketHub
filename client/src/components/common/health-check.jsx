
"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

async function getBackendHealth() {
  const response = await api.get("/health");
  return response.data;
}

export default function HealthCheck() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["backend-health"],
    queryFn: getBackendHealth,
  });

  if (isLoading) {
    return <p>Checking backend connection...</p>;
  }

  if (isError) {
    return <p>Backend connection failed. Check the Express server.</p>;
  }

  return (
    <div className="rounded-xl border p-4">
      <h2 className="font-semibold">Backend Connection</h2>
      <p>{data.message}</p>
      <p>API: {data.data.api}</p>
      <p>Database: {data.data.database}</p>
    </div>
  );
}
