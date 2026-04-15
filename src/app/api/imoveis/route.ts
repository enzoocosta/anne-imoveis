import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const page = Number(searchParams.get("page") ?? 1);
  const per_page = Number(searchParams.get("per_page") ?? 12);

  return NextResponse.json({
    imoveis: [],
    total: 0,
    page,
    per_page,
    total_pages: 0,
  });
}