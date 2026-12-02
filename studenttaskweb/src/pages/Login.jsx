import { useState } from "react";
import { supabase } from "../supabase";

export default function Login() {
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
  const register = () => run(() => supabase.auth.signUp({ email, password }));

  return (
    <div className="login">
      <form className="card" onSubmit={(e) => { e.preventDefault(); login(); }}>
        <h1>Student Task System</h1>
        <p className="sub">SSE3308 — sign in to manage your tasks</p>

        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} required
               placeholder="you@student.upm.edu.my"
               onChange={(e) => setEmail(e.target.value)} />

        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} required minLength={6}
               placeholder="At least 6 characters"
               onChange={(e) => setPassword(e.target.value)} />

        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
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
