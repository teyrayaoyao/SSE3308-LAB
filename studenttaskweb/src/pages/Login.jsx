import { useState } from "react";
import { supabase } from "../supabase";

export default function Login() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setError("");
    setBusy(true);
    const { error } = await fn();
    if (error) setError(error.message);
    setBusy(false);
  };

  const login = () => run(() => supabase.auth.signInWithPassword({ email, password }));

  const register = () => {
    if (!fullName.trim()) {
      setError("Please enter your name to register.");
      return;
    }
    run(() => supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName.trim() } },
    }));
  };

  return (
    <div className="login">
      <form className="loginbox" onSubmit={(e) => { e.preventDefault(); login(); }}>
        <div className="logo">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>

        <h1>Student Task System</h1>
        <p className="sub">SSE3308 — sign in to manage your tasks</p>

        <label htmlFor="fullname">Full name</label>
        <input id="fullname" type="text" value={fullName} maxLength={60}
               placeholder="Your name (for registration)"
               onChange={(e) => setFullName(e.target.value)} />

        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} required
               placeholder="you@student.upm.edu.my"
               onChange={(e) => setEmail(e.target.value)} />

        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} required minLength={6}
               placeholder="At least 6 characters"
               onChange={(e) => setPassword(e.target.value)} />

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button className="btn" type="submit" disabled={busy} style={{ flex: 1 }}>
            {busy ? "Please wait..." : "Login"}
          </button>
          <button className="btn ghost" type="button" disabled={busy}
                  onClick={register} style={{ flex: 1 }}>
            Register
          </button>
        </div>

        {error && <p className="err">{error}</p>}
      </form>
    </div>
  );
}