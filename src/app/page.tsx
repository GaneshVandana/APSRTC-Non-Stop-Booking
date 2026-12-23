"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { fetchApi } from "@/lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("username", email);
      formData.append("password", password);

      const data = await fetchApi("/auth/login", {
        method: "POST",
        body: formData,
      });

      localStorage.setItem("admin_token", data.access_token);
      if (data.user) {
        localStorage.setItem("admin_user", JSON.stringify(data.user));
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_center,var(--color-bg-secondary)_0%,var(--color-bg-primary)_100%)]">
      <div className="glass-panel w-full max-w-[420px] p-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white border border-gray-200 flex items-center justify-center mx-auto mb-4 shadow-lg p-2">
            <Image
              src="/APSRTC.png"
              alt="APSRTC Logo"
              width={50}
              height={50}
              className="object-contain"
              priority
            />
          </div>
          <h1 className="text-2xl font-black text-white mb-1 tracking-tight">APSRTC</h1>
          <p className="text-text-secondary text-sm">Admin Portal & Fleet Management</p>
        </div>

        {error && (
          <div className="bg-danger/10 text-danger p-3 rounded-lg mb-5 text-sm border border-danger/20">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm mb-2 text-text-secondary">Email</label>
            <input 
              type="email" 
              className="input-field" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="admin@example.com"
              required 
            />
          </div>
          <div>
            <label className="block text-sm mb-2 text-text-secondary">Password</label>
            <input 
              type="password" 
              className="input-field" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
              required 
            />
          </div>
          <button type="submit" className="btn-primary mt-2 p-3.5" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
