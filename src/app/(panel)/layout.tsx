"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/useAuth";

import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

function PanelContent({
  children,
}: {
  children: ReactNode;
}) {
  const { usuario, loading, error } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">

        <div className="rounded-lg border bg-white p-8 text-center">

          <p className="text-sm text-red-600">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded bg-[#047857] px-4 py-2 text-sm text-white"
          >
            Reintentar
          </button>

        </div>

      </main>
    );
  }

  if (loading || !usuario) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F6F7F9]">

        <LoaderCircle
          size={35}
          className="animate-spin text-emerald-700"
        />

      </main>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F6F7F9] text-[14px] text-[#334155]"
      style={{
        fontFamily: '"Segoe UI", Arial, sans-serif',
      }}
    >

      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggle={() => setCollapsed(!collapsed)}
        onClose={() => setMobileOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all
        ${
          collapsed
            ? "lg:ml-[65px]"
            : "lg:ml-[220px]"
        }`}
      >

        <Navbar
          onOpenMenu={() => setMobileOpen(true)}
        />

        <main className="flex-1 p-5 lg:p-6">
          {children}
        </main>

        <Footer />

      </div>

    </div>
  );
}

export default function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthProvider>

      <PanelContent>
        {children}
      </PanelContent>

    </AuthProvider>
  );
}