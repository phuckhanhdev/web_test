import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

/// Get all products
export async function POST(req) {
  const data = await req.json();
  const { searchValue, user_id } = data;
  console.log(searchValue);
  
  // Combined search query: search by product name, description, and shop name
  const searchSql = `
    SELECT DISTINCT p.Product_ID
    FROM PRODUCT p
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    WHERE p.Product_title LIKE CONCAT('%', ?, '%')
       OR p.Product_description LIKE CONCAT('%', ?, '%')
       OR u.Shop_name LIKE CONCAT('%', ?, '%')
  `;

  return new Promise((resolve, reject) => {
    db.query(searchSql, [searchValue, searchValue, searchValue], (err, result) => {
      if (err) {
        console.log(err);
        reject(err);
        return;
      }
      
      // Direct SQL queries return result as array directly (not result[0])
      const rows = Array.isArray(result) ? result : [];
      const uniqueArray = Array.from(
        new Set(rows.map((item) => item.Product_ID))
      ); // Extract only unique Product_IDs

      // Handle empty results
      if (uniqueArray.length === 0) {
        resolve(NextResponse.json([]));
        return;
      }

      // Fetch all product details in one optimized query
      const productIdsPlaceholder = uniqueArray.map(() => '?').join(',');
      const productDetailSql = `
        SELECT 
          p.Product_ID,
          p.Seller_ID,
          p.Product_title,
          p.Product_description,
          p.Category_ID,
          COALESCE(MIN(po.Option_price), 0) AS First_Option_Price,
          COALESCE(MIN(po.Option_name), '') AS First_Option_Name,
          MIN(pi.Image_url) AS First_Image,
          u.*,
          IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked
        FROM PRODUCT p
        LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID
        LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
        LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = ?
        LEFT JOIN USER u ON p.Seller_ID = u.User_ID
        WHERE p.Product_ID IN (${productIdsPlaceholder})
        GROUP BY p.Product_ID
      `;

      db.query(productDetailSql, [user_id, ...uniqueArray], (err, products) => {
        if (err) {
          console.log(err);
          reject(err);
          return;
        }
        
        // Direct SQL query returns array directly
        resolve(NextResponse.json(products || []));
      });
    });
  });
}
