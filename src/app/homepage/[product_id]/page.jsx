"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import ProductDetailImage from "@/components/product_detail_image/product_detail_img";
import ProductDetailDescription from "@/components/product_detail_description/product_detail";
import ProductComment from "@/components/product_comment/product_comment";
import RelatedProduct from "@/components/related_product/page";
import "./product_detail.css";

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.product_id;

  const [userID, setUserID] = useState("guest");
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user ID
        const id = await getUserId();
        setUserID(id || "guest");

        // Fetch product detail using correct API endpoint
        const productRes = await fetch(
          `/api/user/product?product_id=${productId}&user_id=${encodeURIComponent(id || "guest")}`
        );
        
        if (productRes.ok) {
          const productData = await productRes.json();
          // API returns product object directly with images, options, seller, etc.
          setProduct(productData);

          // Fetch related products by category
          if (productData?.Category_ID) {
            const relatedRes = await fetch(
              `/api/user/relatedProduct?category_id=${productData.Category_ID}&user_id=${encodeURIComponent(id || "guest")}`
            );
            
            if (relatedRes.ok) {
              const relatedData = await relatedRes.json();
              // Filter out current product
              const filtered = (Array.isArray(relatedData) ? relatedData : []).filter(
                (p) => p.Product_ID !== parseInt(productId)
              );
              setRelatedProducts(filtered);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchData();
    }
  }, [productId]);

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader color="#F47521" size={50} />
        <p className="loading-text">Đang tải...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-state">
        <h3>Không tìm thấy sản phẩm</h3>
        <p>Sản phẩm bạn tìm kiếm không tồn tại hoặc đã bị xóa.</p>
      </div>
    );
  }

  // Extract images from product.images array - DB column is Image_url
  const imageUrls = (product.images || []).map((img) => img.Image_url);

  return (
    <div className="product-detail-page">
      <div className="product-detail-grid">
        {/* Image Gallery */}
        <div className="product-detail-images">
          <ProductDetailImage images={imageUrls} />
        </div>

        {/* Product Info */}
        <div className="product-detail-info">
          <ProductDetailDescription
            product={product}
            options={product.options || []}
            userID={userID}
            isLiked={product.isLiked === 1}
          />
        </div>
      </div>

      {/* Comments Section */}
      <ProductComment productId={productId} userID={userID} />

      {/* Related Products */}
      <RelatedProduct
        products={relatedProducts}
        userID={userID}
        categoryId={product.Category_ID}
      />
    </div>
  );
}
