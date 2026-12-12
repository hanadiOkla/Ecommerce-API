import cloudinary from "../config/cloudinary.js";

// Upload image
export const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream((error, result) => {
      if (error) {
        return reject(error);
      }

      resolve({
        public_id: result.public_id,
        url: result.secure_url,
      });
    }).end(buffer);
  });
};

// Delete image
export const deleteFromCloudinary = async (public_id) => {
  return await cloudinary.uploader.destroy(public_id);
};