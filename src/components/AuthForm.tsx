"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { login, signup } from "@/lib/auth";

export default function AuthForm({ locale, mode }: { locale: Locale; mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const isSignup = mode === "signup";
  const messages: Record<string, string> = {
    invalid_email: tr(locale, "Digite um e-mail válido.", "Enter a valid email."),
    weak_password: tr(locale, "A senha precisa ter pelo menos 10 caracteres.", "The password needs at least 10 characters."),
    email_taken: tr(locale, "Já existe uma conta com este e-mail. Entre com ela.", "An account with this email already exists. Log in instead."),
    invalid_credentials: tr(locale, "E-mail ou senha incorretos.", "Wrong email or password."),
    rate_limited: tr(locale, "Muitas tentativas. Espere alguns minutos e tente de novo.", "Too many attempts. Wait a few minutes and try again."),
    config: tr(locale, "O servidor ainda não está configurado (banco de dados ou chave). Veja o README.", "The server is not configured yet (database or key). See the README."),
    network: tr(locale, "Sem conexão com o servidor.", "Could not reach the server."),
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (isSignup && password.length < 10) return setErr(messages.weak_password);
    setBusy(true);
    setErr("");
    const code = await (isSignup ? signup(email, password) : login(email, password));
    setBusy(false);
    if (code) setErr(messages[code] ?? tr(locale, "Não foi possível concluir. Tente de novo.", "Could not complete this. Try again."));
    else router.push(`/${locale}`);
  }
  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Sua conta", "Your account")}</div>
        <h1>{isSignup ? tr(locale, "Criar conta", "Create account") : tr(locale, "Entrar", "Log in")}</h1>
        <p>
          {isSignup
            ? tr(locale, "Com uma conta, seu progresso, anotações e vagas ficam salvos e acompanham você em qualquer aparelho. O que você já marcou neste navegador vai junto.", "With an account, your progress, notes and job tracker are saved and follow you to any device. Whatever you already marked in this browser comes along.")
            : tr(locale, "Entre para carregar o progresso salvo na sua conta.", "Log in to load the progress saved in your account.")}
        </p>
      </div>
      <form className="box" onSubmit={submit} style={{ maxWidth: 460 }}>
        <div style={{ display: "grid", gap: 12 }}>
          <label className="label" htmlFor="email" style={{ marginBottom: -8 }}>E-mail</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="label" htmlFor="password" style={{ marginBottom: -8 }}>{tr(locale, "Senha", "Password")}</label>
          <input id="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} required minLength={isSignup ? 10 : 1} maxLength={200} value={password} onChange={(e) => setPassword(e.target.value)} />
          {isSignup && (
            <p className="muted" style={{ fontSize: ".85rem", margin: 0 }}>
              {tr(locale, "Mínimo de 10 caracteres. Ainda não há recuperação de senha por e-mail: guarde a sua num gerenciador de senhas.", "At least 10 characters. There is no email password recovery yet: keep yours in a password manager.")}
            </p>
          )}
          {err && <p className="err" role="alert" style={{ margin: 0 }}>{err}</p>}
          <button className="btn" type="submit" disabled={busy}>
            {busy ? tr(locale, "Aguarde…", "Please wait…") : isSignup ? tr(locale, "Criar conta", "Create account") : tr(locale, "Entrar", "Log in")}
          </button>
        </div>
      </form>
      <p className="muted">
        {isSignup ? tr(locale, "Já tem conta? ", "Already have an account? ") : tr(locale, "Ainda não tem conta? ", "No account yet? ")}
        <Link href={`/${locale}/${isSignup ? "login" : "signup"}`}>{isSignup ? tr(locale, "Entrar", "Log in") : tr(locale, "Criar conta", "Create account")}</Link>
      </p>
    </>
  );
}
