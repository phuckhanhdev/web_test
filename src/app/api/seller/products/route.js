import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

/// Get all products
export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const seller_id = searchParams.get("seller_id");
  const sql = `call Get_all_product_of_seller('${seller_id}')`; //just get the title the first image and the first price of the product and the product id
  return new Promise((resolve, reject) => {
    db.query(sql, async (err, result) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.error(err));
      } else {
        const products = result[0] || [];
        
        // For products with NULL First_Option_Price, fetch options to get the price
        const enrichedProducts = await Promise.all(
          products.map(async (product) => {
            // If First_Option_Price is NULL or 0, fetch options
            if (!product.First_Option_Price || product.First_Option_Price === 0) {
              return new Promise((resolveProduct) => {
                const optionsSql = `SELECT Option_price, Option_name FROM PRODUCT_OPTION WHERE Product_ID = ? ORDER BY Option_number LIMIT 1`;
                db.query(optionsSql, [product.Product_ID], (err2, result2) => {
                  if (!err2 && result2 && result2.length > 0) {
                    // Use first option's price and name
                    product.First_Option_Price = result2[0].Option_price;
                    if (!product.First_Option_Name) {
                      product.First_Option_Name = result2[0].Option_name;
                    }
                  }
                  resolveProduct(product);
                });
              });
            }
            return product;
          })
        );
        
        resolve(NextResponse.json(enrichedProducts));
      }
    });
  });
}
