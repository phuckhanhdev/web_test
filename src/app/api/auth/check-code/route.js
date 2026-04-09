import { NextResponse } from "next/server";
import { verifyCode } from "@/config/auth";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and code are required" },
        { status: 400 }
      );
    }

    // Verify the code (without deleting it, just check validity)
    const isValid = await verifyCode(email, code, false);
    
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid or expired verification code" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Code is valid",
      valid: true,
    });
  } catch (error) {
    console.error("Code check error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

