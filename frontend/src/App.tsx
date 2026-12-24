import {
  useQuery,
  useQueryClient
} from "@tanstack/react-query";

import Login from "@/components/Login";
import Dashboard from "@/pages/Dashboard";

interface User {
  id: string;
  name: string;
  email: string;
}

async function getSession(): Promise<User | null> {
  const response = await fetch("/api/auth/me", {
    credentials: "include",
    cache: "no-store"
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to check session");
  }

  const data = await response.json();

  return data.user;
}

export default function App() {
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ["session"],
    queryFn: getSession,
    retry: false,
    refetchInterval: 60000,
    refetchOnWindowFocus: true
  });

  async function handleLogin() {
    queryClient.removeQueries({
      queryKey: ["equipment"]
    });

    await queryClient.invalidateQueries({
      queryKey: ["session"]
    });
  }

  async function handleLogout() {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include"
    });

    if (!response.ok) {
      throw new Error("Logout failed");
    }

    await queryClient.cancelQueries({
      queryKey: ["session"]
    });

    queryClient.setQueryData(["session"], null);

    queryClient.removeQueries({
      queryKey: ["equipment"]
    });
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p>Unable to connect to the server.</p>

        <button
          className="rounded-md border px-4 py-2"
          onClick={() => refetch()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Dashboard
      userName={user.name}
      onLogout={handleLogout}
    />
  );
}