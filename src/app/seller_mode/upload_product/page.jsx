"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ClipLoader } from "react-spinners";
import { getUserId } from "@/config/auth-client";
import { uploadFiles } from "@/lib/upload";
import Image from "next/image";
import "./page.css";

const CATEGORIES = [
  "Mô hình",
  "Trang phục",
  "Dụng cụ học tập",
  "Trang sức",
  "Văn phòng phẩm",
  "Đồng hồ",
  "Phụ kiện đầu",
  "Gối - thú nhồi bông",
  "Sản phẩm in",
  "Phụ kiện khác",
];

export default function UploadProductPage() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Product data
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("1");
  
  // Options
  const [options, setOptions] = useState([
    { optionName: "", optionPrice: "", optionQuantity: "" }
  ]);
  
  // Descriptions
  const [descriptions, setDescriptions] = useState([
    { title: "", content: "" }
  ]);
  
  // Images
  const [images, setImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  
  // Region & Province
  const [regions, setRegions] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [filteredProvinces, setFilteredProvinces] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState(0);
  const [selectedProvince, setSelectedProvince] = useState(0);

  useEffect(() => {
    getUserId().then((id) => setUserId(id));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [regionsRes, provincesRes] = await Promise.all([
          fetch("/api/general/regions"),
          fetch("/api/general/provinces"),
        ]);
        
        if (regionsRes.ok) {
          const regionsData = await regionsRes.json();
          setRegions(regionsData);
        }
        
        if (provincesRes.ok) {
          const provincesData = await provincesRes.json();
          setProvinces(provincesData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  useEffect(() => {
    if (regions.length > 0 && provinces.length > 0) {
      const filtered = provinces.filter(
        (p) => p.Region_id === regions[selectedRegion]?.Region_id
      );
      setFilteredProvinces(filtered);
      setSelectedProvince(0);
    }
  }, [selectedRegion, regions, provinces]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
    
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const addOption = () => {
    setOptions([...options, { optionName: "", optionPrice: "", optionQuantity: "" }]);
  };

  const updateOption = (index, field, value) => {
    const updated = [...options];
    updated[index][field] = value;
    setOptions(updated);
  };

  const removeOption = (index) => {
    if (options.length === 1) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  const addDescription = () => {
    setDescriptions([...descriptions, { title: "", content: "" }]);
  };

  const updateDescription = (index, field, value) => {
    const updated = [...descriptions];
    updated[index][field] = value;
    setDescriptions(updated);
  };

  const removeDescription = (index) => {
    if (descriptions.length === 1) return;
    setDescriptions(descriptions.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    // Validation
    if (!productName.trim()) {
      toast.error("Vui lòng nhập tên sản phẩm");
      return;
    }
    
    if (selectedFiles.length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 hình ảnh");
      return;
    }
    
    if (options.some((o) => !o.optionName || !o.optionPrice || !o.optionQuantity)) {
      toast.error("Vui lòng điền đầy đủ thông tin tùy chọn");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Upload images
      const imageUrls = await uploadFiles(selectedFiles);
      const productImageList = imageUrls.map((url) => ({ imageURL: url }));
      
      const body = {
        productTitle: productName,
        productDescription: description,
        productOptionList: options.map((o) => ({
          optionName: o.optionName,
          optionPrice: Number(o.optionPrice),
          optionQuantity: Number(o.optionQuantity),
          freeshipCondition: 0,
        })),
        productImageList,
        productDescriptionList: descriptions.filter((d) => d.title && d.content),
        sellerID: userId,
        categoryID: selectedCategory,
        region_id: regions[selectedRegion]?.Region_id,
        province_id: filteredProvinces[selectedProvince]?.Province_id,
      };
      
      const res = await fetch("/api/seller/product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      
      if (res.ok) {
        toast.success("Đã đăng sản phẩm thành công!");
        setTimeout(() => {
          router.push("/seller_mode/product_list");
        }, 1500);
      } else {
        toast.error("Không thể đăng sản phẩm");
      }
    } catch (error) {
      console.error("Error uploading product:", error);
      toast.error("Có lỗi xảy ra");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="seller-loading">
        <ClipLoader color="#F47521" size={40} />
        <p className="seller-loading-text">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="upload-page">
      <ToastContainer position="bottom-right" autoClose={2000} />
      
      {/* Header */}
      <div className="seller-page-header">
        <div>
          <h1 className="seller-page-title">Thêm sản phẩm mới</h1>
          <p className="seller-page-subtitle">Điền thông tin sản phẩm bên dưới</p>
        </div>
      </div>

      <div className="upload-form">
        {/* Basic Info */}
        <div className="seller-card upload-section">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Thông tin cơ bản</h2>
          </div>
          
          <div className="seller-form-row">
            <div className="seller-form-group" style={{ flex: 2 }}>
              <label className="seller-form-label">Tên sản phẩm *</label>
              <input
                type="text"
                className="seller-form-input"
                placeholder="Nhập tên sản phẩm"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                maxLength={200}
              />
            </div>
            <div className="seller-form-group" style={{ flex: 1 }}>
              <label className="seller-form-label">Danh mục</label>
              <select
                className="seller-form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {CATEGORIES.map((cat, index) => (
                  <option key={index} value={index + 1}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="seller-form-group">
            <label className="seller-form-label">Mô tả chung</label>
            <textarea
              className="seller-form-textarea"
              placeholder="Mô tả ngắn về sản phẩm..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
            />
          </div>
        </div>

        {/* Product Images */}
        <div className="seller-card upload-section">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Hình ảnh sản phẩm *</h2>
          </div>
          
          <div className="upload-images-grid">
            {images.map((img, index) => (
              <div key={index} className="upload-image-item">
                <Image src={img} alt={`Product ${index + 1}`} fill style={{ objectFit: "cover" }} />
                <button className="upload-image-remove" onClick={() => removeImage(index)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))}
            
            <label className="upload-image-add">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Thêm ảnh</span>
            </label>
          </div>
        </div>

        {/* Product Options */}
        <div className="seller-card upload-section">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Tùy chọn sản phẩm *</h2>
            <button className="seller-btn seller-btn-secondary seller-btn-sm" onClick={addOption}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Thêm tùy chọn
            </button>
          </div>
          
          <div className="upload-options-list">
            {options.map((option, index) => (
              <div key={index} className="upload-option-item">
                <div className="upload-option-fields">
                  <div className="seller-form-group">
                    <label className="seller-form-label">Tên tùy chọn</label>
                    <input
                      type="text"
                      className="seller-form-input"
                      placeholder="VD: Size M"
                      value={option.optionName}
                      onChange={(e) => updateOption(index, "optionName", e.target.value)}
                    />
                  </div>
                  <div className="seller-form-group">
                    <label className="seller-form-label">Giá (VND)</label>
                    <input
                      type="number"
                      className="seller-form-input"
                      placeholder="VD: 150000"
                      value={option.optionPrice}
                      onChange={(e) => updateOption(index, "optionPrice", e.target.value)}
                    />
                  </div>
                  <div className="seller-form-group">
                    <label className="seller-form-label">Số lượng</label>
                    <input
                      type="number"
                      className="seller-form-input"
                      placeholder="VD: 100"
                      value={option.optionQuantity}
                      onChange={(e) => updateOption(index, "optionQuantity", e.target.value)}
                    />
                  </div>
                </div>
                {options.length > 1 && (
                  <button
                    className="upload-option-remove"
                    onClick={() => removeOption(index)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Specific Descriptions */}
        <div className="seller-card upload-section">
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
          
          <div className="upload-descriptions-list">
            {descriptions.map((desc, index) => (
              <div key={index} className="upload-description-item">
                <div className="upload-description-fields">
                  <div className="seller-form-group">
                    <label className="seller-form-label">Tiêu đề</label>
                    <input
                      type="text"
                      className="seller-form-input"
                      placeholder="VD: Chất liệu"
                      value={desc.title}
                      onChange={(e) => updateDescription(index, "title", e.target.value)}
                    />
                  </div>
                  <div className="seller-form-group" style={{ flex: 2 }}>
                    <label className="seller-form-label">Nội dung</label>
                    <input
                      type="text"
                      className="seller-form-input"
                      placeholder="VD: Cotton 100%"
                      value={desc.content}
                      onChange={(e) => updateDescription(index, "content", e.target.value)}
                    />
                  </div>
                </div>
                {descriptions.length > 1 && (
                  <button
                    className="upload-option-remove"
                    onClick={() => removeDescription(index)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Origin */}
        <div className="seller-card upload-section">
          <div className="seller-card-header">
            <h2 className="seller-card-title">Xuất xứ sản phẩm</h2>
          </div>
          
          <div className="seller-form-row">
            <div className="seller-form-group">
              <label className="seller-form-label">Khu vực</label>
              <select
                className="seller-form-select"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(parseInt(e.target.value))}
              >
                {regions.map((r, index) => (
                  <option key={r.Region_id} value={index}>{r.Region_name}</option>
                ))}
              </select>
            </div>
            <div className="seller-form-group">
              <label className="seller-form-label">Tỉnh/Thành phố</label>
              <select
                className="seller-form-select"
                value={selectedProvince}
                onChange={(e) => setSelectedProvince(parseInt(e.target.value))}
              >
                {filteredProvinces.map((p, index) => (
                  <option key={p.Province_id} value={index}>{p.Province_name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="upload-actions">
          <button
            className="seller-btn seller-btn-secondary"
            onClick={() => router.push("/seller_mode/product_list")}
          >
            Hủy
          </button>
          <button
            className="seller-btn seller-btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <ClipLoader color="#fff" size={16} />
                Đang đăng...
              </>
            ) : (
              "Đăng sản phẩm"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
