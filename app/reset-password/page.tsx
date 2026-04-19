"use client";

import React, { useState, Suspense } from "react";
import AuthLayout from "../../components/AuthLayout";
import { authApi } from "../../lib/auth-api";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const ResetPasswordContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Identity confirmation failed. Passwords do not match.");
      setLoading(false);
      return;
    }

    if (!token) {
      setError("Authorization token is missing. Please initiate a new recovery request.");
      setLoading(false);
      return;
    }

    try {
      await authApi.resetPassword({ token, newPassword: password });
      setSuccess(true);
      setTimeout(() => {
        router.push("/auth?mode=login");
      }, 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update credentials. The token may be expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Redefine Security." 
      subtitle="Establish a new set of credentials for your account."
    >
      {success ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="p-8 bg-emerald-50 rounded-[32px] border border-emerald-100/50">
             <div className="size-12 bg-emerald-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6 9 17l-5-5"/></svg>
             </div>
             <h3 className="text-xl font-black text-emerald-900 mb-2">Success Synchronized.</h3>
             <p className="text-emerald-700 font-bold leading-relaxed">Your password has been updated. Redirecting to login...</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Confirm Identity</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div className="p-4 bg-rose-50 rounded-2xl text-rose-500 text-sm font-black text-center animate-in shake duration-300">
              {error}
            </div>
          )}

          {!token && (
            <div className="p-4 bg-amber-50 rounded-2xl text-amber-600 text-sm font-bold text-center">
              Notice: No recovery token detected. Please use the link from your email.
            </div>
          )}

          <div className="flex flex-col gap-6 pt-4">
            <button 
              type="submit" 
              disabled={loading || !token}
              className="w-full bg-[var(--foreground)] text-white h-16 rounded-2xl font-black text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-black/10 flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <div className="size-6 border-3 border-white/30 border-t-white animate-spin rounded-full" /> : "Update Credentials"}
            </button>

            <div className="text-center">
              <Link 
                href="/auth?mode=login" 
                className="text-sm font-black text-[var(--text-secondary)] hover:text-[var(--foreground)] transition decoration-2 underline underline-offset-4"
              >
                Back to Sign in
              </Link>
            </div>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

const ResetPasswordPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="animate-pulse text-[var(--text-secondary)] font-bold">Synchronizing Authorization...</div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
};

export default ResetPasswordPage;
