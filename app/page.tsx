"use client";
import { useState, useEffect, useCallback } from "react";

interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
  createdAt: string;
}

interface ExamState {
  questions: Question[];
  currentIdx: number;
  selectedAnswer: number | null;
  confirmed: boolean;
  score: number;
  finished: boolean;
  answers: (number | null)[];
}

interface Package {
  id: string;
  name: string;
  duration: number;
  price: number;
  features: string[];
  color: string;
  popular?: boolean;
}

interface User {
  id: string;
  email: string;
  password: string;
  createdAt: string;
}

interface UserPurchase {
  userId: string;
  packageId: string;
  amount: number;
  transactionId: string;
  purchasedAt: string;
  expiresAt: string;
}

const CATEGORIES = ["General", "Algorithms", "Data Structures", "Web Development", "JavaScript", "React", "Python", "Database"];

// ─── Local Storage Auth Management ────────────────────────────────────────────
function getAllUsers(): User[] {
  if (typeof window === "undefined") return [];
  const users = localStorage.getItem("mcq_users");
  return users ? JSON.parse(users) : [];
}

function saveUsers(users: User[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem("mcq_users", JSON.stringify(users));
  }
}

function getUserPurchases(userId: string): UserPurchase[] {
  if (typeof window === "undefined") return [];
  const purchases = localStorage.getItem(`mcq_purchases_${userId}`);
  return purchases ? JSON.parse(purchases) : [];
}

function saveUserPurchases(userId: string, purchases: UserPurchase[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(`mcq_purchases_${userId}`, JSON.stringify(purchases));
  }
}

function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem("mcq_current_user");
  return user ? JSON.parse(user) : null;
}

function setCurrentUser(user: User | null) {
  if (typeof window !== "undefined") {
    if (user) {
      localStorage.setItem("mcq_current_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("mcq_current_user");
    }
  }
}

function getActivePurchase(userId: string): UserPurchase | null {
  const purchases = getUserPurchases(userId);
  const now = new Date();
  const active = purchases.filter(p => new Date(p.expiresAt) > now);
  return active.length > 0 ? active[0] : null;
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = {
  plus: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  trash: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14H6L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/>
    </svg>
  ),
  play: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="5,3 19,12 5,21"/>
    </svg>
  ),
  check: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <polyline points="20,6 9,17 4,12"/>
    </svg>
  ),
  x: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  book: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4,19.5A2.5,2.5,0,0,1,6.5,17H20"/><path d="M6.5,2H20v20H6.5A2.5,2.5,0,0,1,4,19.5v-15A2.5,2.5,0,0,1,6.5,2z"/>
    </svg>
  ),
  award: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="8" r="7"/><polyline points="8.21,13.89 7,23 12,20 17,23 15.79,13.88"/>
    </svg>
  ),
  chevronRight: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <polyline points="9,18 15,12 9,6"/>
    </svg>
  ),
  tag: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M20.59,13.41l-7.17,7.17a2,2,0,0,1-2.83,0L2,12V2H12l8.59,8.59A2,2,0,0,1,20.59,13.41Z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
    </svg>
  ),
  info: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  home: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3,9l9-7,9,7v11a2,2,0,0,1-2,2H5a2,2,0,0,1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/>
    </svg>
  ),
};

// ─── Components ───────────────────────────────────────────────────────────────
function Badge({ text }: { text: string }) {
  return (
    <span style={{
      background: "rgba(124,92,252,0.12)",
      border: "1px solid rgba(124,92,252,0.3)",
      color: "var(--accent-bright)",
      padding: "2px 10px",
      borderRadius: "100px",
      fontSize: "11px",
      fontWeight: 600,
      letterSpacing: "0.06em",
      display: "inline-flex",
      alignItems: "center",
      gap: "4px",
    }}>
      <Icon.tag /> {text}
    </span>
  );
}

