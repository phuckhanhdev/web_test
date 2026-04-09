/**
 * Client-side file upload utility
 * Replaces AWS S3 upload functionality
 */

/**
 * Upload a single file
 */
export async function uploadFile(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Upload failed");
    }

    // Return the URL - Cloudinary URLs are already full URLs
    // Only prepend origin for local storage URLs (starting with /)
    if (data.url.startsWith("http://") || data.url.startsWith("https://")) {
      return data.url;
    }
    
    // For local storage URLs, prepend origin
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    return `${baseUrl}${data.url}`;
  } catch (error) {
    console.error("Upload error:", error);
    throw error;
  }
}

/**
 * Upload multiple files
 */
export async function uploadFiles(files) {
  try {
    const uploadPromises = Array.from(files).map((file) => uploadFile(file));
    const urls = await Promise.all(uploadPromises);
    return urls;
  } catch (error) {
    console.error("Upload files error:", error);
    throw error;
  }
}

/**
 * Delete a file (if needed in the future)
 */
export async function deleteFile(filename) {
  // For now, files are stored locally and deletion can be handled server-side
  // This is a placeholder for future implementation
  console.log("Delete file:", filename);
}
