
// app/lib/cloudinary.js

import { v2 as cloudinary } from "cloudinary"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]

export const ALLOWED_EXTENSIONS = [
  "pdf", "jpg", "jpeg", "png", "doc", "docx", "xls", "xlsx",
]

export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export function validateFile(file) {
  if (!file) return "No file provided"
  const ext = file.name.split(".").pop().toLowerCase()
  const typeOk = ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(ext)
  if (!typeOk) return "Invalid file type. Allowed: PDF, Images, Word, Excel"
  if (file.size > MAX_FILE_SIZE) return "File too large (max 10MB)"
  return null
}

export async function uploadToCloudinary(file, folder, publicIdPrefix = "") {
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
  const timestamp = Date.now()
  const isImage = file.type.startsWith("image/")

  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          public_id: `${publicIdPrefix}${timestamp}_${safeName}`,
          resource_type: isImage ? "image" : "raw",
        },
        (err, res) => (err ? reject(err) : resolve(res))
      )
      .end(buffer)
  })

  return {
    url: result.secure_url,
    publicId: result.public_id,
    size: file.size,
    name: file.name,
  }
}

export async function deleteFromCloudinary(publicId, isImage = false) {
  if (!publicId) return
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: isImage ? "image" : "raw",
    })
  } catch (err) {
    console.error("Cloudinary delete failed:", err)
  }
}

export default cloudinary