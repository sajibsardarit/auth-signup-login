// app/register/page.tsx
"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import AuthForm from "./AuthForm";

export default function RegisterPage() {
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const res = await api.post("/api/users/register", form);
            const token = res.data?.token ??
                res.data?.accessToken ??
                res.data?.access_token ??
                res.data?.authToken ??
                res.data?.data?.token;
            if (token) {
                localStorage.setItem("token", token);
                if (res.data?.user) localStorage.setItem("user", JSON.stringify(res.data.user));
                router.replace("/dashboard");
                return;
            }
            if (res.status === 201 || res.status === 200) {
                if (res.data?.user) localStorage.setItem("user", JSON.stringify(res.data.user));
                router.replace("/auth/login");
                return;
            } else {
                router.replace("/auth/login");
            }
        } catch (err: any) {
            setError(err?.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthForm title="Create an account" error={error}>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label className="block text-sm">Name</label>
                    <input name="name" value={form.name} onChange={handleChange}
                        className="w-full mt-1 p-2 border rounded" placeholder="Your name" required />
                </div>

                <div>
                    <label className="block text-sm">Email</label>
                    <input name="email" value={form.email} onChange={handleChange} type="email"
                        className="w-full mt-1 p-2 border rounded" placeholder="you@example.com" required />
                </div>

                <div>
                    <label className="block text-sm">Password</label>
                    <input name="password" value={form.password} onChange={handleChange} type="password"
                        className="w-full mt-1 p-2 border rounded" placeholder="••••••" required />
                </div>

                <button type="submit" disabled={loading}
                    className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60">
                    {loading ? "Creating..." : "Register"}
                </button>
            </form>
        </AuthForm>
    );
}
