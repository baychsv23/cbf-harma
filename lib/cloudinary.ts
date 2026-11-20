import { v2 as cloudinary } from 'cloudinary';
import { logger } from './logger';

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const deleteFromCloudinary = async (publicId?: string | null) => {
    if (!publicId) return;
    try {
        return await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        logger.error("Cloudinary Delete Error:", error);
    }
};