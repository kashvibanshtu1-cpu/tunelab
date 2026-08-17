import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { backendFetch } from "@/lib/api";
import type { MusicOut } from "@/lib/types";

type Params = { params: { id: string } };

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id: string }).id;

  const { data, error, status } = await backendFetch<MusicOut>(
    `/songs/${params.id}/generate-music`,
    { method: "POST", userId }
  );

  if (error) return NextResponse.json({ error }, { status });
  return NextResponse.json(data, { status: 202 });
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id: string }).id;

  const { data, error, status } = await backendFetch<MusicOut>(
    `/songs/${params.id}/music-status`,
    { method: "GET", userId }
  );

  if (error) return NextResponse.json({ error }, { status });
  return NextResponse.json(data);
}
