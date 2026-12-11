import { v2 as cloudinary } from 'cloudinary';

export const saveFileToCloudinary = (buffer, userId) =>
  new Promise((resolve, reject) => {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const upload = cloudinary.uploader.upload_stream(
      {
        folder: 'avatars',
        public_id: userId.toString(),
        overwrite: true,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result.secure_url);
      },
    );

    upload.end(buffer);
  });
