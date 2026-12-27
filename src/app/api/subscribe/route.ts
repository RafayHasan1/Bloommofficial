import { NextResponse } from "next/server";
import { saveSubscriber } from "@/lib/db";
import { isEmail } from "@/lib/format";

const TOPICS = new Set(["newsletter", "Nails", "Mehendi stickers"]);

export async function POST(req: Request) {
  let body: { email?: string; topic?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const email = (body.email || "").trim().slice(0, 120);
  const topic = TOPICS.has(body.topic || "") ? (body.topic as string) : "newsletter";
  if (!isEmail(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });

  try {
    await saveSubscriber(email, topic);
  } catch (err) {
    console.error("Could not save subscriber", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
