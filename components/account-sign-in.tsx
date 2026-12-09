"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff, GraduationCap, Presentation, Microscope } from "lucide-react";
import { pendingTemplateKey } from "@/lib/browser-work";
import { roles, type Role } from "@/lib/account-model";

type Mode = "signin" | "create";

function PasswordField({ label, name, value, onChange, create }: {
  label: string; name: string; value: string; onChange: (value: string) => void; create: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return <div className="auth-field">
    <label htmlFor={name}>{label}</label>
    <div className="auth-password">
      <input id={name} required type={visible ? "text" : "password"} value={value} onChange={event => onChange(event.target.value)} minLength={create ? 12 : undefined} maxLength={128} autoComplete={create ? "new-password" : "current-password"}/>
      <button type="button" aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`} aria-controls={name} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
    </div>
  </div>;
}

export function AccountSignIn({ error }: { error?: string }) {
  const [role, setRole] = useState<Role>("Student");
  const [mode, setMode] = useState<Mode>("signin");
  const [message, setMessage] = useState(error?.startsWith("Google") ? "" : error || "");
  const [busy, setBusy] = useState<"email" | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const attempt = useRef<AbortController | null>(null);
  const focus = useRef<HTMLDivElement>(null);
  const create = mode === "create";

  useEffect(() => {
    const hash = location.hash;
    if (hash.startsWith("#template=") && hash.length <= 120000) {
      try { sessionStorage.setItem(pendingTemplateKey, hash); } catch {}
    }
  }, []);

  function changeMode(value: Mode) {
    setMode(value);
    setMessage("");
    setPassword("");
    setConfirm("");
    setAccepted(false);
    requestAnimationFrame(() => focus.current?.focus());
  }

  async function authenticate() {
    if (busy) return;
    setMessage("");
    if (create && !accepted) { setMessage("Agree to the Terms of Use and Privacy Policy to create an account."); return; }
    if (create && password !== confirm) { setMessage("Passwords don’t match."); return; }
    const control = new AbortController();
    attempt.current = control;
    setBusy("email");
    try {
      const response = await fetch("/api/auth/email", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: control.signal,
        body: JSON.stringify(create ? { mode, role, email, fullName, password, confirm, accepted } : { mode, email, password }),
      });
      const data = await response.json() as { error?: string; next?: string };
      if (!response.ok || !data.next) { setMessage(data.error || "Something went wrong. Please try again."); return; }
      window.location.assign(data.next);
    } catch {
      if (!control.signal.aborted) setMessage("Couldn’t reach PromptLife. Please try again.");
    } finally {
      if (attempt.current === control) { attempt.current = null; setBusy(null); }
    }
  }

  return <section id="sign-in" className="auth-dialog pl-auth-card" aria-labelledby="pl-auth-title">
      <div ref={focus} tabIndex={-1}>
        <h2 id="pl-auth-title" className="sign-dialog-title">{create ? "Create your account" : "Welcome back"}</h2>
        <p className="sign-dialog-copy">{create ? "Start building better study habits." : "Sign in to your learning workspace."}</p>
      </div>
      {message && <p className="sign-dialog-message" role="alert">{message}</p>}
      {create && <fieldset disabled={!!busy} style={{ border: 0, padding: 0, margin: "0 0 16px", minWidth: 0 }}>
        <legend style={{ fontSize: 16, fontWeight: 500, color: "#172c49", marginBottom: 6 }}>How will you use PromptLife?</legend>
        <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 12px" }}>Personalize your learning experience.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 8 }}>
          {roles.map(option => {
            const Icon = option === "Student" ? GraduationCap : option === "Professor" ? Presentation : Microscope;
            const description = option === "Student" ? "Study and assignments" : option === "Professor" ? "Teaching and mentoring" : "Research and discovery";
            const selected = role === option;
            return <label key={option} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "12px 5px", border: `1px solid ${selected ? "#315e89" : "#cbd7e5"}`, borderRadius: 10, background: selected ? "#e5effb" : "#fff", color: "#172c49", textAlign: "center", cursor: busy ? "default" : "pointer", overflowWrap: "anywhere" }}>
              <Icon size={25} color="#315e89" aria-hidden="true"/>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{option}</span>
              <span style={{ fontSize: 11, color: "#53687f" }}>{description}</span>
              <input type="radio" name="promptlife-role" value={option} checked={selected} onChange={() => setRole(option)} style={{ appearance: "auto", width: 15, height: 15, margin: 0, accentColor: "#315e89" }}/>
            </label>;
          })}
        </div>
      </fieldset>}
        <form className="auth-form" onSubmit={(event: FormEvent) => { event.preventDefault(); void authenticate(); }}>
          <fieldset disabled={!!busy} className="auth-fields">
            {create && <label className="auth-field">Full name<input autoComplete="name" required maxLength={150} value={fullName} onChange={event => setFullName(event.target.value)}/></label>}
            <label className="auth-field">Email address<input type="email" placeholder="you@university.edu" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)}/></label>
            <PasswordField key={mode} name="promptlife-password" label="Password" value={password} onChange={setPassword} create={create}/>
            {create && <>
              <small>Use at least 12 characters.</small>
              <PasswordField name="promptlife-confirm" label="Confirm password" value={confirm} onChange={setConfirm} create/>
              <div className="auth-terms"><input id="auth-terms" type="checkbox" required checked={accepted} onChange={event => setAccepted(event.target.checked)}/><span><label htmlFor="auth-terms">I agree to the</label> <a href="/terms" target="_blank" rel="noreferrer">Terms of Use</a> and <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a></span></div>
            </>}
            <button className="sign-dialog-method sign-dialog-primary" type="submit">{busy === "email" ? (create ? "Creating account…" : "Signing in…") : (create ? "Create Account" : "Sign In")}</button>
          </fieldset>
        </form>
        <p className="auth-switch">{create ? "Already have an account? " : "Don’t have an account? "}<button type="button" className="auth-link" disabled={!!busy} onClick={() => changeMode(create ? "signin" : "create")}>{create ? "Sign In" : "Create Account"}</button></p>
      <div className="auth-divider">Social sign-in · Coming soon</div>
      <div role="group" aria-label="Social sign-in coming soon" style={{ display: "flex", justifyContent: "center", gap: 12 }}>
        {[
          { name: "Google", logo: <img src="/google-g.svg" width="21" height="21" alt="" /> },
          { name: "GitHub", logo: <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="#24292f"><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1.01 1.72 2.64 1.22 3.28.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.75 10.75 0 0 1 5.62 0c2.15-1.45 3.09-1.15 3.09-1.15.62 1.55.23 2.69.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.77 1.04.77 2.09v3.08c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z"/></svg> },
          { name: "LinkedIn", logo: <span aria-hidden="true" style={{ background: "#0a66c2", color: "white", fontFamily: "Arial, sans-serif", fontSize: 16, fontWeight: 700, lineHeight: "22px", width: 22, height: 22, textAlign: "center", borderRadius: 3 }}>in</span> },
          { name: "Handshake", logo: <span aria-hidden="true" style={{ background: "#d3f34b", color: "#172c49", fontWeight: 800, width: 22, height: 22, lineHeight: "22px", borderRadius: 4 }}>H</span> },
        ].map(({ name, logo }) => <button key={name} type="button" disabled aria-label={`${name} sign-in coming soon`} title={`${name} sign-in coming soon`} style={{ width: 46, height: 46, display: "grid", placeItems: "center", border: "1px solid #cbd7e5", borderRadius: 10, background: "white", cursor: "not-allowed", opacity: 0.75 }}>{logo}</button>)}
      </div>
  </section>;
}
