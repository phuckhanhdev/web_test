"use client";
import Link from "next/link";
import Product_cart from "@/components/product_cart/product_cart";
import "./page.css";

export default function RelatedProduct({ products = [], userID = "guest", categoryId }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="related-products">
      <div className="related-products-header">
        <h2 className="related-products-title">Sản phẩm liên quan</h2>
        {categoryId && (
          <Link href={`/homepage/category/${categoryId}`} className="related-products-link">
            Xem tất cả
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        )}
      </div>
      
      <div className="related-products-grid">
        {products.slice(0, 4).map((product) => (
          <Product_cart
            key={product.Product_ID}
            product={product}
            userID={userID}
          />
        ))}
      </div>
    </section>
  );
}
