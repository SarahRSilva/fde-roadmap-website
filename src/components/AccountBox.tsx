"use client";
import Link from "next/link";
import { useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { deleteAccount, useAuth } from "@/lib/auth";

export default function AccountBox({ locale }: { locale: Locale }) {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  if (auth.status !== "user") {
    return (
      <div className="box">
        <h3>{tr(locale, "Conta", "Account")}</h3>
        <p className="muted">{tr(locale, "Sem conta, seus dados ficam só neste navegador. Crie uma para salvar o progresso e usar em outros aparelhos.", "Without an account, your data lives only in this browser. Create one to save your progress and use it on other devices.")}</p>
        <div className="form">
          <Link className="btn" href={`/${locale}/signup`}>{tr(locale, "Criar conta", "Create account")}</Link>
          <Link className="btn ghost" href={`/${locale}/login`}>{tr(locale, "Entrar", "Log in")}</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="box">
      <h3>{tr(locale, "Conta", "Account")}</h3>
      <p>{auth.email}</p>
      <p className="muted">{tr(locale, "Seu progresso é salvo na conta a cada alteração, cifrado no banco de dados.", "Your progress is saved to the account on every change, encrypted in the database.")}</p>
      {!open ? (
        <button className="btn ghost" onClick={() => setOpen(true)}>{tr(locale, "Excluir minha conta", "Delete my account")}</button>
      ) : (
        <form className="form" onSubmit={async (e) => { e.preventDefault(); const c = await deleteAccount(pw); if (c) setErr(c === "invalid_credentials" ? tr(locale, "Senha incorreta.", "Wrong password.") : tr(locale, "Não foi possível excluir. Tente de novo.", "Could not delete. Try again.")); }}>
          <label>{tr(locale, "Confirme com sua senha. A conta e todos os dados são apagados e não há como desfazer.", "Confirm with your password. The account and all its data are erased and this cannot be undone.")}
            <input id="del-pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
          </label>
          <button className="btn" type="submit">{tr(locale, "Excluir definitivamente", "Delete permanently")}</button>
          <button className="btn ghost" type="button" onClick={() => { setOpen(false); setErr(""); }}>{tr(locale, "Cancelar", "Cancel")}</button>
        </form>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}
