"use client";
import { useEffect, useState } from "react";
import "./register_seller.css";
import { useRouter } from "next/navigation";
import { getUserId } from "@/config/auth-client";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { uploadFiles } from "@/lib/upload";
import Image from "next/image";

export default function Page() {
  const route = useRouter();

  const [isRegister, setIsRegister] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [images, setImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [shopAddress, setShopAddress] = useState("");
  const [user_id, setUser_id] = useState(null);
  const [isCheck, setIsCheck] = useState(false);
  const [shopName, setShopName] = useState("");

  useEffect(() => {
    getUserId().then((sub) => {
      setUser_id(sub);
    });
  }, []);

  const handleImageChange = (e) => {
    const newSelectedFiles = Array.from(e.target.files);
    setSelectedFiles((prevFiles) => [...prevFiles, ...newSelectedFiles]);

    const fileReaders = newSelectedFiles.map((file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    });

    Promise.all(fileReaders)
      .then((newImages) => {
        setImages((prevImages) => [...prevImages, ...newImages]);
      })
      .catch((error) => {
        console.error("Error reading files:", error);
      });
  };

  async function handleCreateShop() {
    if (!isCheck) {
      setErrMsg("Vui lòng đồng ý với các điều khoản sử dụng");
    } else if (shopName === "") {
      setErrMsg("Vui lòng nhập tên cửa hàng");
    } else {
      setErrMsg("");

      // Upload files using new upload system
      let validImageUrls = [];
      if (selectedFiles && selectedFiles.length > 0) {
        try {
          validImageUrls = await uploadFiles(selectedFiles);
          console.log("Image URLs:", validImageUrls);
        } catch (error) {
          console.error("Error uploading files:", error);
          setErrMsg("Lỗi khi tải lên hình ảnh");
          return;
        }
      }
      const shopName_encode = encodeURIComponent(shopName.replace(/\s/g, ""));
      const res = await fetch("/api/seller/information", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shopName: shopName,
          User_ID: user_id,
          shippingCompanyList: [
            "Default Shipping Company 1",
            "Default Shipping Company 2",
          ],
          shopImg: validImageUrls[0],
          shopAddress: shopAddress,
        }),
      });
      if (res.ok) {
        // Add user to seller group via API
        try {
          await fetch("/api/user/seller-group", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: user_id }),
          });
        } catch (error) {
          console.error("Error adding user to seller group:", error);
        }
        route.push(`/seller_mode/dashboard`);
      } else {
        setErrMsg("Lỗi khi tạo cửa hàng");
      }
      // toast.success(
      //   "リクエストを受け取りました。承認されるまでお待ちください。"
      // );
    }
  }

  return (
    <div className="regiester_as_seller_page_container">
      <ToastContainer />

      <div className="header_register_as_seller">
        <h3>MyAnimeShop</h3>
      </div>
      {!isRegister && (
        <div className="body_register_as_seller">
          <div className="content_for_register_as_seller">
            <h2>Đăng ký</h2>
            <h1>Cửa hàng Anime của bạn ngay bây giờ</h1>
            <p>
              Bắt đầu hành trình trên chặng đường chia sẻ niềm đam mê của bạn
              thôi nào!
            </p>
          </div>
          <div className="btn_container_for_register_as_seller">
            <button
              onClick={() => {
                route.push("/homepage");
              }}
            >
              Quay lại trang chủ
            </button>
            <button onClick={() => setIsRegister(true)}>
              Tiếp tục
            </button>
          </div>
        </div>
      )}
      {isRegister && (
        <div className="Register_as_seller_body">
          <div className="register_as_seller_form">
            <p className="header_register_as_seller">Tên cửa hàng</p>
            <input
              type="text"
              placeholder="
Vui lòng nhập tên cửa hàng"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
            />
          </div>
          <div className="register_as_seller_form_privacy">
            <input
              type="checkbox"
              checked={isCheck}
              onClick={() => setIsCheck(!isCheck)}
            />
            <div>
            Tôi đã đọc và đồng ý với các nội dung dưới đây.
              <a href="#">Điều khoản sử dụng</a>
            </div>
          </div>
          <div className="input_address_seller">
            <h3>Địa chỉ cửa hàng</h3>
            <input
              type="text"
              placeholder="例：東京123通り
"
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
            ></input>
          </div>
          <div className="choose_shop_image_container">
            <h3> Ảnh đại diện cửa hàng của bạn</h3>
            {images.length === 0 && (
              <input type="file" multiple onChange={handleImageChange} />
            )}
            <div className="img_array_choose_seller_image">
              {images.map((image, index) => (
                <div className="img_container_choose_seller_image" key={index}>
                  <Image src={image} alt={`Product ${index + 1}`} fill style={{ objectFit: "cover" }} />
                </div>
              ))}
            </div>
            <button
              onClick={() => setImages(images.filter((_, i) => i !== index))}
              className="btn_delete_image"
            >
              Xóa
            </button>
          </div>

          <p>{errMsg}</p>
          <button onClick={handleCreateShop} className="btn_create_shop">
            Tạo cửa hàng
          </button>
        </div>
      )}
    </div>
  );
}
