import { NextResponse } from "next/server";
import { askGemini } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ fallback: true });
  }
  let query = "";
  try {
    const body = (await req.json()) as { query?: unknown };
    query = typeof body?.query === "string" ? body.query.slice(0, 400) : "";
  } catch {
    return NextResponse.json({ fallback: true });
  }
  if (!query.trim()) return NextResponse.json({ fallback: true });
  try {
    const result = await askGemini(query);
    return NextResponse.json({
      fallback: false,
      intro: result.intro,
      items: result.items,
      budget: result.budget,
    });
  } catch {
    return NextResponse.json({ fallback: true });
  }
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