function NavBar({ view, setView, currentUser, onLogout, onLogin, onSignup }: { view: string; setView: (v: string) => void; currentUser?: User; onLogout?: () => void; onLogin?: () => void; onSignup?: () => void }) {
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(10,10,15,0.85)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid var(--border)",
      padding: "0 24px",
    }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, var(--accent) 0%, #c084fc 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚡</div>
          <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.02em" }}>QuizForge</span>
          {currentUser && (
            <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: 12 }}>
              {currentUser.email.split("@")[0]}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {[
            { id: "home", label: "Home", icon: <Icon.home /> },
            { id: "manage", label: "Manage", icon: <Icon.book /> },
            { id: "exam", label: "Take Exam", icon: <Icon.play /> },
          ].map(({ id, label, icon }) => (
            <button key={id} onClick={() => setView(id)} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", borderRadius: 8, cursor: "pointer",
              border: view === id ? "1px solid rgba(124,92,252,0.4)" : "1px solid transparent",
              background: view === id ? "rgba(124,92,252,0.12)" : "transparent",
              color: view === id ? "var(--accent-bright)" : "var(--text-muted)",
              fontFamily: "inherit", fontWeight: 600, fontSize: 14,
              transition: "all 0.2s",
            }}>
              {icon} {label}
            </button>
          ))}
          {!currentUser && (
            <>
              <button onClick={onLogin} style={{
                padding: "7px 14px", borderRadius: 8, cursor: "pointer",
                border: "1px solid rgba(124,92,252,0.4)", background: "transparent",
                color: "var(--text-muted)", fontFamily: "inherit", fontWeight: 600, fontSize: 13,
              }}>
                Login
              </button>
              <button onClick={onSignup} style={{
                padding: "7px 14px", borderRadius: 8, cursor: "pointer",
                border: "1px solid rgba(59,130,246,0.4)", background: "rgba(59,130,246,0.1)",
                color: "var(--accent-bright)", fontFamily: "inherit", fontWeight: 600, fontSize: 13,
                marginLeft: 4,
              }}>
                Sign up
              </button>
            </>
          )}
          {currentUser && onLogout && (
            <button onClick={onLogout} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", borderRadius: 8, cursor: "pointer",
              border: "1px solid rgba(255,94,122,0.3)",
              background: "rgba(255,94,122,0.05)",
              color: "var(--red)",
              fontFamily: "inherit", fontWeight: 600, fontSize: 13,
              marginLeft: 8,
              transition: "all 0.2s",
            }}>
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── Login View ────────────────────────────────────────────────────────────────
function LoginView({ onLogin, onSwitchToSignup, onClose }: { onLogin: (user: User) => void; onSwitchToSignup: () => void; onClose?: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); 
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const users = getAllUsers();
      const user = users.find(u => u.email === email && u.password === password);

      if (!user) {
        setError("Invalid email or password");
        setIsLoading(false);
        return;
      }

      setCurrentUser(user);
      onLogin(user);
    } catch (err) {
      setError("Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, rgba(124,92,252,0.1) 0%, rgba(168,85,247,0.1) 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ maxWidth: 400, width: "100%" }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border-bright)", borderRadius: 20, padding: 40 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
            <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>QuizForge</h1>
            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Master any subject, one quiz at a time</p>
            {onClose && (
              <button onClick={onClose} style={{ border: "none", background: "transparent", color: "var(--text-muted)", fontSize: 22, cursor: "pointer" }}>✕</button>
            )}
          </div>

          {error && (
            <div style={{ background: "rgba(255,94,122,0.1)", border: "1px solid rgba(255,94,122,0.3)", borderRadius: 8, padding: "12px 16px", marginBottom: 20, color: "var(--red)", fontSize: 13 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8, letterSpacing: "0.07em" }}>Email</label>
              <input
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                type="email"
                style={{ width: "100%", padding: "11px 14px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border-bright)", color: "var(--text)", fontSize: 14, fontFamily: "inherit", outline: "none" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8, letterSpacing: "0.07em" }}>Password</label>
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                type="password"
                style={{ width: "100%", padding: "11px 14px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border-bright)", color: "var(--text)", fontSize: 14, fontFamily: "inherit", outline: "none" }}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: "12px 16px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(135deg, var(--accent), #a855f7)",
                color: "white",
                fontFamily: "inherit",
                fontWeight: 700,
                fontSize: 14,
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.7 : 1,
                marginTop: 8,
              }}
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 24 }}>
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 8 }}>Don't have an account?</p>
            <button
              onClick={onSwitchToSignup}
              style={{
                background: "transparent",
                border: "1px solid var(--border-bright)",
                color: "var(--text)",
                padding: "10px 16px",
                borderRadius: 8,
                fontFamily: "inherit",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Sign up
            </button>
          </div>
          {onClose && (
            <button onClick={onClose} style={{ border: "none", background: "transparent", color: "var(--text-muted)", fontSize: 22, cursor: "pointer" }}>✕</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Signup View ───────────────────────────────────────────────────────────────
function SignupView({ onSignup, onSwitchToLogin, onClose }: { onSignup: (user: User) => void; onSwitchToLogin: () => void; onClose?: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const users = getAllUsers();
      if (users.some(u => u.email === email)) {
        setError("Email already registered");
        setIsLoading(false);
        return;
      }

      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        password,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      saveUsers(users);
      saveUserPurchases(newUser.id, []);
      setCurrentUser(newUser);
      onSignup(newUser);
    } catch (err) {
      setError("Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, rgba(124,92,252,0.1) 0%, rgba(168,85,247,0.1) 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ maxWidth: 400, width: "100%" }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border-bright)", borderRadius: 20, padding: 40 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
            <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>QuizForge</h1>
            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Create your account to get started</p>
            {onClose && (
              <button onClick={onClose} style={{ border: "none", background: "transparent", color: "var(--text-muted)", fontSize: 22, cursor: "pointer" }}>✕</button>
            )}
          </div>

          {error && (
            <div style={{ background: "rgba(255,94,122,0.1)", border: "1px solid rgba(255,94,122,0.3)", borderRadius: 8, padding: "12px 16px", marginBottom: 20, color: "var(--red)", fontSize: 13 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8, letterSpacing: "0.07em" }}>Email</label>
              <input
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                type="email"
                style={{ width: "100%", padding: "11px 14px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border-bright)", color: "var(--text)", fontSize: 14, fontFamily: "inherit", outline: "none" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8, letterSpacing: "0.07em" }}>Password</label>
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                type="password"
                style={{ width: "100%", padding: "11px 14px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border-bright)", color: "var(--text)", fontSize: 14, fontFamily: "inherit", outline: "none" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8, letterSpacing: "0.07em" }}>Confirm Password</label>
              <input
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                type="password"
                style={{ width: "100%", padding: "11px 14px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border-bright)", color: "var(--text)", fontSize: 14, fontFamily: "inherit", outline: "none" }}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: "12px 16px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(135deg, var(--accent), #a855f7)",
                color: "white",
                fontFamily: "inherit",
                fontWeight: 700,
                fontSize: 14,
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.7 : 1,
                marginTop: 8,
              }}
            >
              {isLoading ? "Creating account..." : "Sign up"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 24 }}>
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 8 }}>Already have an account?</p>
            <button
              onClick={onSwitchToLogin}
              style={{
                background: "transparent",
                border: "1px solid var(--border-bright)",
                color: "var(--text)",
                padding: "10px 16px",
                borderRadius: 8,
                fontFamily: "inherit",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Pricing View ─────────────────────────────────────────────────────────────
function PricingView({ onPurchase, packages, isProcessing, userEmail, onClose }: { onPurchase: (pkg: Package, phone: string) => void; packages: Package[]; isProcessing: boolean; userEmail?: string; onClose?: () => void }) {
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const handleBuy = async (pkg: Package) => {
    if (!phone.trim()) {
      setError("Please enter your Nagad mobile number to complete the demo payment.");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError("Enter a valid Bangladeshi mobile number, e.g. 017XXXXXXXX.");
      return;
    }

    setError("");
    setSelectedPkg(pkg.id);
    onPurchase(pkg, phone.trim());
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, rgba(124,92,252,0.05) 0%, rgba(168,85,247,0.05) 100%)" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "80px 24px" }} className="animate-fade">
        {onClose && (
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: 24,
              right: 24,
              background: "transparent",
              border: "none",
              color: "var(--text-muted)",
              fontSize: 24,
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>💎</div>
          <h1 style={{ fontSize: "clamp(32px,5vw,48px)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 16 }}>
            Unlock PDF Download
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 17, maxWidth: 500, margin: "0 auto 32px" }}>
            {onClose && (
              <button onClick={onClose} style={{ border: "none", background: "transparent", color: "var(--text-muted)", fontSize: 22, cursor: "pointer" }}>✕</button>
            )}
            {userEmail && <span>Signed in as <strong>{userEmail}</strong><br /></span>}
            Choose a subscription plan to download question PDFs.
          </p>
        </div>
        {/* Purchase Section */}
        <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
          {error && (
            <div style={{ background: "rgba(255,94,122,0.1)", border: "1px solid rgba(255,94,122,0.3)", borderRadius: 8, padding: "12px 16px", marginBottom: 24, color: "var(--red)", fontSize: 13 }}>
              {error}
            </div>
          )}
          <p style={{ color: "var(--text-muted)", fontSize: 15, marginBottom: 24 }}>Select a package and complete the payment to download PDFs instantly.</p>
          <div style={{ maxWidth: 420, margin: "0 auto 22px", textAlign: "left" }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--text-muted)", marginBottom: 8 }}>Nagad Mobile Number</label>
          <input
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="017XXXXXXXX"
            style={{ ...inputStyle, width: "100%" }}
          />
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>Enter a demo Nagad number to simulate mobile banking payment.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {packages.map(pkg => (
              <button
                key={pkg.id}
                onClick={() => handleBuy(pkg)}
                disabled={isProcessing && selectedPkg === pkg.id}
                style={{
                  padding: "14px 16px",
                  borderRadius: 10,
                  border: "none",
                  background: pkg.color,
                  color: "white",
                  fontFamily: "inherit",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: isProcessing && selectedPkg === pkg.id ? "not-allowed" : "pointer",
                  opacity: isProcessing && selectedPkg === pkg.id ? 0.6 : 1,
                  transition: "all 0.2s",
                }}
              >
                {isProcessing && selectedPkg === pkg.id ? "Processing..." : `Buy ${pkg.duration}d - ৳${pkg.price}`}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Home View ────────────────────────────────────────────────────────────────
function HomeView({ questions, setView }: { questions: Question[]; setView: (v: string) => void }) {
  const categories = [...new Set(questions.map(q => q.category))];
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "60px 24px" }} className="animate-fade">
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>⚡</div>
        <h1 style={{ fontSize: "clamp(36px,6vw,56px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 16 }}>
          Master Any Subject<br />
          <span style={{ background: "linear-gradient(135deg, var(--accent) 0%, #c084fc 60%, var(--green) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            One Quiz at a Time
          </span>
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: 17, maxWidth: 480, margin: "0 auto 32px" }}>
          Create MCQs, manage your question bank, and test your knowledge with instant feedback.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => setView("exam")} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "13px 28px", borderRadius: 10, cursor: "pointer",
            background: "linear-gradient(135deg, var(--accent) 0%, #a855f7 100%)",
            border: "none", color: "#fff", fontFamily: "inherit", fontWeight: 700, fontSize: 15,
            boxShadow: "0 4px 24px var(--accent-glow)",
          }}>
            <Icon.play /> Start Exam
          </button>
          <button onClick={() => setView("manage")} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "13px 28px", borderRadius: 10, cursor: "pointer",
            background: "var(--surface2)", border: "1px solid var(--border-bright)",
            color: "var(--text)", fontFamily: "inherit", fontWeight: 700, fontSize: 15,
          }}>
            <Icon.plus /> Add Questions
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 48 }}>
        {[
          { label: "Questions", value: questions.length, color: "var(--accent)" },
          { label: "Categories", value: categories.length, color: "var(--green)" },
          { label: "Ready to Test", value: questions.length > 0 ? "✓" : "—", color: "var(--gold)" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "28px 24px", textAlign: "center",
          }}>
            <div style={{ fontSize: 36, fontWeight: 800, color, letterSpacing: "-0.04em", marginBottom: 4 }}>{value}</div>
            <div style={{ color: "var(--text-muted)", fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Recent questions preview */}
      {questions.length > 0 && (
        <div>
          <h2 style={{ fontSize: 12, fontWeight: 700, marginBottom: 16, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Recent Questions</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {questions.slice(-4).reverse().map((q, i) => (
              <div key={q.id} style={{
                background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10,
                padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between",
                animation: `fadeIn 0.4s ease ${i * 0.06}s both`,
              }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, marginBottom: 4, fontSize: 14 }}>{q.question}</p>
                  <Badge text={q.category} />
                </div>
                <Icon.chevronRight />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Manage View ──────────────────────────────────────────────────────────────
function ManageView({ questions, onAdd, onDelete, hasSubscription, onTryDownload, isRegistered, onRequireSignup }: {
  questions: Question[];
  onAdd: (q: Omit<Question, "id" | "createdAt">) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  hasSubscription?: boolean;
  onTryDownload?: () => void;
  isRegistered?: boolean;
  onRequireSignup?: () => void;
}) {
  const [form, setForm] = useState({
    question: "", options: ["", "", "", ""], correctIndex: 0,
    explanation: "", category: "General",
  });
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [quizTitle, setQuizTitle] = useState("My Quiz");
  const [quizDuration, setQuizDuration] = useState("15 min");
  const [pdfMode, setPdfMode] = useState<"question" | "question-answer" | "question-answer-explanation">("question-answer-explanation");

  const escapeHtml = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const createPrintWindow = (questionsToPrint: Question[]) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const header = `
      <div style="margin-bottom: 28px;">
        <h1 style="font-size: 28px; margin: 0 0 8px;">${escapeHtml(quizTitle || "Quiz")}</h1>
        <p style="margin: 0; color: #444; font-size: 14px;">Duration: ${escapeHtml(quizDuration || "")}</p>
        <p style="margin: 14px 0 0; color: #666; font-size: 12px;">Generated: ${new Date().toLocaleString()}</p>
      </div>
    `;

    const showAnswer = pdfMode !== "question";
    const showExplanation = pdfMode === "question-answer-explanation";

    const questionBlocks = questionsToPrint.map((q, idx) => `
      <section style="margin-bottom: 24px; break-inside: avoid-column; page-break-inside: avoid; width: 100%;">
        <div style="font-size: 13px; color: #666; margin-bottom: 8px;">Question ${idx + 1}</div>
        <h2 style="font-size: 18px; margin: 0 0 12px; color: #111;">${escapeHtml(q.question)}</h2>
        ${showAnswer ? `<div style="display: grid; gap: 10px; margin-bottom: 12px;">
          ${q.options.map((opt, i) => `
            <div style="padding: 10px 12px; border-radius: 10px; border: 1px solid #ddd; background: ${i === q.correctIndex ? "#e6ffef" : "#fafafa"};">
              <strong style="margin-right: 8px;">${String.fromCharCode(65 + i)}.</strong>${escapeHtml(opt)}
            </div>
          `).join("")}
        </div>` : ""}
        ${showExplanation ? `<div style="font-size: 13px; color: #333;">
          <strong>Explanation:</strong> ${escapeHtml(q.explanation)}
        </div>` : ""}
      </section>
    `).join("");

    const html = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(quizTitle || "Quiz")}</title>
        <style>
          body { font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #111; margin: 24px; }
          * { box-sizing: border-box; }
          .questions-grid { column-count: 2; column-gap: 24px; }
          .questions-grid section { display: inline-block; width: 100%; margin-bottom: 24px; break-inside: avoid-column; page-break-inside: avoid; }
          @media print { body { margin: 16px; } button { display: none; } }
          @media (max-width: 900px) { .questions-grid { column-count: 1; } }
        </style>
      </head>
      <body>
        ${header}
        <div class="questions-grid">
          ${questionBlocks}
        </div>
        <script>window.onload = function() { window.focus(); window.print(); };</script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  const printQuestion = (question: Question) => {
    if (!hasSubscription) {
      onTryDownload?.();
      return;
    }
    createPrintWindow([question]);
  };

  const printAllQuestions = () => {
    if (!hasSubscription) {
      onTryDownload?.();
      return;
    }
    createPrintWindow(questions);
  };

  const handleSubmit = async () => {
    if (!form.question.trim()) return setError("Question text is required.");
    if (form.options.some(o => !o.trim())) return setError("All 4 options are required.");
    if (!form.explanation.trim()) return setError("Explanation is required.");
    setError(""); setSaving(true);
    await onAdd(form);
    setForm({ question: "", options: ["", "", "", ""], correctIndex: 0, explanation: "", category: "General" });
    setAdding(false); setSaving(false);
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px" }} className="animate-fade">
      <div style={{ marginBottom: 24, display: "grid", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em" }}>Question Bank</h1>
            <p style={{ color: "var(--text-muted)", marginTop: 4 }}>{questions.length} questions total</p>
          </div>
          <button onClick={() => {
            if (!isRegistered) {
              onRequireSignup?.();
              return;
            }
            setAdding(!adding); setError("");
          }} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "10px 20px", borderRadius: 9, cursor: "pointer",
            background: adding ? "var(--surface2)" : "linear-gradient(135deg, var(--accent), #a855f7)",
            border: adding ? "1px solid var(--border-bright)" : "none",
            color: "#fff", fontFamily: "inherit", fontWeight: 700, fontSize: 14,
            boxShadow: adding ? "none" : "0 4px 20px var(--accent-glow)",
          }}>
            {adding ? <><Icon.x /> Cancel</> : <><Icon.plus /> Add Question</>}
          </button>
        </div>

        {!isRegistered && (
          <div style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.18)", borderRadius: 14, padding: 16, color: "var(--text-muted)", fontSize: 13 }}>
            Register to add questions and buy package access. Click Add Question to sign up.
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label style={labelStyle}>Quiz Title</label>
            <input value={quizTitle} onChange={e => setQuizTitle(e.target.value)} placeholder="Enter the printed quiz title" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Time Limit</label>
            <input value={quizDuration} onChange={e => setQuizDuration(e.target.value)} placeholder="e.g. 15 min" style={inputStyle} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(160px, 1fr))", gap: 12 }}>
          {[
            { value: "question-answer-explanation", label: "Question + Answer + Explanation" },
            { value: "question-answer", label: "Question + Answer" },
            { value: "question", label: "Question Only" },
          ].map(option => (
            <button
              key={option.value}
              onClick={() => setPdfMode(option.value as typeof pdfMode)}
              style={{
                padding: "12px 14px", borderRadius: 12, cursor: "pointer",
                border: pdfMode === option.value ? "1px solid var(--accent)" : "1px solid var(--border)",
                background: pdfMode === option.value ? "rgba(124,92,252,0.12)" : "var(--surface2)",
                color: pdfMode === option.value ? "var(--accent-bright)" : "var(--text)",
                fontFamily: "inherit", fontWeight: 700, fontSize: 13,
                textAlign: "left",
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button onClick={printAllQuestions} style={{
            padding: "10px 20px", borderRadius: 9, cursor: hasSubscription ? "pointer" : "default",
            background: hasSubscription ? "var(--surface)" : "rgba(124,92,252,0.08)", 
            border: hasSubscription ? "1px solid var(--border-bright)" : "1px solid rgba(124,92,252,0.3)", 
            color: hasSubscription ? "var(--text)" : "var(--accent-bright)",
            fontFamily: "inherit", fontWeight: 700, fontSize: 14,
            opacity: hasSubscription ? 1 : 0.7,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <Icon.book /> Print All Questions
            {!hasSubscription && <span style={{ fontSize: 12 }}>🔒</span>}
          </button>
        </div>
      </div>

      {/* Add Form */}
      {adding && (
        <div style={{
          background: "var(--surface)", border: "1px solid var(--border-bright)",
          borderRadius: 14, padding: 28, marginBottom: 28,
          boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
        }} className="animate-fade">
          <h2 style={{ fontWeight: 700, fontSize: 17, marginBottom: 20 }}>New Question</h2>
          {error && (
            <div style={{ background: "rgba(255,94,122,0.1)", border: "1px solid rgba(255,94,122,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, color: "var(--red)", fontSize: 13 }}>
              {error}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={labelStyle}>Question *</label>
              <textarea value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
                placeholder="Enter your question here..." rows={3}
                style={{ ...inputStyle, resize: "vertical" }} />
            </div>
            <div>
              <label style={labelStyle}>Options (select the correct one) *</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {form.options.map((opt, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button onClick={() => setForm(f => ({ ...f, correctIndex: i }))} style={{
                      width: 32, height: 32, borderRadius: "50%", cursor: "pointer", flexShrink: 0,
                      border: form.correctIndex === i ? "2px solid var(--green)" : "2px solid var(--border-bright)",
                      background: form.correctIndex === i ? "var(--green-glow)" : "var(--surface2)",
                      color: form.correctIndex === i ? "var(--green)" : "var(--text-muted)",
                      fontWeight: 700, fontSize: 13, fontFamily: "inherit",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {form.correctIndex === i ? <Icon.check /> : String.fromCharCode(65 + i)}
                    </button>
                    <input value={opt} onChange={e => {
                      const opts = [...form.options]; opts[i] = e.target.value;
                      setForm(f => ({ ...f, options: opts }));
                    }} placeholder={`Option ${String.fromCharCode(65 + i)}`} style={inputStyle} />
                  </div>
                ))}
              </div>
              <p style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 6 }}>Click the circle to mark the correct answer</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={labelStyle}>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  style={{ ...inputStyle, cursor: "pointer" }}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Explanation * <span style={{ color: "var(--text-dim)", fontWeight: 400 }}>(shown when answer is wrong)</span></label>
              <textarea value={form.explanation} onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))}
                placeholder="Explain why the correct answer is right..." rows={3}
                style={{ ...inputStyle, resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 8 }}>
              <button onClick={() => { setAdding(false); setError(""); }} style={{
                padding: "10px 20px", borderRadius: 8, cursor: "pointer",
                background: "transparent", border: "1px solid var(--border-bright)", color: "var(--text-muted)",
                fontFamily: "inherit", fontWeight: 600, fontSize: 14,
              }}>Cancel</button>
              <button onClick={handleSubmit} disabled={saving} style={{
                padding: "10px 24px", borderRadius: 8, cursor: "pointer",
                background: "linear-gradient(135deg, var(--accent), #a855f7)",
                border: "none", color: "#fff", fontFamily: "inherit", fontWeight: 700, fontSize: 14,
                opacity: saving ? 0.7 : 1,
              }}>
                {saving ? "Saving..." : "Save Question"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question List */}
      {questions.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 24px", color: "var(--text-muted)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
          <p style={{ fontSize: 17, fontWeight: 600 }}>No questions yet</p>
          <p style={{ fontSize: 14, marginTop: 8 }}>Click "Add Question" to get started.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {questions.map((q, i) => (
            <div key={q.id} style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 12, padding: "20px 22px",
              animation: `fadeIn 0.4s ease ${i * 0.05}s both`,
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "var(--text-dim)", fontWeight: 500 }}>
                      #{String(i + 1).padStart(2, "0")}
                    </span>
                    <Badge text={q.category} />
                  </div>
                  <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 12, lineHeight: 1.5 }}>{q.question}</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                    {q.options.map((opt, oi) => (
                      <div key={oi} style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "7px 12px", borderRadius: 7, fontSize: 13,
                        background: oi === q.correctIndex ? "rgba(45,212,160,0.08)" : "var(--surface2)",
                        border: oi === q.correctIndex ? "1px solid rgba(45,212,160,0.3)" : "1px solid var(--border)",
                        color: oi === q.correctIndex ? "var(--green)" : "var(--text-muted)",
                      }}>
                        <span style={{ fontWeight: 700, fontSize: 11 }}>{String.fromCharCode(65 + oi)}</span>
                        <span style={{ flex: 1 }}>{opt}</span>
                        {oi === q.correctIndex && <Icon.check />}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <div style={{ marginTop: 10, display: "flex", gap: 6, alignItems: "flex-start", color: "var(--text-muted)", fontSize: 13 }}>
                      <span style={{ marginTop: 1, flexShrink: 0 }}><Icon.info /></span>
                      <span style={{ lineHeight: 1.5 }}>{q.explanation}</span>
                    </div>
                  )}
                </div>
                <div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <button onClick={() => printQuestion(q)} style={{
                      padding: "8px 12px", borderRadius: 7, cursor: hasSubscription ? "pointer" : "default",
                      background: hasSubscription ? "rgba(59,130,246,0.12)" : "rgba(124,92,252,0.08)",
                      border: hasSubscription ? "1px solid rgba(59,130,246,0.28)" : "1px solid rgba(124,92,252,0.3)",
                      color: hasSubscription ? "#1d4ed8" : "var(--accent-bright)", fontFamily: "inherit", fontWeight: 600, fontSize: 12,
                      display: "flex", alignItems: "center", gap: 6,
                      opacity: hasSubscription ? 1 : 0.75,
                    }}>
                      <Icon.book /> Print
                      {!hasSubscription && <span style={{ fontSize: 10 }}>🔒</span>}
                    </button>
                    {deleteConfirm === q.id ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => onDelete(q.id)} style={{
                          padding: "6px 12px", borderRadius: 7, cursor: "pointer",
                          background: "rgba(255,94,122,0.15)", border: "1px solid rgba(255,94,122,0.4)",
                          color: "var(--red)", fontFamily: "inherit", fontWeight: 600, fontSize: 12,
                        }}>Confirm</button>
                        <button onClick={() => setDeleteConfirm(null)} style={{
                          padding: "6px 12px", borderRadius: 7, cursor: "pointer",
                          background: "var(--surface2)", border: "1px solid var(--border-bright)",
                          color: "var(--text-muted)", fontFamily: "inherit", fontWeight: 600, fontSize: 12,
                        }}>No</button>
                      </div>
                    ) : (
                      <button onClick={() => setDeleteConfirm(q.id)} style={{
                        padding: "8px", borderRadius: 7, cursor: "pointer",
                        background: "transparent", border: "1px solid var(--border)",
                        color: "var(--text-dim)", display: "flex", alignItems: "center",
                        transition: "all 0.15s",
                      }}
                        onMouseEnter={e => { (e.target as HTMLElement).closest("button")!.style.background = "rgba(255,94,122,0.1)"; (e.target as HTMLElement).closest("button")!.style.color = "var(--red)"; (e.target as HTMLElement).closest("button")!.style.borderColor = "rgba(255,94,122,0.3)"; }}
                        onMouseLeave={e => { (e.target as HTMLElement).closest("button")!.style.background = "transparent"; (e.target as HTMLElement).closest("button")!.style.color = "var(--text-dim)"; (e.target as HTMLElement).closest("button")!.style.borderColor = "var(--border)"; }}
                      >
                        <Icon.trash />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "11px 14px", borderRadius: 8,
  background: "var(--surface2)", border: "1px solid var(--border-bright)",
  color: "var(--text)", fontFamily: "inherit", fontSize: 14, outline: "none",
};
const labelStyle: React.CSSProperties = {
  display: "block", fontSize: 12, fontWeight: 700,
  textTransform: "uppercase", letterSpacing: "0.07em",
  color: "var(--text-muted)", marginBottom: 8,
};

// ─── Exam View ────────────────────────────────────────────────────────────────
function ExamView({ questions }: { questions: Question[] }) {
  const [exam, setExam] = useState<ExamState | null>(null);
  const [shakeClass, setShakeClass] = useState("");

  const startExam = useCallback(() => {
    if (questions.length === 0) return;
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    setExam({
      questions: shuffled,
      currentIdx: 0,
      selectedAnswer: null,
      confirmed: false,
      score: 0,
      finished: false,
      answers: new Array(shuffled.length).fill(null),
    });
  }, [questions]);

  const selectAnswer = (idx: number) => {
    if (!exam || exam.confirmed) return;
    setExam(e => e ? { ...e, selectedAnswer: idx } : e);
  };

  const confirmAnswer = () => {
    if (!exam || exam.selectedAnswer === null || exam.confirmed) return;
    const correct = exam.selectedAnswer === exam.questions[exam.currentIdx].correctIndex;
    if (!correct) setShakeClass("animate-shake");
    const newAnswers = [...exam.answers];
    newAnswers[exam.currentIdx] = exam.selectedAnswer;
    setExam(e => e ? {
      ...e, confirmed: true,
      score: correct ? e.score + 1 : e.score,
      answers: newAnswers,
    } : e);
    setTimeout(() => setShakeClass(""), 500);
  };

  const next = () => {
    if (!exam) return;
    if (exam.currentIdx + 1 >= exam.questions.length) {
      setExam(e => e ? { ...e, finished: true } : e);
    } else {
      setExam(e => e ? { ...e, currentIdx: e.currentIdx + 1, selectedAnswer: null, confirmed: false } : e);
    }
  };

  if (questions.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: "80px auto", padding: "0 24px", textAlign: "center" }} className="animate-fade">
        <div style={{ fontSize: 56, marginBottom: 16 }}>📭</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>No Questions Available</h2>
        <p style={{ color: "var(--text-muted)" }}>Go to the Manage tab to add some questions first.</p>
      </div>
    );
  }

  if (!exam) {
    return (
      <div style={{ maxWidth: 600, margin: "80px auto", padding: "0 24px", textAlign: "center" }} className="animate-fade">
        <div style={{
          background: "var(--surface)", border: "1px solid var(--border-bright)",
          borderRadius: 20, padding: "48px 40px",
        }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: "linear-gradient(135deg,var(--accent),#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", fontSize: 32 }}>⚡</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 10 }}>Ready to Test?</h1>
          <p style={{ color: "var(--text-muted)", marginBottom: 32, lineHeight: 1.6 }}>
            You&apos;ll answer <strong style={{ color: "var(--text)" }}>{questions.length} questions</strong> at your own pace.
            Wrong answers will show the correct answer and explanation.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 24 }}>
            {[...new Set(questions.map(q => q.category))].slice(0, 4).map(cat => (
              <Badge key={cat} text={cat} />
            ))}
          </div>
          <button onClick={startExam} style={{
            display: "flex", alignItems: "center", gap: 10, margin: "0 auto",
            padding: "14px 36px", borderRadius: 11, cursor: "pointer",
            background: "linear-gradient(135deg, var(--accent) 0%, #a855f7 100%)",
            border: "none", color: "#fff", fontFamily: "inherit", fontWeight: 800, fontSize: 16,
            boxShadow: "0 8px 32px var(--accent-glow)",
          }}>
            <Icon.play /> Start Exam
          </button>
        </div>
      </div>
    );
  }

  if (exam.finished) {
    const pct = Math.round((exam.score / exam.questions.length) * 100);
    const grade = pct >= 80 ? { label: "Excellent!", color: "var(--green)", emoji: "🏆" }
      : pct >= 60 ? { label: "Good Job!", color: "var(--gold)", emoji: "⭐" }
        : { label: "Keep Practicing", color: "var(--red)", emoji: "💪" };

    return (
      <div style={{ maxWidth: 700, margin: "60px auto", padding: "0 24px" }} className="animate-fade">
        <div style={{ background: "var(--surface)", border: "1px solid var(--border-bright)", borderRadius: 20, padding: "48px 40px", textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>{grade.emoji}</div>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>{grade.label}</h1>
          <div style={{ fontSize: 72, fontWeight: 800, color: grade.color, letterSpacing: "-0.05em", lineHeight: 1 }}>{pct}%</div>
          <p style={{ color: "var(--text-muted)", marginTop: 8, fontSize: 16 }}>
            {exam.score} out of {exam.questions.length} correct
          </p>
          <button onClick={() => setExam(null)} style={{
            marginTop: 32, padding: "12px 28px", borderRadius: 10, cursor: "pointer",
            background: "linear-gradient(135deg, var(--accent), #a855f7)",
            border: "none", color: "#fff", fontFamily: "inherit", fontWeight: 700, fontSize: 15,
          }}>
            Try Again
          </button>
        </div>

        {/* Results breakdown */}
        <h2 style={{ fontSize: 12, fontWeight: 700, marginBottom: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Detailed Results</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {exam.questions.map((q, i) => {
            const chosen = exam.answers[i];
            const correct = chosen === q.correctIndex;
            return (
              <div key={q.id} style={{
                background: "var(--surface)", border: `1px solid ${correct ? "rgba(45,212,160,0.25)" : "rgba(255,94,122,0.2)"}`,
                borderRadius: 12, padding: "16px 20px",
              }}>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 10 }}>
                  <span style={{
                    width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                    background: correct ? "var(--green-glow)" : "var(--red-glow)",
                    border: `1.5px solid ${correct ? "var(--green)" : "var(--red)"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: correct ? "var(--green)" : "var(--red)",
                  }}>
                    {correct ? <Icon.check /> : <Icon.x />}
                  </span>
                  <p style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.5 }}>{q.question}</p>
                </div>
                {!correct && (
                  <div style={{ paddingLeft: 34, display: "flex", flexDirection: "column", gap: 6 }}>
                    {chosen !== null && (
                      <p style={{ fontSize: 13, color: "var(--red)" }}>
                        ✗ Your answer: <strong>{q.options[chosen]}</strong>
                      </p>
                    )}
                    <p style={{ fontSize: 13, color: "var(--green)" }}>
                      ✓ Correct: <strong>{q.options[q.correctIndex]}</strong>
                    </p>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4, lineHeight: 1.5 }}>
                      💡 {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active question
  const q = exam.questions[exam.currentIdx];
  const progress = ((exam.currentIdx) / exam.questions.length) * 100;
  const isCorrect = exam.confirmed && exam.selectedAnswer === q.correctIndex;
  const isWrong = exam.confirmed && exam.selectedAnswer !== null && exam.selectedAnswer !== q.correctIndex;

  return (
    <div style={{ maxWidth: 680, margin: "40px auto", padding: "0 24px" }} className="animate-fade">
      {/* Progress */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>
            Question {exam.currentIdx + 1} of {exam.questions.length}
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ fontSize: 13, color: "var(--green)", fontWeight: 700 }}>✓ {exam.score}</span>
            <span style={{ fontSize: 13, color: "var(--text-dim)" }}>/</span>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{exam.currentIdx}</span>
          </div>
        </div>
        <div style={{ height: 4, background: "var(--surface2)", borderRadius: 2, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, var(--accent), #a855f7)", borderRadius: 2, transition: "width 0.4s ease" }} />
        </div>
      </div>

      {/* Question Card */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border-bright)", borderRadius: 18, padding: "32px 32px 28px", marginBottom: 16 }}>
        <Badge text={q.category} />
        <h2 style={{ fontSize: "clamp(16px,3vw,20px)", fontWeight: 700, lineHeight: 1.5, margin: "16px 0 28px", letterSpacing: "-0.01em" }}>{q.question}</h2>

        {/* Options */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }} className={shakeClass}>
          {q.options.map((opt, i) => {
            let border = "1px solid var(--border)";
            let bg = "var(--surface2)";
            let color = "var(--text)";
            let labelBg = "var(--border)";
            let labelColor = "var(--text-muted)";
            let extraClass = "";

            if (exam.confirmed) {
              if (i === q.correctIndex) {
                border = "1px solid rgba(45,212,160,0.5)"; bg = "rgba(45,212,160,0.07)"; color = "var(--green)";
                labelBg = "rgba(45,212,160,0.3)"; labelColor = "var(--green)";
                if (exam.selectedAnswer === i) extraClass = "animate-correct";
              } else if (i === exam.selectedAnswer) {
                border = "1px solid rgba(255,94,122,0.4)"; bg = "rgba(255,94,122,0.07)"; color = "var(--red)";
                labelBg = "rgba(255,94,122,0.3)"; labelColor = "var(--red)";
              } else {
                color = "var(--text-dim)";
              }
            } else if (exam.selectedAnswer === i) {
              border = "1px solid rgba(124,92,252,0.6)"; bg = "rgba(124,92,252,0.1)"; color = "var(--accent-bright)";
              labelBg = "rgba(124,92,252,0.4)"; labelColor = "var(--accent-bright)";
            }

            return (
              <button key={i} onClick={() => selectAnswer(i)} className={extraClass} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 16px", borderRadius: 11, cursor: exam.confirmed ? "default" : "pointer",
                background: bg, border, color, textAlign: "left", width: "100%",
                fontFamily: "inherit", fontWeight: 600, fontSize: 14, lineHeight: 1.4,
                transition: "all 0.15s",
              }}>
                <span style={{
                  width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                  background: labelBg, color: labelColor,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 800, fontSize: 12, fontFamily: "JetBrains Mono, monospace",
                }}>
                  {exam.confirmed && i === q.correctIndex ? <Icon.check /> :
                    exam.confirmed && i === exam.selectedAnswer && i !== q.correctIndex ? <Icon.x /> :
                      String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {exam.confirmed && (
          <div className="animate-fade" style={{
            marginTop: 20, padding: "16px 18px", borderRadius: 10,
            background: isCorrect ? "rgba(45,212,160,0.06)" : "rgba(255,94,122,0.05)",
            border: `1px solid ${isCorrect ? "rgba(45,212,160,0.2)" : "rgba(255,94,122,0.15)"}`,
          }}>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 6, color: isCorrect ? "var(--green)" : "var(--red)" }}>
              {isCorrect ? "✓ Correct!" : "✗ Incorrect — Here's why:"}
            </p>
            {!isCorrect && (
              <p style={{ fontSize: 13, marginBottom: 6, color: "var(--text-muted)" }}>
                Correct answer: <strong style={{ color: "var(--green)" }}>{q.options[q.correctIndex]}</strong>
              </p>
            )}
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>💡 {q.explanation}</p>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        {!exam.confirmed ? (
          <button onClick={confirmAnswer} disabled={exam.selectedAnswer === null} style={{
            padding: "12px 28px", borderRadius: 10, cursor: exam.selectedAnswer === null ? "not-allowed" : "pointer",
            background: exam.selectedAnswer === null ? "var(--surface2)" : "linear-gradient(135deg, var(--accent), #a855f7)",
            border: exam.selectedAnswer === null ? "1px solid var(--border)" : "none",
            color: exam.selectedAnswer === null ? "var(--text-dim)" : "#fff",
            fontFamily: "inherit", fontWeight: 700, fontSize: 14,
            boxShadow: exam.selectedAnswer !== null ? "0 4px 20px var(--accent-glow)" : "none",
            transition: "all 0.2s",
          }}>
            Confirm Answer
          </button>
        ) : (
          <button onClick={next} style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "12px 28px", borderRadius: 10, cursor: "pointer",
            background: "linear-gradient(135deg, var(--green) 0%, #0fb, 100%)",
            border: "none", color: "#0a1a14", fontFamily: "inherit", fontWeight: 800, fontSize: 14,
          }}>
            {exam.currentIdx + 1 >= exam.questions.length ? "See Results" : "Next Question"}
            <Icon.chevronRight />
          </button>
        )}
      </div>

      {/* Mini dot progress */}
      <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 28, flexWrap: "wrap" }}>
        {exam.questions.map((_, i) => {
          const ans = exam.answers[i];
          const done = i < exam.currentIdx || (i === exam.currentIdx && exam.confirmed);
          const correct2 = done && ans === exam.questions[i].correctIndex;
          const wrong2 = done && ans !== null && ans !== exam.questions[i].correctIndex;
          return (
            <div key={i} style={{
              width: i === exam.currentIdx ? 24 : 8, height: 8, borderRadius: 4,
              background: i === exam.currentIdx ? "var(--accent)" : correct2 ? "var(--green)" : wrong2 ? "var(--red)" : "var(--border)",
              transition: "all 0.3s",
            }} />
          );
        })}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [authView, setAuthView] = useState<"login" | "signup" | null>(null);
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [view, setView] = useState("home");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [activePurchase, setActivePurchase] = useState<UserPurchase | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check if user is logged in
        const user = getCurrentUser();
        if (user) {
          setCurrentUserState(user);
          const purchase = getActivePurchase(user.id);
          setActivePurchase(purchase);
        }

        // Fetch packages
        const pkgRes = await fetch("/api/packages");
        const pkgsData = await pkgRes.json();
        setPackages(pkgsData);

        // Fetch questions
        const qRes = await fetch("/api/questions");
        const questionsData = await qRes.json();
        setQuestions(questionsData);
      } catch (error) {
        console.error("Initialization error:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUserState(user);
    const purchase = getActivePurchase(user.id);
    setActivePurchase(purchase);
    setAuthView(null);
  };

  const handleSignup = (user: User) => {
    setCurrentUserState(user);
    setActivePurchase(null);
    setAuthView(null);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentUserState(null);
    setActivePurchase(null);
    setAuthView("login");
  };

  const handlePurchase = async (pkg: Package, phone: string) => {
    if (!currentUser) return;

    try {
      setProcessingPayment(true);
      
      // Demo mode: Simulate successful mobile banking payment
      const transactionId = `demo_nagad_${phone}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const purchasedAt = new Date();
      const durationDays = parseInt(pkg.id.split("_")[1]) || 7;
      const expiresAt = new Date(purchasedAt.getTime() + durationDays * 24 * 60 * 60 * 1000);

      const newPurchase: UserPurchase = {
        userId: currentUser.id,
        packageId: pkg.id,
        amount: pkg.price,
        transactionId,
        purchasedAt: purchasedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
      };

      const purchases = getUserPurchases(currentUser.id);
      purchases.push(newPurchase);
      saveUserPurchases(currentUser.id, purchases);
      setActivePurchase(newPurchase);
      setShowPricingModal(false);
      setProcessingPayment(false);
    } catch (error) {
      console.error("Purchase error:", error);
      setProcessingPayment(false);
    }
  };

  const handleRequireSignup = () => {
    setAuthView("signup");
  };

  const handleTryDownloadPDF = () => {
    if (!currentUser) {
      setAuthView("signup");
      return;
    }

    if (!activePurchase) {
      setShowPricingModal(true);
    }
  };

  const handleAdd = async (q: Omit<Question, "id" | "createdAt">) => {
    const res = await fetch("/api/questions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q),
    });
    const newQ = await res.json();
    setQuestions(prev => [...prev, newQ]);
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/questions/${id}`, { method: "DELETE" });
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", flexDirection: "column", gap: 16 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,var(--accent),#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>⚡</div>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Loading QuizForge...</p>
      </div>
    );
  }

  if (authView === "signup") {
    return <SignupView onSignup={handleSignup} onSwitchToLogin={() => setAuthView("login")} onClose={() => setAuthView(null)} />;
  }

  if (authView === "login") {
    return <LoginView onLogin={handleLogin} onSwitchToSignup={() => setAuthView("signup")} onClose={() => setAuthView(null)} />;
  }

  if (showPricingModal) {
    return (
      <PricingView
        onPurchase={handlePurchase}
        packages={packages}
        isProcessing={processingPayment}
        userEmail={currentUser?.email}
        onClose={() => setShowPricingModal(false)}
      />
    );
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <NavBar view={view} setView={setView} currentUser={currentUser} onLogout={handleLogout} onLogin={() => setAuthView("login")} onSignup={() => setAuthView("signup")} />
      <main style={{ position: "relative", zIndex: 1 }}>
        {view === "home" && <HomeView questions={questions} setView={setView} />}
        {view === "manage" && <ManageView questions={questions} onAdd={handleAdd} onDelete={handleDelete} hasSubscription={!!activePurchase} onTryDownload={handleTryDownloadPDF} isRegistered={!!currentUser} onRequireSignup={handleRequireSignup} />}
        {view === "exam" && <ExamView questions={questions} />}
      </main>
    </div>
  );
}
