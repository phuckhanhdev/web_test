import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();
export async function POST(req) {
  const data = await req.json();
  const { User_ID, Phone_Number, Email, Address, FName, LName, Date_of_birth } =
    data;

  const sql = `call Insert_User_Information('${User_ID}', '${Phone_Number}', '${Email}', '${FName}', '${LName}', '${Date_of_birth}')`;

  return new Promise((resolve) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        // Handle duplicate entry - user already exists, try to update instead
        if (err.code === 'ER_DUP_ENTRY') {
          const updateSql = `call Update_User_Information('${User_ID}', '${Phone_Number}', '${FName}', '${LName}', '${Date_of_birth}')`;
          db.query(updateSql, (updateErr) => {
            if (updateErr) {
              console.log(updateErr);
              resolve(NextResponse.json({ error: "Failed to update user" }, { status: 500 }));
            } else {
              // Also update/insert address
              const addressSql = `INSERT INTO USER_ADDRESS (User_ID, Address) VALUES ('${User_ID}', '${Address}') ON DUPLICATE KEY UPDATE Address = '${Address}'`;
              db.query(addressSql, () => {});
              resolve(NextResponse.json({ message: "success" }));
            }
          });
        } else {
          resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
        }
      } else {
        const sql2 = `INSERT INTO USER_ADDRESS (User_ID, Address) VALUES ('${User_ID}', '${Address}')`;
        db.query(sql2, (err2) => {
          if (err2) {
            console.log(err2);
          }
        });
        resolve(NextResponse.json({ message: "success" }));
      }
    });
  });
}

export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const user_id = searchParams.get("user_id");
  const sql = `call Get_User_Information('${user_id}')`;
  const sql2 = `select Address from USER_ADDRESS where User_ID = '${user_id}'`;
  return new Promise((resolve) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
      } else {
        db.query(sql2, (err2, result2) => {
          if (err2) {
            console.log(err2);
            resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
          } else {
            resolve(
              NextResponse.json({
                user: result[0][0],
                address: result2,
              })
            );
          }
        });
      }
    });
  });
}

/// just update Name and Date_of_birth and Phone Number
export async function PUT(req) {
  const data = await req.json();
  const { User_ID, Phone_Number, FName, LName, Date_of_birth } = data; /// address is array
  const sql = `call Update_User_Information('${User_ID}', '${Phone_Number}', '${FName}', '${LName}', '${Date_of_birth}')`;
  return new Promise((resolve) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
      } else {
        resolve(NextResponse.json({ message: "success" }));
      }
    });
  });
}
