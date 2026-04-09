import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const product_id = searchParams.get("product_id");
  const sql = `select * from PRODUCT_COMMENT where Product_ID=${product_id} order by Comment_date desc`;

  return new Promise((resolve) => {
    db.query(sql, async (err, comments) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
      } else {
        try {
          // For each comment, fetch the user data
          const commentsWithUser = await Promise.all(
            (comments || []).map(async (comment) => {
              const userSql = `select * from USER where User_ID='${comment.User_ID}'`;
              return new Promise((resolveUser) => {
                db.query(userSql, (err2, users) => {
                  if (err2) {
                    console.log(err2);
                    comment.user = null;
                  } else {
                    comment.user = users[0] || null;
                  }
                  resolveUser(comment);
                });
              });
            })
          );

          resolve(NextResponse.json(commentsWithUser));
        } catch (error) {
          console.log(error);
          resolve(NextResponse.json(comments || []));
        }
      }
    });
  });
}

export async function POST(req) {
  try {
    const data = await req.json();
    const { Product_ID, User_ID, Comment, Comment_date } = data;
    
    if (!Product_ID || !User_ID || !Comment) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    // Database schema only has: Product_ID, User_ID, Comment, Comment_date
    const sql = `insert into PRODUCT_COMMENT (Product_ID, User_ID, Comment, Comment_date) values (?, ?, ?, ?)`;
    return new Promise((resolve) => {
      db.query(sql, [Product_ID, User_ID, Comment, Comment_date || new Date()], (err, result) => {
        if (err) {
          console.log(err);
          resolve(NextResponse.json({ error: "Failed to add comment" }, { status: 500 }));
        } else {
          resolve(NextResponse.json({ message: "Comment added successfully" }));
        }
      });
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
