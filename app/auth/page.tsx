"use client";

import React, { useState, useRef, useEffect } from "react";
import AuthLayout from "../../components/AuthLayout";
import { authApi } from "../../lib/auth-api";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

const AuthPage = () => {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? false : true;

  const [isLogin, setIsLogin] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login: contextLogin } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        const response = await authApi.login({ email, password });
        contextLogin(response.user, response.accessToken);
      } else {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        if (!avatar) {
          throw new Error("Profile photo is required");
        }

        const formData = new FormData();
        formData.append("fullName", fullName);
        formData.append("email", email);
        formData.append("username", username);
        formData.append("password", password);
        if (avatar) formData.append("avatar", avatar);

        const response = await authApi.register(formData);
        contextLogin(response.user, response.accessToken);
      }

      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={isLogin ? "Welcome back." : "Establish Identity."}
      subtitle={isLogin ? "Synchronize with the Orange ecosystem." : "Join our community of curated creators."}
    >
      <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {!isLogin && (
          <div className="flex flex-col items-center lg:items-start gap-6 mb-10">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group relative size-24 bg-[var(--background)] rounded-[32px] overflow-hidden cursor-pointer border-2 border-dashed border-[var(--border-light)] hover:border-[var(--orange-accent)] transition-all"
            >
              {avatarPreview ? (
                <img src={avatarPreview} alt="Preview" className="size-full object-cover group-hover:scale-110 transition-transform" />
              ) : (
                <div className="size-full flex items-center justify-center text-[var(--text-secondary)] group-hover:text-[var(--orange-accent)]">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M12 5v14M5 12h14" /></svg>
              </div>
            </div>
            <div className="space-y-1">
               <h4 className="text-sm font-black text-[var(--foreground)] uppercase tracking-widest">Avatar</h4>
               <p className="text-xs text-[var(--text-secondary)] font-bold">Select a high-fidelity profile photo</p>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
          </div>
        )}

        <div className="space-y-6">
          {!isLogin && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={!isLogin}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Username</label>
                <input
                  type="text"
                  placeholder="johndoe"
                  className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Email</label>
            <input
              type="email"
              placeholder="john@orange.com"
              className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {isLogin && (
                <div className="flex justify-end px-1">
                  <Link 
                    href="/forgot-password" 
                    className="text-xs font-black text-[var(--text-secondary)] hover:text-[var(--orange-accent)] transition-colors uppercase tracking-widest"
                  >
                    Forgot password?
                  </Link>
                </div>
              )}
            </div>
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] ml-1">Confirm</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full bg-[var(--background)] border border-transparent rounded-2xl px-6 py-4 text-lg font-bold text-[var(--foreground)] focus:bg-white focus:border-[var(--orange-accent)] outline-none transition-all"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required={!isLogin}
                />
              </div>
            )}
          </div>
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
            {loading ? <div className="size-6 border-3 border-white/30 border-t-white animate-spin rounded-full" /> : (isLogin ? "Sign in" : "Create Account")}
          </button>

          <div className="text-center">
            <p className="text-sm font-bold text-[var(--text-secondary)]">
              {isLogin ? "New to Orange?" : "Already a curator?"}{" "}
              <button 
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-[var(--foreground)] font-black hover:text-[var(--orange-accent)] transition decoration-2 underline underline-offset-4"
              >
                {isLogin ? "Create an account" : "Sign in now"}
              </button>
            </p>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
};

export default AuthPage;
