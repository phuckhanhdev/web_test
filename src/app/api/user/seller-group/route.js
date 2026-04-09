import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

export async function POST(req) {
  try {
    const data = await req.json();
    const { user_id } = data;

    if (!user_id) {
      return NextResponse.json(
        { error: "user_id is required" },
        { status: 400 }
      );
    }

    const sql = `
      INSERT INTO USER_GROUPS (User_ID, Group_Name) 
      VALUES (?, 'seller')
      ON DUPLICATE KEY UPDATE Group_Name = 'seller'
    `;

    return new Promise((resolve, reject) => {
      db.query(sql, [user_id], (err, result) => {
        if (err) {
          console.error("Error adding user to seller group:", err);
          resolve(
            NextResponse.json(
              { error: "Failed to add user to seller group" },
              { status: 500 }
            )
          );
        } else {
          resolve(
            NextResponse.json({
              message: "User added to seller group successfully",
            })
          );
        }
      });
    });
  } catch (error) {
    console.error("Error in POST /api/user/seller-group:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

