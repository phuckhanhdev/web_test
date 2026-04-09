import { NextResponse } from "next/server";
import { verifyToken } from "@/config/auth";
import { Knock } from "@knocklabs/node";
import jwt from "jsonwebtoken";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

const knockClient = new Knock(process.env.NEXT_PUBLIC_KNOCK_SECRET);

export async function GET(req) {
  try {
    // Get token from cookie
    const token = req.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Verify token
    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      );
    }

    // Ensure user exists in Knock (this creates/updates the user in Knock)
    // This is the key step - users must be identified in Knock before they can use feeds
    try {
      await knockClient.users.identify(decoded.userId, {
        email: decoded.email,
      });
      console.log(`User ${decoded.userId} identified in Knock`);
    } catch (identifyError) {
      console.error("Error identifying user in Knock:", identifyError);
      // Continue anyway - user might already exist
    }

    // Generate a user token for client-side authentication
    // If Enhanced Security is enabled in Knock Dashboard, use signUserToken with signing key
    // Otherwise, we can generate a simple token or skip it (Knock will handle auth automatically)
    const secret = process.env.NEXT_PUBLIC_KNOCK_SECRET;
    const signingKey = process.env.KNOCK_SIGNING_KEY || secret;
    
    if (!secret) {
      throw new Error("NEXT_PUBLIC_KNOCK_SECRET is not set");
    }

    // If Enhanced Security is NOT enabled, we don't need a token at all
    // Knock will handle authentication automatically with just userId and apiKey
    // Only generate a token if Enhanced Security is enabled (requires KNOCK_SIGNING_KEY)
    let userToken = null;
    
    if (process.env.KNOCK_SIGNING_KEY && process.env.KNOCK_SIGNING_KEY !== secret) {
      // Enhanced Security is enabled - generate token with signing key
      try {
        userToken = await Knock.signUserToken(decoded.userId, {
          signingKey: process.env.KNOCK_SIGNING_KEY,
          expiresInSeconds: 3600, // 1 hour in seconds
        });
        console.log("Generated token with Enhanced Security");
      } catch (signError) {
        console.error("Error signing user token with Enhanced Security:", signError);
        throw new Error("Failed to generate token with Enhanced Security. Please verify KNOCK_SIGNING_KEY is correct.");
      }
    } else {
      // Enhanced Security is NOT enabled - no token needed
      // Knock will authenticate automatically with userId and apiKey
      console.log("Enhanced Security not enabled - no token needed");
    }

    return NextResponse.json({
      token: userToken, // Will be null if Enhanced Security is disabled
      userId: decoded.userId,
    });
  } catch (error) {
    console.error("Knock token generation error:", error);
    console.error("Error details:", error.message, error.stack);
    return NextResponse.json(
      { 
        error: "Failed to generate Knock token",
        details: process.env.NODE_ENV === "development" ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

