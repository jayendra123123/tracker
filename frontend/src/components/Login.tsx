import { useState, useRef } from "react";
import type { FormEvent } from "react";

import {
  LogIn,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  onLogin: () => Promise<void>;
}

export default function Login({ onLogin }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(
          data?.message || "Login failed"
        );
      }

      await onLogin();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  function useDemoAccount() {
    setEmail("operator@eyerov.com");
    setPassword("Eyerov123!");
    setError("");
    passwordRef.current?.focus();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0b1220] to-[#102a43] p-4">

      <div className="w-full max-w-[540px] rounded-3xl bg-white p-6 shadow-2xl sm:p-9">

        {/* Header */}

        <div className="mb-7 flex items-center gap-4">

          <img
            src="/istockphoto.jpg"
            alt="EyeROV Equipment Tracker"
            className="h-13 w-13 shrink-0 rounded-xl object-contain"
          />

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              EyeROV Equipment Tracker
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Subsea equipment management
            </p>
          </div>

        </div>

        {/* Sign in heading */}

        <div className="mb-6 flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-slate-700">

          <LogIn size={18} />

          <span className="font-semibold">
            Operator Sign In
          </span>

        </div>

        {/* Login form */}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div className="space-y-2">

            <Label
              htmlFor="email"
              className="text-slate-700"
            >
              Email address
            </Label>

            <Input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="operator@eyerov.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="h-12 rounded-xl border-slate-300 bg-slate-50 px-4 text-base focus-visible:ring-sky-500"
            />

          </div>

          <div className="space-y-2">

            <Label
              htmlFor="password"
              className="text-slate-700"
            >
              Password
            </Label>

            <div className="relative">

              <Input
                ref={passwordRef}
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
                disabled={loading}
                className="h-12 rounded-xl border-slate-300 bg-slate-50 px-4 pr-12 text-base focus-visible:ring-sky-500"
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-800"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>

            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-xl bg-sky-600 text-base font-semibold text-white transition hover:bg-sky-700"
          >
            <Lock size={18} />

            {loading ? "Signing in..." : "Sign In"}

          </Button>

        </form>

        {/* Divider */}

        <div className="my-6 flex items-center gap-3">

          <div className="h-px flex-1 bg-slate-200" />

          <span className="text-sm text-slate-500">
            or
          </span>

          <div className="h-px flex-1 bg-slate-200" />

        </div>

        {/* Demo account */}

        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={useDemoAccount}
          className="h-12 w-full rounded-xl border-sky-200 bg-sky-50 text-base font-semibold text-sky-700 hover:bg-sky-100"
        >
          <ShieldCheck size={19} />

          Use Demo Account

        </Button>

      </div>

    </div>
  );
}