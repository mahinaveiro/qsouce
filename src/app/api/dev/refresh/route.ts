import { NextResponse } from "next/server";

export async function POST(request: Request) {
  return NextResponse.redirect(new URL("/feed?message=app-shell-refreshed", request.url));
}
