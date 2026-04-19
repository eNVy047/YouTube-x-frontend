"use client";

import React, { useState } from "react";
import AuthLayout from "../../components/AuthLayout";
import { authApi } from "../../lib/auth-api";
import Link from "next/link";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await authApi.forgotPassword(email);
      setSuccess("Synchronization initiated. If an account exists, a secure reset link has been dispatched to your inbox.");
    } catch (err: any) {
      setError(err.message || "Credential recovery failed. Please verify your input.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Secure Recovery." 
      subtitle="Enter your email to regenerate your identity credentials."
    >
      {success ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="p-8 bg-emerald-50 rounded-[32px] border border-emerald-100/50">
             <div className="size-12 bg-emerald-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
             </div>
             <h3 className="text-xl font-black text-emerald-900 mb-2">Check your inbox.</h3>
             <p className="text-emerald-700 font-bold leading-relaxed">{success}</p>
          </div>
          
          <Link 
            href="/auth?mode=login" 
            className="w-full bg-[var(--foreground)] text-white h-16 rounded-2xl font-black text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-black/10 flex items-center justify-center"
          >
            Return to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-2">
            <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Email Address</label>
            <input
              type="email"
              placeholder="identify@orange.com"
              className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="p-4 bg-rose-50 rounded-2xl text-rose-500 text-sm font-black text-center animate-in shake duration-300">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-6 pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[var(--foreground)] text-white h-16 rounded-2xl font-black text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-black/10 flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <div className="size-6 border-3 border-white/30 border-t-white animate-spin rounded-full" /> : "Dispatch Reset Link"}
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

export default ForgotPasswordPage;
