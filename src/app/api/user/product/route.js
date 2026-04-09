import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

/// Get product details
export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const user_id = searchParams.get("user_id");
  const product_id = searchParams.get("product_id");
  const sql1 = `SELECT * FROM PRODUCT WHERE Product_ID=${product_id}`;
  const sql2 = `SELECT * FROM PRODUCT_IMAGE WHERE Product_ID=${product_id}`;
  const sql3 = `SELECT * FROM PRODUCT_OPTION WHERE Product_ID=${product_id} ORDER BY Option_number ASC`;
  const sql4 = `SELECT COUNT(User_ID) as Likes
                FROM PRODUCT_LIKED
                WHERE Product_ID = ${product_id};`;
  const sql5 = `SELECT EXISTS(
              SELECT 1 
              FROM PRODUCT_LIKED 
              WHERE Product_ID = ${product_id} AND User_ID = '${user_id}'
              ) as IsLiked;`;

  const sql7 = `SELECT * FROM PRODUCT_DETAIL_DESCRIPTION WHERE Product_ID=${product_id}`;
  const sql18 = `SELECT * FROM DISCOUNT WHERE Product_ID = '${product_id}'`;

  return new Promise((resolve) => {
    db.query(sql1, (err, result1) => {
      if (err || !result1 || !result1[0]) {
        console.log(err || "Product not found");
        resolve(NextResponse.json({ error: "Product not found" }, { status: 404 }));
        return;
      }
      
      db.query(sql2, (err, result2) => {
        if (err) {
          console.log(err);
          resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
          return;
        }
        
        db.query(sql3, (err, result3) => {
          if (err) {
            console.log(err);
            resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
            return;
          }
          
          const seller_id = result1[0].Seller_ID;
          const sql6 = `SELECT * FROM USER WHERE User_ID='${seller_id}'`;
          db.query(sql6, (err, result4) => {
            if (err) {
              console.log(err);
              resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
              return;
            }
            
            db.query(sql4, (err, result5) => {
              if (err) {
                console.log(err);
                resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
                return;
              }
              
              db.query(sql5, (err, result6) => {
                if (err) {
                  console.log(err);
                  resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
                  return;
                }
                
                db.query(sql7, (err, result7) => {
                  if (err) {
                    console.log(err);
                    resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
                    return;
                  }
                  
                  db.query(sql18, (err, result8) => {
                    if (err) {
                      console.log(err);
                      resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
                      return;
                    }
                    
                    const product = {
                      ...result1[0],
                      images: result2 || [],
                      options: result3 || [],
                      seller: result4[0] || null,
                      likes: result5[0]?.Likes || 0,
                      isLiked: result6[0]?.IsLiked || 0,
                      description: result7 || [],
                      discount: result8 || [],
                    };
                    resolve(NextResponse.json(product));
                  });
                });
              });
            });
          });
        });
      });
    });
  });
}

// like product
export async function POST(req) {
  try {
    const data = await req.json();
    const { product_id, user_id } = data;
    
    if (!product_id || !user_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    const sql = `INSERT INTO PRODUCT_LIKED (Product_ID, User_ID) VALUES (?, ?)`;
    return new Promise((resolve) => {
      db.query(sql, [product_id, user_id], (err, result) => {
        if (err) {
          console.log(err);
          // Handle duplicate entry
          if (err.code === 'ER_DUP_ENTRY') {
            resolve(NextResponse.json({ message: "Product already liked" }));
          } else {
            resolve(NextResponse.json({ error: "Failed to like product" }, { status: 500 }));
          }
        } else {
          resolve(NextResponse.json({ message: "Product liked" }));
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
    const { product_id, user_id } = data;
    
    if (!product_id || !user_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    const sql = `DELETE FROM PRODUCT_LIKED WHERE Product_ID=? AND User_ID=?`;
    return new Promise((resolve) => {
      db.query(sql, [product_id, user_id], (err, result) => {
        if (err) {
          console.log(err);
          resolve(NextResponse.json({ error: "Failed to unlike product" }, { status: 500 }));
        } else {
          resolve(NextResponse.json({ message: "Product unliked" }));
        }
      });
    });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// Update totalLike
export async function PUT(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const product_id = searchParams.get("product_id");
  
  if (!product_id) {
    return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
  }
  
  return new Promise((resolve) => {
    const sqlGetLikes = `SELECT COUNT(User_ID) as Likes FROM PRODUCT_LIKED WHERE Product_ID = ?;`;
    db.query(sqlGetLikes, [product_id], (err, result) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.json({ error: "Database error" }, { status: 500 }));
        return;
      }
      
      const totalLikes = result[0]?.Likes || 0;
      const sqlUpdate = `UPDATE PRODUCT SET totalLike = ? WHERE Product_ID = ?;`;
      db.query(sqlUpdate, [totalLikes, product_id], (err2, result2) => {
        if (err2) {
          console.log(err2);
          resolve(NextResponse.json({ error: "Failed to update likes" }, { status: 500 }));
        } else {
          resolve(NextResponse.json({ message: "Total likes updated" }));
        }
      });
    });
  });
}
