import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const order_id = searchParams.get("order_id");
  const sql = `call Get_Order_Detail_Seller('${order_id}')`;
  return new Promise((resolve) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
      } else {
        resolve(NextResponse.json(result[0] || []));
      }
    });
  });
}

export async function PUT(req) {
  try {
    const data = await req.json();
    const { Status, Expected_delivery_date, Order_ID } = data;
    const sql = `UPDATE ORDER_TABLE SET Status = '${Status}', Expected_delivery_date = '${Expected_delivery_date}' WHERE Order_ID = '${Order_ID}'`;
    return new Promise((resolve) => {
      db.query(sql, (err, result) => {
        if (err) {
          console.log(err);
          resolve(NextResponse.json({ error: "Failed to update order" }, { status: 500 }));
        } else {
          resolve(NextResponse.json({ success: true, result }));
        }
      });
    });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const data = await req.json();
    const { Order_ID } = data;
    const sqlOrderItem = `DELETE FROM ORDER_ITEM WHERE Order_ID = '${Order_ID}'`;
    const sqlOrderTable = `DELETE FROM ORDER_TABLE WHERE Order_ID = '${Order_ID}'`;
    return new Promise((resolve) => {
      // Delete order items first (foreign key constraint)
      db.query(sqlOrderItem, (err) => {
        if (err) {
          console.log(err);
          resolve(NextResponse.json({ error: "Failed to delete order items" }, { status: 500 }));
        } else {
          db.query(sqlOrderTable, (err2) => {
            if (err2) {
              console.log(err2);
              resolve(NextResponse.json({ error: "Failed to delete order" }, { status: 500 }));
            } else {
              resolve(NextResponse.json({ message: "Order deleted successfully" }));
            }
          });
        }
      });
    });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
