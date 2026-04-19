"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "../../../lib/auth-api";
import SettingsSidebar from "../../../components/SettingsSidebar";
import "../../../components/auth.css";

const ChangePasswordPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.newPassword !== formData.confirmPassword) {
      return setError("The new passwords you entered do not match.");
    }

    if (formData.newPassword.length < 6) {
      return setError("Your new password must be at least 6 characters long.");
    }

    setLoading(true);
    try {
      await authApi.changePassword({
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword,
      });
      setSuccess("Your password has been updated. Securely redirecting...");
      setTimeout(() => {
        router.push("/profile/edit");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Authentication verification failed. Please check your current password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto flex max-w-400 gap-6 px-4 py-8 md:px-6">
        <SettingsSidebar />

        <main className="flex-1 min-w-0">
          <section className="mb-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Security</h2>
            <p className="mt-2 text-slate-500">Update your account password and manage your authentication credentials.</p>
          </section>

          <div className="rounded-4xl border border-black/5 bg-white/75 p-6 md:p-10 shadow-[0_32px_90px_rgba(15,23,42,0.1)] backdrop-blur-xl">
             <div className="max-w-xl">
                <div className="flex items-center gap-4 mb-8">
                   <div className="size-12 rounded-2xl bg-slate-950 flex items-center justify-center text-white shadow-xl">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                   </div>
                   <div>
                      <h3 className="text-xl font-bold text-slate-900">Sign-in Password</h3>
                      <p className="text-sm text-slate-500">Keep your account secure with a strong password.</p>
                   </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Current Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-black/5 bg-slate-50/50 px-4 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition placeholder:text-slate-300"
                      value={formData.oldPassword}
                      onChange={(e) => setFormData({ ...formData, oldPassword: e.target.value })}
                    />
                  </div>

                  <hr className="border-black/5" />

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-black/5 bg-slate-50/50 px-4 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition placeholder:text-slate-300"
                      value={formData.newPassword}
                      onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-black/5 bg-slate-50/50 px-4 py-3.5 text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/5 transition placeholder:text-slate-300"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                  </div>

                  {error && (
                    <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600 border border-rose-100">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-600 border border-emerald-100">
                      {success}
                    </div>
                  )}

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="rounded-2xl bg-slate-950 px-8 py-4 text-sm font-bold text-white shadow-[0_20px_40px_rgba(15,23,42,0.2)] transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
                    >
                      {loading ? "Updating Security..." : "Update Password"}
                    </button>
                  </div>
                </form>
             </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChangePasswordPage;
