import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { backendFetch } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as { id: string }).id;

  const { data, error, status } = await backendFetch<DashboardStats>(
    "/dashboard/stats",
    { method: "GET", userId }
  );

  if (error) return NextResponse.json({ error }, { status });
  return NextResponse.json(data);
}
