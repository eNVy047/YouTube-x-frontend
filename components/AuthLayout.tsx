import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-6 lg:p-0">
      <div className="w-full max-w-[1240px] h-full lg:h-[840px] bg-white rounded-[48px] shadow-2xl shadow-black/[0.05] border border-[var(--border-light)] overflow-hidden flex flex-col lg:flex-row animate-in fade-in zoom-in-95 duration-1000">
        
        {/* Left Side: Image/Hero */}
        <div className="hidden lg:block w-1/2 relative bg-[var(--foreground)] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,159,10,0.15),transparent)] z-10" />
          <img 
            src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=2070" 
            alt="Orange Atmosphere" 
            className="absolute inset-0 size-full object-cover opacity-80 mix-blend-luminosity scale-110 hover:scale-100 transition-transform duration-[3000ms]"
          />
          <div className="absolute inset-x-0 bottom-0 p-16 z-20 space-y-6">
            <div className="size-16 bg-[var(--orange-accent)] rounded-2xl flex items-center justify-center shadow-2xl shadow-[var(--orange-accent)]/30">
               <svg width="32" height="32" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
            </div>
            <h2 className="text-5xl font-black text-white leading-tight tracking-tighter">
              Discover the <br/>
              <span className="text-[var(--orange-accent)]">Orange</span> Ecosystem.
            </h2>
            <p className="text-xl text-white/50 font-medium max-w-sm">
              The world's most minimalist platform for curators and creators.
            </p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="flex-1 flex flex-col p-12 lg:p-24 overflow-y-auto custom-scrollbar">
          <div className="mb-12">
            <h1 className="text-4xl font-black text-[var(--foreground)] tracking-tight mb-3">{title}</h1>
            <p className="text-lg text-[var(--text-secondary)] font-medium">{subtitle}</p>
          </div>

          <div className="flex-1">
            {children}
          </div>

          <div className="mt-12 pt-8 border-t border-[var(--border-light)]">
            <p className="text-sm text-[var(--text-secondary)] font-bold text-center lg:text-left">
              By proceeding, you agree to our{" "}
              <a href="#" className="text-[var(--foreground)] hover:text-[var(--orange-accent)] transition">Terms</a> and{" "}
              <a href="#" className="text-[var(--foreground)] hover:text-[var(--orange-accent)] transition">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
