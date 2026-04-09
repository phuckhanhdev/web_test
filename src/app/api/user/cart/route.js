import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

/// get list of product in cart of user
export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const user_id = searchParams.get("user_id");
  
  if (!user_id) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 });
  }
  
  const sql = "call Get_Cart(?)";
  return new Promise((resolve) => {
    db.query(sql, [user_id], (err, result) => {
      if (err) {
        console.log("Get cart error:", err);
        resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
      } else {
        // All items from Get_Cart are cart items (not checked out yet)
        // The isChecked field doesn't exist in the database, so all items go to cart
        const cartItems = result[0] || [];
        
        // Group items by Seller_ID
        const groupedCart = Object.values(
          cartItems.reduce((acc, item) => {
            (acc[item.Seller_ID] = acc[item.Seller_ID] || []).push(item);
            return acc;
          }, {})
        );

        resolve(
          NextResponse.json({ cart: groupedCart, checkout: [] })
        );
      }
    });
  });
}

//add product to cart
export async function POST(req) {
  try {
    const data = await req.json();
    const { product_id, user_id, option_number, quantity } = data;
    
    if (!product_id || !user_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    const sql = `call Add_To_Cart(${product_id},'${user_id}',${option_number || 0},${quantity || 1})`;
    return new Promise((resolve) => {
      db.query(sql, (err, result) => {
        if (err) {
          console.log("Add to cart error:", err);
          resolve(NextResponse.json({ error: "Failed to add to cart" }, { status: 500 }));
        } else {
          resolve(NextResponse.json({ message: "Added to cart" }));
        }
      });
    });
  } catch (error) {
    console.log("Add to cart error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

///delete product out of cart
export async function DELETE(req) {
  try {
    const data = await req.json();
    const { product_id, user_id, option_number } = data;
    const sql = `call Remove_From_Cart(${product_id},'${user_id}',${option_number})`;
    return new Promise((resolve) => {
      db.query(sql, (err, result) => {
        if (err) {
          console.log(err);
          resolve(NextResponse.json({ error: "Failed to remove from cart" }, { status: 500 }));
        } else {
          resolve(NextResponse.json({ message: "Removed from cart" }));
        }
      });
    });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

//update quantity of product in cart
export async function PUT(req) {
  try {
    const data = await req.json();
    const { operation, product_id, user_id, option_number, quantity } = data;

    // updateIsChecked is no longer needed - the IsChecked column doesn't exist
    // Items are simply removed from cart when an order is created
    if (operation === "updateIsChecked") {
      return NextResponse.json({ message: "Operation successful" });
    }

    if (operation === "updateQuantity") {
      const sql = `call Update_Cart_Quantity(${product_id},'${user_id}',${option_number},${quantity})`;
      return new Promise((resolve) => {
        db.query(sql, (err, result) => {
          if (err) {
            console.log(err);
            resolve(NextResponse.json({ error: "Operation failed" }, { status: 500 }));
          } else {
            resolve(NextResponse.json({ message: "Operation successful" }));
          }
        });
      });
    }

    return NextResponse.json({ error: "Invalid operation" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
// Path: src/app/api/user/cart/route.js
