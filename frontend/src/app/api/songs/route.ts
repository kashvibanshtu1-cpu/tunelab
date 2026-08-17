import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { backendFetch } from "@/lib/api";
import type { Song } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const body = await req.json();

  const { data, error, status } = await backendFetch<Song>("/songs", {
    method: "POST",
    userId,
    body: JSON.stringify(body),
  });

  if (error) return NextResponse.json({ error }, { status });
  return NextResponse.json(data, { status: 201 });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  const { data, error, status } = await backendFetch<Song[]>("/songs", {
    method: "GET",
    userId,
  });

  if (error) return NextResponse.json({ error }, { status });
  return NextResponse.json(data);
}
