import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { backendFetch } from "@/lib/api";
import type { Song } from "@/lib/types";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id: string }).id;
  const { data, error, status } = await backendFetch<Song>(`/songs/${params.id}`, {
    method: "GET",
    userId,
  });

  if (error) return NextResponse.json({ error }, { status });
  return NextResponse.json(data);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id: string }).id;
  const { error, status } = await backendFetch<null>(`/songs/${params.id}`, {
    method: "DELETE",
    userId,
  });

  if (error && status !== 204) return NextResponse.json({ error }, { status });
  return new NextResponse(null, { status: 204 });
}
