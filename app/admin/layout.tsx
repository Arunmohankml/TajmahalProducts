"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  Package,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  getAdminSession,
  setAdminSession,
  clearAdminSession,
} from "@/lib/admin_auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<{ email: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    const s = getAdminSession();
    if (s) {
      setSession(s);
    }
    setLoading(false);

    const onAuthChange = () => {
      setSession(getAdminSession());
    };
    window.addEventListener("tajmahal_admin_auth_changed", onAuthChange);
    return () => window.removeEventListener("tajmahal_admin_auth_changed", onAuthChange);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const inputClean = emailInput.trim().toLowerCase();

    // Access strictly restricted to correct password: naween20988
    if (passcodeInput === "naween20988") {
      const emailToUse = inputClean || "tmproducts.bhadohi@gmail.com";
      setAdminSession(emailToUse, "Tajmahal Admin");
      setSession({ email: emailToUse, name: "Tajmahal Admin" });
    } else {
      setAuthError("Incorrect password. Please check and try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-12 h-12 bg-white text-black flex items-center justify-center animate-pulse">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-white">
          Opening Admin Panel...
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] text-black flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-black/15 p-6 sm:p-8 shadow-sm">
          <div className="text-center space-y-2 mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-black text-white mb-2">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold uppercase tracking-[0.12em] text-black">
              Tajmahal Products
            </h1>
            <p className="text-xs text-black">
              Sign in with the admin password to manage carpets &amp; inquiries
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-black mb-1.5">
                Admin Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter admin password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 bg-white border border-black/25 text-black text-sm focus:outline-none focus:border-black"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-black"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-black mb-1.5">
                Your Email (Optional)
              </label>
              <input
                type="email"
                placeholder="tmproducts.bhadohi@gmail.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-black text-sm focus:outline-none focus:border-black"
              />
            </div>

            {authError && (
              <p className="text-xs text-black bg-white p-3 border-2 border-black font-medium">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-black hover:bg-white text-white hover:text-black border border-black font-semibold text-xs uppercase tracking-[0.16em] transition-colors"
            >
              Sign In to Admin
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-black/10 text-center">
            <Link
              href="/"
              className="text-xs text-black underline underline-offset-4 hover:opacity-70 transition-opacity"
            >
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/admin", label: "Carpets", icon: Package },
    { href: "/admin/orders", label: "Inquiries", icon: MessageSquare },
    { href: "/admin/users", label: "Team", icon: Users },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-black flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-[#111111] text-white border-b border-black sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-8 h-8 bg-white text-black flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-semibold tracking-wide text-white truncate">
                Tajmahal Admin
              </div>
              <div className="text-xs text-white truncate max-w-[160px] sm:max-w-none">
                {session.email}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 flex-shrink-0">
            <Link
              href="/"
              target="_blank"
              className="flex items-center space-x-1.5 px-3 py-1.5 border border-white/40 hover:bg-white hover:text-black text-white transition-colors text-xs font-medium"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={clearAdminSession}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-white text-black hover:bg-black hover:text-white border border-white transition-colors text-xs font-semibold"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Simple Horizontal Navigation Bar */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 sm:gap-2 border-t border-white/15 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 sm:px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center space-x-2 flex-shrink-0 ${
                  active
                    ? "border-white text-white bg-white/10"
                    : "border-transparent text-white opacity-70 hover:opacity-100"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
