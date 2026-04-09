import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

export async function POST(req) {
  try {
    const data = await req.json();
    const { sellerId, name, type, discountValue, start, end } = data;
    
    // Map frontend voucher types to database enum values
    // Database accepts: 'Percentage', 'Fixed'
    // Frontend sends: 'Discount', 'Ship', 'Freeship'
    let dbType = 'Percentage'; // Default
    if (type === 'Discount' || type === 'Freeship' || type === 'Ship') {
      dbType = 'Percentage';
    } else if (type === 'Fixed') {
      dbType = 'Fixed';
    }
    
    // Use direct INSERT instead of stored procedure that doesn't exist
    const sql = `
      INSERT INTO SHOP_VOUCHER (Seller_ID, Voucher_Name, Type, Discount_Value, Start, End)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    return new Promise((resolve) => {
      db.query(sql, [sellerId, name, dbType, discountValue, start, end], (err, result) => {
        if (err) {
          console.log("Voucher insert error:", err);
          resolve(NextResponse.json({ 
            success: false, 
            message: "Failed to add voucher",
            error: err.message 
          }, { status: 500 }));
        } else {
          resolve(
            NextResponse.json({
              success: true,
              message: "Voucher added successfully",
              voucherId: result.insertId
            })
          );
        }
      });
    });
  } catch (error) {
    console.log("Voucher API error:", error);
    return NextResponse.json({ 
      success: false, 
      message: "Server error" 
    }, { status: 500 });
  }
}

export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const seller_id = searchParams.get("seller_id");
  
  const sql = `SELECT * FROM SHOP_VOUCHER WHERE Seller_ID = ?`;
  
  return new Promise((resolve) => {
    db.query(sql, [seller_id], (err, result) => {
      if (err) {
        console.log("Voucher fetch error:", err);
        resolve(NextResponse.json([], { status: 200 }));
      } else {
        resolve(NextResponse.json(result));
      }
    });
  });
}

export async function DELETE(req) {
  try {
    const data = await req.json();
    const { voucherId } = data;
    
    // Handle array of voucher IDs
    const ids = Array.isArray(voucherId) ? voucherId : [voucherId];
    const placeholders = ids.map(() => '?').join(',');
    const sql = `DELETE FROM SHOP_VOUCHER WHERE Voucher_ID IN (${placeholders})`;
    
    return new Promise((resolve) => {
      db.query(sql, ids, (err, result) => {
        if (err) {
          console.log("Voucher delete error:", err);
          resolve(NextResponse.json({ 
            success: false, 
            message: "Failed to delete voucher" 
          }, { status: 500 }));
        } else {
          resolve(
            NextResponse.json({
              success: true,
              message: "Voucher deleted successfully",
            })
          );
        }
      });
    });
  } catch (error) {
    console.log("Voucher delete error:", error);
    return NextResponse.json({ 
      success: false, 
      message: "Server error" 
    }, { status: 500 });
  }
}
