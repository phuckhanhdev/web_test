"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ClipLoader } from "react-spinners";
import Image from "next/image";
import "./product_detail_seller.css";

export default function ProductDetailPage({ params }) {
  const router = useRouter();
  const { product_id } = params;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [product, setProduct] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState([]);
  const [descriptions, setDescriptions] = useState([]);
  const [images, setImages] = useState([]);
  const [discount, setDiscount] = useState([]);
  const [sellerId, setSellerId] = useState("");
  const [additionalQuantity, setAdditionalQuantity] = useState([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/user/product?product_id=${product_id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
          setName(data.Product_title || "");
          setDescription(data.Product_description || "");
          setOptions(data.options || []);
          // Filter out empty descriptions and ensure Title/Content are always strings
          setDescriptions(
            (data.description || [])
              .map(desc => ({
                Title: (desc.Title != null ? String(desc.Title) : "").trim(),
                Content: (desc.Content != null ? String(desc.Content) : "").trim(),
                Description_number: desc.Description_number,
                isNew: false
              }))
              .filter(desc => desc.Title || desc.Content) // Only keep entries with at least one non-empty field
          );
          setImages(data.images || []);
          setDiscount(data.discount || []);
          setSellerId(data.Seller_ID || "");
          setAdditionalQuantity(new Array(data.options?.length || 0).fill(0));
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProduct();
  }, [product_id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const productData = {
        productID: product_id,
        productTitle: name,
        productDescription: description,
        productOptionList: options.map((opt) => ({
          optionName: opt.Option_name,
          optionPrice: opt.Option_price,
          optionQuantity: opt.Quantity,
          optionisNew: opt.isNew,
        })),
        productDescriptionDetail: descriptions.map((desc) => ({
          title: desc.Title,
          content: desc.Content,
          isNew: desc.isNew,
        })),
        productDiscount: discount.map((d) => ({
          isNew: d.isNew,
          Condition_value: d.Condition_value,
        })),
        sellerID: sellerId,
      };

      const res = await fetch(`/api/seller/product`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Đã cập nhật sản phẩm!");
      } else {
        toast.error(data.message || "Không thể cập nhật sản phẩm");
      }
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error("Có lỗi xảy ra");
    } finally {
      setSaving(false);
    }
  };

  // Option handlers
  const addOption = () => {
    setOptions([...options, { Option_name: "", Option_price: "", Quantity: 0, isNew: true }]);
    setAdditionalQuantity([...additionalQuantity, 0]);
  };

  const updateOption = (index, field, value) => {
    const updated = [...options];
    updated[index][field] = value;
    setOptions(updated);
  };

  const deleteOption = (index) => {
    setOptions(options.filter((_, i) => i !== index));
    setAdditionalQuantity(additionalQuantity.filter((_, i) => i !== index));
  };

  const handleAddQuantity = (index) => {
    const updated = [...options];
    updated[index].Quantity = Number(updated[index].Quantity) + Number(additionalQuantity[index]);
    setOptions(updated);
    
    const resetQuantity = [...additionalQuantity];
    resetQuantity[index] = 0;
    setAdditionalQuantity(resetQuantity);
    toast.success("Đã thêm số lượng vào kho!");
  };

  // Description handlers
  const addDescription = () => {
    setDescriptions([...descriptions, { Title: "", Content: "", isNew: true }]);
  };

  const updateDescription = (index, field, value) => {
    const updated = [...descriptions];
    updated[index][field] = value;
    setDescriptions(updated);
  };

  const deleteDescription = (index) => {
    setDescriptions(descriptions.filter((_, i) => i !== index));
  };

  // Discount handlers
  const addDiscount = () => {
    setDiscount([...discount, { Condition_value: 0, isNew: true }]);
  };

  const updateDiscount = (index, value) => {
    const updated = [...discount];
    updated[index].Condition_value = value;
    setDiscount(updated);
  };

  const deleteDiscount = (index) => {
    setDiscount(discount.filter((_, i) => i !== index));
  };

  const formatPrice = (price) => {
    return Math.floor(Number(price) || 0).toLocaleString("vi-VN") + "₫";
  };

  if (loading) {
    return (
      <div className="seller-loading">
        <ClipLoader color="#F47521" size={40} />
        <p className="seller-loading-text">Đang tải sản phẩm...</p>
      </div>
    );
  }

  return (
    <div className="product-detail-page">
      <ToastContainer position="bottom-right" autoClose={2000} />
      
      {/* Header */}
      <div className="seller-page-header">
        <div>
          <h1 className="seller-page-title">Chỉnh sửa sản phẩm</h1>
          <p className="seller-page-subtitle">ID: {product_id}</p>
        </div>
        <div className="product-detail-stats">
          <div className="product-detail-stat">
            <span className="product-detail-stat-value">{product?.TotalOrder || 0}</span>
            <span className="product-detail-stat-label">Đã bán</span>
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <div className="seller-card">
        <div className="seller-card-header">
          <h2 className="seller-card-title">Thông tin cơ bản</h2>
        </div>
        
        <div className="seller-form-group">
          <label className="seller-form-label">Tên sản phẩm</label>
          <input
            type="text"
            className="seller-form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        
        <div className="seller-form-group">
          <label className="seller-form-label">Mô tả chung</label>
          <textarea
            className="seller-form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      {/* Product Images */}
      <div className="seller-card" style={{ marginTop: "24px" }}>
        <div className="seller-card-header">
          <h2 className="seller-card-title">Hình ảnh sản phẩm</h2>
        </div>
        <div className="product-detail-images">
          {images.map((img, index) => (
            <div key={index} className="product-detail-image">
              <Image
                src={img.Image_url}
                alt={`Product ${index + 1}`}
                fill
                style={{ objectFit: "cover" }}
              />
            </div>
          ))}
        </div>
        <p style={{ fontSize: "13px", color: "#666", marginTop: "12px" }}>
          Để thay đổi hình ảnh, vui lòng xóa sản phẩm và tạo mới
        </p>
      </div>

      {/* Discount Condition */}
      <div className="seller-card" style={{ marginTop: "24px" }}>
        <div className="seller-card-header">
          <h2 className="seller-card-title">Điều kiện freeship</h2>
          {(!discount || discount.length === 0) && (
            <button className="seller-btn seller-btn-secondary seller-btn-sm" onClick={addDiscount}>
              Thêm điều kiện
            </button>
          )}
        </div>
        
        {discount && discount.length > 0 ? (
          <div className="product-detail-discount">
            {discount.map((d, index) => (
              <div key={index} className="product-detail-discount-row">
                <div className="seller-form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label className="seller-form-label">Số lượng tối thiểu để freeship</label>
                  <input
                    type="number"
                    className="seller-form-input"
                    value={d.Condition_value}
                    onChange={(e) => updateDiscount(index, e.target.value)}
                    placeholder="VD: 3"
                  />
                </div>
                <p style={{ flex: 2, fontSize: "14px", color: "#666", margin: 0 }}>
                  Khách hàng mua từ <strong>{d.Condition_value || 0}</strong> sản phẩm trở lên sẽ được freeship. Đặt 0 để tắt.
                </p>
                {d.isNew && (
                  <button
                    className="seller-btn seller-btn-ghost seller-btn-icon"
                    style={{ color: "#ef4444" }}
                    onClick={() => deleteDiscount(index)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "#666", fontSize: "14px", margin: 0 }}>
            Chưa có điều kiện freeship
          </p>
        )}
      </div>

      {/* Product Options */}
      <div className="seller-card" style={{ marginTop: "24px" }}>
        <div className="seller-card-header">
          <h2 className="seller-card-title">Tùy chọn sản phẩm</h2>
          <button className="seller-btn seller-btn-secondary seller-btn-sm" onClick={addOption}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm tùy chọn
          </button>
        </div>
        
        <div className="product-detail-options">
          {options.map((opt, index) => (
            <div key={index} className="product-detail-option">
              <div className="product-detail-option-header">
                <h4>Tùy chọn {index + 1}</h4>
                {opt.isNew && (
                  <button
                    className="seller-btn seller-btn-ghost seller-btn-sm"
                    style={{ color: "#ef4444" }}
                    onClick={() => deleteOption(index)}
                  >
                    Xóa
                  </button>
                )}
              </div>
              
              <div className="seller-form-row">
                <div className="seller-form-group">
                  <label className="seller-form-label">Tên tùy chọn</label>
                  <input
                    type="text"
                    className="seller-form-input"
                    value={opt.Option_name}
                    onChange={(e) => updateOption(index, "Option_name", e.target.value)}
                  />
                </div>
                <div className="seller-form-group">
                  <label className="seller-form-label">Giá (VND)</label>
                  <input
                    type="number"
                    className="seller-form-input"
                    value={Math.floor(opt.Option_price)}
                    onChange={(e) => updateOption(index, "Option_price", e.target.value)}
                  />
                </div>
              </div>
              
              {opt.isNew ? (
                <div className="seller-form-group">
                  <label className="seller-form-label">Số lượng ban đầu</label>
                  <input
                    type="number"
                    className="seller-form-input"
                    value={opt.Quantity}
                    onChange={(e) => updateOption(index, "Quantity", e.target.value)}
                    placeholder="Nhập số lượng"
                  />
                </div>
              ) : (
                <div className="product-detail-stock">
                  <div className="product-detail-stock-info">
                    <div className="product-detail-stock-row">
                      <span>Tổng nhập kho:</span>
                      <strong>{opt.Quantity}</strong>
                    </div>
                    <div className="product-detail-stock-row">
                      <span>Đã bán:</span>
                      <strong>{opt.QuantityOfGoodsSold || 0}</strong>
                    </div>
                    <div className="product-detail-stock-row product-detail-stock-current">
                      <span>Còn lại:</span>
                      <strong>{opt.Quantity - (opt.QuantityOfGoodsSold || 0)}</strong>
                    </div>
                  </div>
                  
                  <div className="product-detail-stock-add">
                    <label className="seller-form-label">Nhập thêm kho</label>
                    <div className="product-detail-stock-add-row">
                      <input
                        type="number"
                        className="seller-form-input"
                        value={additionalQuantity[index] || 0}
                        onChange={(e) => {
                          const updated = [...additionalQuantity];
                          updated[index] = e.target.value;
                          setAdditionalQuantity(updated);
                        }}
                        placeholder="Số lượng thêm"
                      />
                      <button
                        className="seller-btn seller-btn-primary"
                        onClick={() => handleAddQuantity(index)}
                      >
                        Thêm
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Specific Descriptions */}
      <div className="seller-card" style={{ marginTop: "24px" }}>
        <div className="seller-card-header">
          <h2 className="seller-card-title">Mô tả chi tiết</h2>
          <button className="seller-btn seller-btn-secondary seller-btn-sm" onClick={addDescription}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm mô tả
          </button>
        </div>
        
        {descriptions.length > 0 ? (
          <div className="product-detail-descriptions">
            {descriptions.map((desc, index) => (
              <div key={index} className="product-detail-description-row">
                <div className="seller-form-group" style={{ marginBottom: 0 }}>
                  <input
                    type="text"
                    className="seller-form-input"
                    value={desc.Title || ""}
                    onChange={(e) => updateDescription(index, "Title", e.target.value)}
                    placeholder="Tiêu đề"
                  />
                </div>
                <div className="seller-form-group" style={{ flex: 2, marginBottom: 0 }}>
                  <input
                    type="text"
                    className="seller-form-input"
                    value={desc.Content || ""}
                    onChange={(e) => updateDescription(index, "Content", e.target.value)}
                    placeholder="Nội dung"
                  />
                </div>
                {desc.isNew && (
                  <button
                    className="seller-btn seller-btn-ghost seller-btn-icon"
                    style={{ color: "#ef4444" }}
                    onClick={() => deleteDescription(index)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "#666", fontSize: "14px", margin: 0 }}>
            Chưa có mô tả chi tiết
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="product-detail-actions">
        <button
          className="seller-btn seller-btn-secondary"
          onClick={() => router.push("/seller_mode/product_list")}
        >
          Quay lại
        </button>
        <button
          className="seller-btn seller-btn-primary"
          onClick={handleUpdate}
          disabled={saving}
        >
          {saving ? (
            <>
              <ClipLoader color="#fff" size={16} />
              Đang lưu...
            </>
          ) : (
            "Lưu thay đổi"
          )}
        </button>
      </div>
    </div>
  );
}
