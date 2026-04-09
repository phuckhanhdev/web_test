import connectToDatabase from "@/config/db";
import { NextResponse } from "next/server";

// Force dynamic rendering - this route uses database
export const dynamic = 'force-dynamic';

const db = connectToDatabase();

//Posting product for seller
export async function POST(req) {
  const data = await req.json();
  const {
    productTitle,
    productDescription,
    productOptionList, // list option [{optionName,optionPrice}]
    productImageList, //list image [{imageURL}]
    productDescriptionList, //list description [{title,content}]
    sellerID,
    categoryID,
    region_id,
    province_id,
  } = data;

  // Convert categoryID to number to ensure proper type
  const categoryIdNum = parseInt(categoryID, 10);
  const regionIdNum = parseInt(region_id, 10);
  const provinceIdNum = parseInt(province_id, 10);

  // Validate that categoryID, region_id, and province_id are valid numbers
  if (isNaN(categoryIdNum) || isNaN(regionIdNum) || isNaN(provinceIdNum)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid category, region, or province ID",
      },
      { status: 400 }
    );
  }

  // Validate that the category exists
  const checkCategorySql = `SELECT Category_ID FROM CATEGORY WHERE Category_ID = ?`;
  const checkRegionSql = `SELECT Region_id FROM REGIONS WHERE Region_id = ?`;
  const checkProvinceSql = `SELECT Province_id FROM PROVINCES WHERE Province_id = ?`;

  return new Promise((resolve, reject) => {
    // First, validate that category exists
    db.query(checkCategorySql, [categoryIdNum], (err, categoryResult) => {
      if (err) {
        console.log("Error checking category:", err);
        return reject(
          NextResponse.json(
            {
              success: false,
              message: "Error validating category",
              error: err.message,
            },
            { status: 500 }
          )
        );
      }

      if (!categoryResult || categoryResult.length === 0) {
        return reject(
          NextResponse.json(
            {
              success: false,
              message: `Category with ID ${categoryIdNum} does not exist. Please ensure the category exists in the database.`,
            },
            { status: 400 }
          )
        );
      }

      // Validate that region exists
      db.query(checkRegionSql, [regionIdNum], (err, regionResult) => {
        if (err) {
          console.log("Error checking region:", err);
          return reject(
            NextResponse.json(
              {
                success: false,
                message: "Error validating region",
                error: err.message,
              },
              { status: 500 }
            )
          );
        }

        if (!regionResult || regionResult.length === 0) {
          return reject(
            NextResponse.json(
              {
                success: false,
                message: `Region with ID ${regionIdNum} does not exist. Please ensure the region exists in the database.`,
              },
              { status: 400 }
            )
          );
        }

        // Validate that province exists
        db.query(checkProvinceSql, [provinceIdNum], (err, provinceResult) => {
          if (err) {
            console.log("Error checking province:", err);
            return reject(
              NextResponse.json(
                {
                  success: false,
                  message: "Error validating province",
                  error: err.message,
                },
                { status: 500 }
              )
            );
          }

          if (!provinceResult || provinceResult.length === 0) {
            return reject(
              NextResponse.json(
                {
                  success: false,
                  message: `Province with ID ${provinceIdNum} does not exist. Please ensure the province exists in the database.`,
                },
                { status: 400 }
              )
            );
          }

          // Escape single quotes in strings to prevent SQL injection
          const escapedSellerID = sellerID.replace(/'/g, "''");
          const escapedProductTitle = productTitle.replace(/'/g, "''");
          const escapedProductDescription = productDescription.replace(/'/g, "''");

          const sql1 = `call Add_Product('${escapedSellerID}','${escapedProductTitle}','${escapedProductDescription}',${categoryIdNum},${regionIdNum},${provinceIdNum})`;
          const sql2 = `call Add_Product_Option(?,?,?,?,?,?)`;
          const sql4 = `call Add_Product_Detail_Description(?,?,?,?)`;
          const sql3 = `call Add_Product_Image(?,?)`;

          // Now proceed with adding the product
          db.query(sql1, (err, result) => {
            if (err) {
              console.log("Error adding product:", err);
              // Provide more specific error message
              if (err.code === "ER_NO_REFERENCED_ROW_2") {
                return reject(
                  NextResponse.json(
                    {
                      success: false,
                      message: `Foreign key constraint failed. The category (ID: ${categoryIdNum}), region (ID: ${regionIdNum}), or province (ID: ${provinceIdNum}) does not exist in the database. Please ensure all referenced IDs exist.`,
                      error: err.message,
                    },
                    { status: 400 }
                  )
                );
              }
              return reject(
                NextResponse.json(
                  {
                    success: false,
                    message: "Error adding product",
                    error: err.message,
                  },
                  { status: 500 }
                )
              );
            } else {
              const sqlGetID = `SELECT Product_ID FROM PRODUCT WHERE Seller_ID='${escapedSellerID}' AND Product_Title='${escapedProductTitle}' AND Product_Description='${escapedProductDescription}' ORDER BY Product_ID DESC LIMIT 1`;
              db.query(sqlGetID, (err, result) => {
                if (err) {
                  console.log(err);
                  return reject(
                    NextResponse.json(
                      {
                        success: false,
                        message: "Error retrieving product ID",
                        error: err.message,
                      },
                      { status: 500 }
                    )
                  );
                } else {
                  const productID = result[0].Product_ID;

                  productOptionList.forEach((option, index) => {
                    // Convert empty string or invalid freeshipCondition to 0
                    const freeshipCondition = 
                      option.freeshipCondition === '' || 
                      option.freeshipCondition === null || 
                      option.freeshipCondition === undefined ||
                      isNaN(Number(option.freeshipCondition))
                        ? 0 
                        : Number(option.freeshipCondition);
                    
                    db.query(
                      sql2,
                      [
                        productID,
                        option.optionName,
                        option.optionPrice,
                        option.optionQuantity,
                        freeshipCondition,
                        index,
                      ],
                      (err, result) => {
                        if (err) {
                          console.log(err);
                          reject(NextResponse.error(err));
                        }
                      }
                    );
                  });

                  productImageList.forEach((image) => {
                    db.query(sql3, [productID, image.imageURL], (err, result) => {
                      if (err) {
                        console.log(err);
                        reject(NextResponse.error(err));
                      }
                    });
                  });

                  productDescriptionList.forEach((description, index) => {
                    db.query(
                      sql4,
                      [productID, description.title, description.content, index],
                      (err, result) => {
                        if (err) {
                          console.log(err);
                          reject(NextResponse.error(err));
                        }
                      }
                    );
                  });

                  resolve(
                    NextResponse.json({
                      success: true,
                      message: "Product added successfully",
                    })
                  );
                }
              });
            }
          });
        });
      });
    });
  });
}

///Get Product Detail For Seller
export async function GET(req) {
  const sql = `SELECT COUNT(*) AS image_count FROM PRODUCT_IMAGE`;
  return new Promise((resolve, reject) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        reject(NextResponse.error(err));
      } else {
        resolve(NextResponse.json({ count: result[0].image_count }));
      }
    });
  });
}

