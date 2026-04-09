import { NextResponse } from "next/server";
import { verifyCode, createUser, createToken, hashPassword } from "@/config/auth";
import connectToDatabase from "@/config/db";

// Force dynamic rendering - this route uses database and cookies
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

export async function POST(req) {
  try {
    const { email, code, password, userData } = await req.json();

    if (!email || !code || !password) {
      return NextResponse.json(
        { error: "Email, code, and password are required" },
        { status: 400 }
      );
    }

    // Verify the code
    const isValid = await verifyCode(email, code);
    
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid or expired verification code" },
        { status: 400 }
      );
    }

    // Hash password and create user
    const hashedPassword = hashPassword(password);
    const { userId } = await createUser(email, hashedPassword, userData || {});

    // Create JWT token
    const token = createToken(userId, email);

    // Set HTTP-only cookie
    const response = NextResponse.json({
      message: "Account created successfully",
      userId,
      email,
    });

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
