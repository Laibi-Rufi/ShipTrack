"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#090B14] flex items-center justify-center px-5 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-3xl font-bold tracking-wide">
            <span className="text-[#8B6CFF]">Ship</span>Track
          </div>
          <p className="text-gray-400 mt-2 text-sm">
            Software Release & Incident Management
          </p>
        </div>

        <div className="bg-[#101421] border border-[#252A3A] rounded-2xl p-7 shadow-2xl">
          <h1 className="text-2xl font-bold mb-2">Welcome back</h1>

          <p className="text-gray-400 text-sm mb-7">
            Login to access your ShipTrack workspace.
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm mb-2 text-gray-300"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                maxLength={255}
                className="w-full bg-[#090D18] border border-[#30364A] rounded-lg px-4 py-3 text-white outline-none focus:border-[#805BFF]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm mb-2 text-gray-300"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                maxLength={72}
                className="w-full bg-[#090D18] border border-[#30364A] rounded-lg px-4 py-3 text-white outline-none focus:border-[#805BFF]"
              />
            </div>

            {message && (
              <p role="alert" className="text-sm text-red-400">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#7047EB] hover:bg-[#805BFF] disabled:opacity-60 rounded-lg py-3 font-semibold transition-colors"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            Don't have an account?{" "}
            <Link
              href="/signup"
              className="text-[#A58BFF] hover:text-white font-semibold"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
