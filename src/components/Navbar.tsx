"use client";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function Navbar() {
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement | null>(null);

  // ✅ Function to load user from localStorage or API
  async function loadUser() {
    const stored = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (stored) {
      try {
        setUser(JSON.parse(stored));
        return;
      } catch {}
    }

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    try {
      const res = await api.get("/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data;
      const profile = { name: data?.name || data?.username || "", email: data?.email || "" };
      setUser(profile);
      localStorage.setItem("user", JSON.stringify(profile));
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
    }
  }

  useEffect(() => {
    loadUser();

    // ✅ Listen for "user-updated" custom event from login
    const handleUserUpdated = () => loadUser();
    window.addEventListener("user-updated", handleUserUpdated);

    // ✅ Also handle browser storage updates (in case multiple tabs)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "user" || e.key === "token") loadUser();
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("user-updated", handleUserUpdated);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  function getInitials(name?: string) {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setOpen(false);
    router.push("/auth/login");
  }

  return (
    <div className="flex justify-between py-5 items-center shadow-sm w-full">
      <div className="container m-auto flex justify-between items-center">
        <Link href="/" className="font-bold text-3xl">
          Sardar IT
        </Link>

        <div ref={ref} className="relative">
          {!user ? (
            <div className="border p-2 rounded">
              <Link href="/auth/login">Login</Link>
            </div>
          ) : (
            <>
              <button
                onClick={() => setOpen((s) => !s)}
                className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold"
                aria-haspopup="true"
                aria-expanded={open}
              >
                {getInitials(user.name) || user.email?.[0]?.toUpperCase() || "U"}
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-56 bg-white border rounded shadow-lg z-50">
                  <div className="p-4 border-b">
                    <div className="font-semibold">{user.name || "Unnamed"}</div>
                    <div className="text-sm text-gray-600">{user.email || "No email"}</div>
                  </div>
                  <div className="p-3">
                    <button
                      onClick={handleLogout}
                      className="w-full py-2 px-3 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
