"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AuthForm from "./AuthForm";
import api from "@/lib/api";
import Link from "next/link";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post("/api/users/login", form);

      const token =
        res.data?.token ??
        res.data?.accessToken ??
        res.data?.access_token ??
        res.data?.authToken ??
        res.data?.data?.token;

      if (token) {
        // ✅ Save token and user (if available)
        localStorage.setItem("token", token);
        if (res.data?.user) localStorage.setItem("user", JSON.stringify(res.data.user));

        // ✅ Notify Navbar or other components
        window.dispatchEvent(new Event("user-updated"));

        // ✅ Redirect to dashboard
        router.replace("/dashboard");
        return;
      }

      // Handle unexpected success response
      setError(res.data?.message || "Invalid response from server");
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        setError(axiosErr.response?.data?.message || "Login failed");
      } else {
        setError("Login failed");
      }
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-[400px] m-auto">
      <AuthForm title="Sign in" error={error}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm mt-10">Email</label>
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              type="email"
              className="w-full mt-1 p-2 border rounded"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm">Password</label>
            <input
              name="password"
              value={form.password}
              onChange={handleChange}
              type="password"
              className="w-full mt-1 p-2 border rounded"
              placeholder="••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="text-center mt-5 text-sm text-gray-700">
          Don’t have an account?{" "}
          <Link href="/auth/register" className="font-bold text-blue-700">
            Register
          </Link>
        </p>
      </AuthForm>
    </div>
  );
}
