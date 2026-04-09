import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

/// Get order details by order_id
export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = url.searchParams;
  const order_id = searchParams.get("order_id");
  
  // Join ORDER_TABLE with USER table to get customer info
  const sql1 = `
    SELECT 
      o.*,
      u.FName AS Customer_FName,
      u.LName AS Customer_LName,
      u.Phone_Number AS Customer_phone_number,
      CONCAT(u.FName, ' ', u.LName) AS Customer_name
    FROM ORDER_TABLE o
    LEFT JOIN USER u ON o.Customer_ID = u.User_ID
    WHERE o.Order_ID = ?
  `;
  
  // Join ORDER_ITEM with PRODUCT and PRODUCT_IMAGE to get product details
  const sql2 = `
    SELECT 
      oi.*,
      p.Product_title,
      p.Product_description,
      po.Option_name,
      (SELECT Image_url FROM PRODUCT_IMAGE WHERE Product_ID = oi.Product_ID LIMIT 1) as Image_url
    FROM ORDER_ITEM oi
    LEFT JOIN PRODUCT p ON oi.Product_ID = p.Product_ID
    LEFT JOIN PRODUCT_OPTION po ON oi.Product_ID = po.Product_ID AND oi.Option_number = po.Option_number
    WHERE oi.Order_ID = ?
  `;
  
  return new Promise((resolve) => {
    db.query(sql1, [order_id], async (err, result) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
      } else {
        const order = result[0];
        db.query(sql2, [order_id], async (err2, result2) => {
          if (err2) {
            console.log(err2);
            resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
          } else {
            const order_items = result2;
            resolve(
              NextResponse.json({
                status: 200,
                body: {
                  order,
                  order_items,
                },
              })
            );
          }
        });
      }
    });
  });
}

/// Create order for user
export async function POST(req) {
  try {
    const data = await req.json();
    const {
      Seller_ID,
      Customer_ID,
      Address,
      Total_quantity,
      Total_price,
      Product_list,
      Customer_name,
      Customer_phone_number,
      Note,
      Shipping_company_ID,
      Payment_method_id,
      DiscountType,
      Discount_percentage,
    } = data;

    const Order_date = new Date().toISOString().slice(0, 10); // Format: YYYY-MM-DD for DATE type

    // Use direct INSERT instead of stored procedure (procedure has wrong column names)
    const sql = `
      INSERT INTO ORDER_TABLE (
        Seller_ID,
        Customer_ID,
        Address,
        Total_quantity,
        Order_date,
        Shipping_company_ID,
        Payment_method_id,
        Status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Waiting confirmation')
    `;

    const params = [
      Seller_ID,
      Customer_ID,
      Address,
      Total_quantity,
      Order_date,
      Shipping_company_ID || null,
      Payment_method_id || null,
    ];

    const sql2 = `CALL createOrderDetails(?, ?, ?, ?, ?, ?)`;

    return new Promise((resolve) => {
      // Insert order directly
      db.query(sql, params, async (err, result) => {
        if (err) {
          console.log("Create order error:", err);
          console.log("SQL:", sql);
          console.log("Params:", params);
          resolve(NextResponse.json({ 
            error: "Failed to create order",
            details: process.env.NODE_ENV === "development" ? err.message : undefined
          }, { status: 500 }));
        } else if (result && result.insertId) {
          const Order_ID = result.insertId;
          // Loop through Product_list and call createOrderDetails for each product
          try {
            for (const product of Product_list) {
              await new Promise((resolveItem, rejectItem) => {
                db.query(
                  sql2,
                  [
                    Order_ID,
                    product.Product_ID,
                    product.Option_number || 0,
                    product.Quantity || 1,
                    Discount_percentage || 0,
                    product.Original_price,
                  ],
                  (err2, result2) => {
                    if (err2) {
                      console.log("Create order item error:", err2);
                      rejectItem(err2);
                    } else {
                      resolveItem(result2);
                    }
                  }
                );
              });
            }
            resolve(NextResponse.json({ Order_ID }));
          } catch (itemError) {
            console.log("Order item error:", itemError);
            resolve(NextResponse.json({ error: "Failed to create order items" }, { status: 500 }));
          }
        } else {
          resolve(NextResponse.json({ error: "No results returned from order creation" }, { status: 500 }));
        }
      });
    });
  } catch (error) {
    console.log("Order creation error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