// Updating product for seller
export async function PUT(req) {
  const data = await req.json();
  const {
    productID,
    productTitle,
    productDescription,
    productOptionList, // list option [{optionName,optionPrice}]
    productDescriptionDetail,
    productDiscount,
    sellerID,
  } = data;

  const sql1 = `UPDATE PRODUCT SET Product_Title='${productTitle}', Product_Description='${productDescription}' WHERE Product_ID='${productID}' AND Seller_ID='${sellerID}'`;
  const sql4 = `call Add_Product_Detail_Description(?,?,?,?)`;
  return new Promise((resolve, reject) => {
    db.query(sql1, (err, result) => {
      if (err) {
        console.log(err);
        reject(NextResponse.error(err));
      } else {
        productOptionList.forEach((option, index) => {
          let sql2;
          if (option.optionisNew) {
            sql2 = `INSERT INTO PRODUCT_OPTION (Product_ID, Option_Name, Option_Price, Quantity, Option_number) VALUES ('${productID}', '${option.optionName}', '${option.optionPrice}', '${option.optionQuantity}',   '${index}')`;
          } else {
            sql2 = `UPDATE PRODUCT_OPTION SET Option_Name='${option.optionName}', Option_Price='${option.optionPrice}', Quantity = '${option.optionQuantity}' WHERE Product_ID='${productID}' AND Option_number='${index}'`;
          }
          db.query(sql2, (err, result) => {
            if (err) {
              console.log(err);
              reject(NextResponse.error(err));
            }
          });
        });

        productDescriptionDetail.forEach((description, index) => {
          if (description.isNew) {
            db.query(
              sql4,
              [productID, description.title, description.content, index],
              (err, result) => {
                if (err) {
                  console.log(err);
                  reject(NextResponse.error(err));
                }
              }
            );
          } else {
            const sql3 = `UPDATE PRODUCT_DETAIL_DESCRIPTION SET Content='${description.content}', Title='${description.title}' WHERE Product_ID='${productID}' AND Description_number='${index}'`;
            db.query(sql3, (err, result) => {
              if (err) {
                console.log(err);
                reject(NextResponse.error(err));
              }
            });
          }
        });
        productDiscount.forEach((option) => {
          let sql4;
          if (option.isNew) {
            sql4 = `INSERT INTO DISCOUNT (Product_ID, Seller_ID, Type, Condition_type, Condition_value) VALUES ('${productID}', '${sellerID}', 'Freeship', 'Quantity', '${option.Condition_value}')`;
          } else {
            sql4 = `UPDATE DISCOUNT SET  Condition_value = '${option.Condition_value}' WHERE Product_ID='${productID}'`;
          }
          db.query(sql4, (err, result) => {
            if (err) {
              console.log(err);
              reject(NextResponse.error(err));
            }
          });
        });

        resolve(
          NextResponse.json({
            success: true,
            message: "Product updated successfully",
          })
        );
      }
    });
  });
}
export async function COUNTIMAGES(req) {
  const sql = `SELECT COUNT(*) AS image_count FROM Product_Image`;
  return new Promise((resolve, reject) => {
    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        reject(NextResponse.error(err));
      } else {
        resolve(NextResponse.json({ count: result[0].image_count }));
      }
    });
  });
}
