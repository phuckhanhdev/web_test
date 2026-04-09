import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

export async function POST(req) {
  const data = await req.json();
  const { shopName, shippingCompanyList, User_ID, shopImg, shopAddress } = data;
  const sql = `UPDATE USER SET Shop_name=?, IsSeller=true, Shop_image=?, Shop_address=? WHERE User_id=?`;
  
  return new Promise((resolve, reject) => {
    db.query(sql, [shopName, shopImg, shopAddress, User_ID], (err, result) => {
      if (err) {
        console.log(err);
        return resolve(NextResponse.json({ error: err.message }, { status: 500 }));
      }
      
      // Insert shipping companies and link to seller
      let completed = 0;
      const total = shippingCompanyList.length;
      
      if (total === 0) {
        return resolve(NextResponse.json({ message: "Seller Information Updated Successfully" }));
      }
      
      shippingCompanyList.forEach((company) => {
        // First insert the shipping company
        const insertCompany = `INSERT INTO SHIPPING_COMPANY (Company_name) VALUES (?)`;
        db.query(insertCompany, [company], (err, result) => {
          if (err) {
            console.log(err);
            completed++;
            if (completed === total) {
              resolve(NextResponse.json({ message: "Seller Information Updated Successfully" }));
            }
          } else {
            // Then link it to the seller
            const companyId = result.insertId;
            const linkSeller = `INSERT INTO SHIPPING_COMPANY_OF_SELLER (Company_ID, Seller_ID) VALUES (?, ?)`;
            db.query(linkSeller, [companyId, User_ID], (err) => {
              if (err) console.log(err);
              completed++;
              if (completed === total) {
                resolve(NextResponse.json({ message: "Seller Information Updated Successfully" }));
              }
            });
          }
        });
      });
    });
  });
}

export async function GET(req) {
  const url = new URL(req.url);
  const searchParams = new URLSearchParams(url.searchParams);
  const seller_id = searchParams.get("seller_id");
  const sql = `call Get_Seller_Information('${seller_id}')`;
  return new Promise((resolve, reject) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        resolve(NextResponse.error(err));
      } else {
        resolve(NextResponse.json(result[0]));
      }
    });
  });
}
export async function PUT(req) {
  const data = await req.json();
  const { shopName, User_ID, shopImg } = data;
  const sql = `UPDATE USER SET Shop_name='${shopName}', Shop_image = '${shopImg}' WHERE User_id='${User_ID}'`;

  return new Promise((resolve, reject) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        reject(NextResponse.error(err));
      } else {
        resolve(
          NextResponse.json({
            message: "Shop Information Updated Successfully",
          })
        );
      }
    });
  });
}
