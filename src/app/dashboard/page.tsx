"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

interface User {
    id?: string;
    name?: string;
    email?: string;
    [key: string]: any;
}

const Page: React.FC = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

        if (!token) {
            router.replace("/auth/login");
            return;
        }

        api
            .get<User>("/api/users/me", {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then((res) => setUser(res.data))
            .catch((err) => {
                console.error("User fetch error:", err);
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                router.replace("/auth/login");
            })
            .finally(() => setLoading(false));
    }, [router]);

    if (loading) return <div>Loading...</div>;

    return (
        <div className="p-6 text-center">
            <h1 className="text-2xl font-semibold">
                Welcome {user?.name || user?.email || "User"} 👋
            </h1>
            <p className="mt-4 text-gray-600">Welcome to the Magic World ✨</p>
        </div>
    );
};

export default Page;
