"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import "./product_comment.css";

const FALLBACK_AVATAR = "/user_icon.png";

export default function ProductComment({ productId, userID = "guest", orderItem = null }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [userComment, setUserComment] = useState(null);

  useEffect(() => {
    if (productId) {
      fetchComments();
    }
  }, [productId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/user/comment?product_id=${productId}`);
      if (response.ok) {
        const data = await response.json();
        setComments(Array.isArray(data) ? data : []);
        
        // Check if current user already commented
        if (userID && userID !== "guest") {
          const existingComment = data.find(c => c.User_ID === userID);
          setUserComment(existingComment || null);
        }
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (userID === "guest") {
      toast.error("Vui lòng đăng nhập để bình luận");
      return;
    }

    if (!newComment.trim()) {
      toast.error("Vui lòng nhập nội dung bình luận");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/user/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Product_ID: productId,
          User_ID: userID,
          Comment: newComment.trim(),
          Comment_date: new Date().toISOString().split('T')[0],
        }),
      });

      if (response.ok) {
        toast.success("Đã thêm bình luận thành công!");
        setNewComment("");
        fetchComments(); // Refresh comments
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || "Không thể thêm bình luận");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Có lỗi xảy ra khi thêm bình luận");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getUserDisplayName = (user) => {
    if (!user) return "Người dùng";
    if (user.Shop_name) return user.Shop_name;
    if (user.Full_Name) return user.Full_Name;
    if (user.FName || user.LName) {
      return `${user.FName || ""} ${user.LName || ""}`.trim();
    }
    return user.User_ID?.substring(0, 8) || "Người dùng";
  };

  const getUserAvatar = (user) => {
    if (!user) return FALLBACK_AVATAR;
    return user.Shop_image || user.Avatar || FALLBACK_AVATAR;
  };

  return (
    <div className="product-comment-section">
      <h3 className="product-comment-title">
        {orderItem ? `Đánh giá sản phẩm: ${orderItem.Product_title || "Sản phẩm"}` : "Đánh giá & Bình luận"}
      </h3>

      {/* Comment Form - Only show if user hasn't commented or if it's from order */}
      {userID !== "guest" && (!userComment || orderItem) && (
        <form className="product-comment-form" onSubmit={handleSubmitComment}>
          <div className="product-comment-form-group">
            <textarea
              className="product-comment-input"
              placeholder="Chia sẻ đánh giá của bạn về sản phẩm này..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={4}
              disabled={submitting}
            />
          </div>
          <button
            type="submit"
            className="product-comment-submit"
            disabled={submitting || !newComment.trim()}
          >
            {submitting ? "Đang gửi..." : "Gửi bình luận"}
          </button>
        </form>
      )}

      {/* User's Existing Comment */}
      {userComment && !orderItem && (
        <div className="product-comment-user-comment">
          <p className="product-comment-user-note">Bình luận của bạn:</p>
          <div className="product-comment-item">
            <div className="product-comment-avatar">
              <Image
                src={getUserAvatar(userComment.user)}
                alt={getUserDisplayName(userComment.user)}
                width={48}
                height={48}
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className="product-comment-content">
              <div className="product-comment-header">
                <span className="product-comment-author">{getUserDisplayName(userComment.user)}</span>
                <span className="product-comment-date">{formatDate(userComment.Comment_date)}</span>
              </div>
              <p className="product-comment-text">{userComment.Comment}</p>
            </div>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="product-comment-list">
        {loading ? (
          <p className="product-comment-loading">Đang tải bình luận...</p>
        ) : comments.length === 0 ? (
          <p className="product-comment-empty">Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>
        ) : (
          comments.map((comment, index) => (
              <div key={`${comment.Product_ID}-${comment.User_ID}-${index}`} className="product-comment-item">
                <div className="product-comment-avatar">
                  <Image
                    src={getUserAvatar(comment.user)}
                    alt={getUserDisplayName(comment.user)}
                    width={48}
                    height={48}
                    style={{ objectFit: "cover" }}
                  />
                </div>
                <div className="product-comment-content">
                  <div className="product-comment-header">
                    <span className="product-comment-author">{getUserDisplayName(comment.user)}</span>
                    <span className="product-comment-date">{formatDate(comment.Comment_date)}</span>
                  </div>
                  <p className="product-comment-text">{comment.Comment}</p>
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
