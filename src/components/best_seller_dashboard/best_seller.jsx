"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "./best_seller.css";
import Image from "next/image";
export default function BestSeller({ product_id, product_name, sales, image }) {
  const router = useRouter();
  function onClick() {
    router.push(`/seller_mode/product_list/${product_id}`);
  }
  return (
    <button className="best_seller_tag" onClick={onClick}>
      <div className="best_seller_tag_img">
        {image ? (
          <Image 
            src={image} 
            fill 
            alt={product_name || "Product image"} 
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div style={{ 
            width: "100%", 
            height: "100%", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            backgroundColor: "#f0f0f0",
            color: "#999"
          }}>
            No Image
          </div>
        )}
      </div>
      <div className="best_seller_product_infor">
        <p style={{ textAlign: "start" }}>{product_name}</p>
        <p style={{ fontWeight: "bold" }}>Số lượng bán : {sales || 0}</p>
      </div>
    </button>
  );
}
