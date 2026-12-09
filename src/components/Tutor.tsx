"use client";
import { useState } from "react";
import { type Locale, tr } from "@/lib/i18n";

type Msg = { role: "user" | "assistant"; content: string };

export default function Tutor({ locale, code }: { locale: Locale; code: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function send() {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setText("");
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code, locale, messages: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setErr(tr(locale, "Entre na sua conta para usar o tutor.", "Log in to use the tutor."));
      } else if (res.status === 429) {
        setErr(tr(locale, "Muitas perguntas em pouco tempo. Espere alguns minutos.", "Too many questions in a short time. Wait a few minutes."));
      } else if (res.status === 503) {
        setErr(
          tr(
            locale,
            "O tutor ainda não está configurado neste site (falta ANTHROPIC_API_KEY no servidor).",
            "The tutor is not configured on this site yet (ANTHROPIC_API_KEY is missing on the server).",
          ),
        );
      } else if (!res.ok || !data.text) {
        setErr(tr(locale, "O tutor não respondeu. Tente de novo em instantes.", "The tutor did not answer. Try again in a moment."));
      } else {
        setMsgs([...next, { role: "assistant", content: data.text }]);
      }
    } catch {
      setErr(tr(locale, "Sem conexão com o servidor.", "Could not reach the server."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="box">
      <h3>{tr(locale, "Tutor com IA", "AI tutor")}</h3>
      <p className="muted" style={{ margin: 0 }}>
        {tr(
          locale,
          "Tire dúvidas, peça um quiz ou ajuda para planejar a entrega. A conversa não fica salva.",
          "Ask questions, request a quiz, or get help planning the deliverable. The conversation is not saved.",
        )}
      </p>
      <div className="chat" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.content}
          </div>
        ))}
        {busy && <div className="msg assistant muted">{tr(locale, "Pensando…", "Thinking…")}</div>}
      </div>
      {err && <p className="err">{err}</p>}
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label style={{ flex: 4 }}>
          {tr(locale, "Sua pergunta", "Your question")}
          <input id="tutor-q" type="text" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} />
        </label>
        <button className="btn" type="submit" disabled={busy || !text.trim()}>
          {tr(locale, "Enviar", "Send")}
        </button>
      </form>
    </div>
  );
}
