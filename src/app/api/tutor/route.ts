import { NextResponse } from "next/server";
import { courses } from "@/lib/curriculum";
import { currentUser, rateLimited, sameOrigin } from "@/lib/server/auth";

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  // Só para quem está logado: assim visitantes anônimos não gastam a cota da chave.
  if (!(await sameOrigin())) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!(await currentUser().catch(() => null))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (await rateLimited("tutor", 30, 10 * 60 * 1000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: "no_key" }, { status: 503 });

  let body: { code?: string; locale?: string; messages?: Msg[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const course = courses.find((c) => c.code === body.code);
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!course || messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const lang = body.locale === "en" ? "English" : "Brazilian Portuguese";
  const system = [
    `You are a study tutor inside a self-study site whose programs prepare people to become Forward Deployed Engineers (FDE), Sales Engineers (pre-sales) and startup founders.`,
    `The student may be anywhere from a beginner to an experienced engineer; gauge their level from how they write and adapt. They are studying the course ${course.code}: ${course.title.en}.`,
    `Why this course matters: ${course.why.en}`,
    `Course materials:\n${course.resources.map((r) => `- ${r.inst}: ${r.title.en}${r.url ? ` (${r.url})` : ""}`).join("\n")}`,
    `Practical deliverable: ${course.deliverable.en}`,
    `Answer in ${lang}. Be concrete and brief. Explain concepts, quiz the student when asked, and help plan the deliverable without writing all of it for them.`,
    `You have not read the course materials themselves: when a question depends on what a specific lecture says, say so and point to the material to check.`,
  ].join("\n\n");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.TUTOR_MODEL || "claude-haiku-5-5",
      max_tokens: 1024,
      system,
      messages,
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("tutor upstream error", res.status, detail.slice(0, 500));
    return NextResponse.json({ error: "upstream", status: res.status }, { status: 502 });
  }
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = (data.content ?? [])
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("");
  return NextResponse.json({ text });
}
