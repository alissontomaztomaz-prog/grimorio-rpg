"use client";

import { FormEvent, useEffect, useState } from "react";
import { BookOpen, LockKeyhole, ShieldCheck } from "lucide-react";
import GameApp from "./GameApp";

export default function Home() {
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => { setEnabled(Boolean(result.enabled)); setAuthenticated(Boolean(result.authenticated)); })
      .catch(() => { setError("Não consegui verificar o acesso. Atualize a página e tente novamente."); })
      .finally(() => setChecked(true));
  }, []);

  async function login(event: FormEvent) {
    event.preventDefault();
    if (!password || busy) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível entrar.");
      setAuthenticated(true); setPassword("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível entrar.");
    } finally { setBusy(false); }
  }

  if (!checked) return <main className="loading-screen"><div className="sigil">G</div><p>Verificando acesso…</p></main>;
  if (authenticated) return <GameApp />;

  return <main className="auth-shell"><section className="auth-card"><div className="auth-mark"><BookOpen size={23} /></div><span className="eyebrow">GRIMÓRIO · RPG SOLO</span><h1>Seu livro de aventuras.</h1><p>Este jogo é de uso pessoal. Digite a senha definida pelo dono do site para continuar.</p>{!enabled && <div className="error-note"><strong>Configuração pendente</strong><span>O proprietário precisa adicionar APP_PASSWORD, SESSION_SECRET e GEMINI_API_KEY nas variáveis de ambiente do Vercel.</span></div>}<form onSubmit={login}><label className="field-label" htmlFor="site-password">Senha de acesso<input id="site-password" className="text-input" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" maxLength={200} disabled={!enabled || busy} /></label><button className="button button-primary auth-submit" type="submit" disabled={!enabled || busy || !password}><LockKeyhole size={15} /> {busy ? "Verificando…" : "Entrar"}</button></form>{error && <div className="auth-error">{error}</div>}<div className="auth-foot"><ShieldCheck size={14} /> A chave da Gemini nunca é enviada ao navegador.</div></section></main>;
}
