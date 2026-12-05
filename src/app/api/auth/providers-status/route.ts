import { NextResponse } from "next/server";
import { getOAuthAvailability } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(getOAuthAvailability());
}
