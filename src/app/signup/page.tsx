"use client";

import { useState } from "react";
import Link from "next/link";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Signup failed.");
        return;
      }

      setMessage("Account created successfully! You can now log in.");

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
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
          <h1 className="text-2xl font-bold mb-2">Create your account</h1>

          <p className="text-gray-400 text-sm mb-7">
            Get started with your ShipTrack workspace.
          </p>

          <form onSubmit={handleSignup} className="space-y-5">
            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                minLength={2}
                maxLength={100}
                className="w-full bg-[#090D18] border border-[#30364A] rounded-lg px-4 py-3 text-white outline-none focus:border-[#805BFF]"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                maxLength={255}
                className="w-full bg-[#090D18] border border-[#30364A] rounded-lg px-4 py-3 text-white outline-none focus:border-[#805BFF]"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
                minLength={8}
                maxLength={72}
                className="w-full bg-[#090D18] border border-[#30364A] rounded-lg px-4 py-3 text-white outline-none focus:border-[#805BFF]"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Confirm Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter password again"
                required
                minLength={8}
                maxLength={72}
                className="w-full bg-[#090D18] border border-[#30364A] rounded-lg px-4 py-3 text-white outline-none focus:border-[#805BFF]"
              />
            </div>

            {message && (
              <p
                role="status"
                aria-live="polite"
                className="text-sm text-[#B9A7FF]"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#7047EB] hover:bg-[#805BFF] disabled:opacity-60 rounded-lg py-3 font-semibold transition-colors"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[#A58BFF] hover:text-white font-semibold"
            >
              Login
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6">
          © 2026 ShipTrack. All rights reserved.
        </p>
      </div>
    </main>
  );
}
