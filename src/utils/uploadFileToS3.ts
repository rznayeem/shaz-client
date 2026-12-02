import {
  uploadToCloudinary,
  type CloudinaryUploadOptions,
} from './uploadToCloudinary';

/**
 * Backwards-compatible alias forwarding all legacy S3 upload calls to Cloudinary.
 */
export const uploadFileToS3 = async (
  file: File,
  folderName: string,
  options?: CloudinaryUploadOptions,
): Promise<string> => {
  return uploadToCloudinary(file, folderName, options);
};

export { uploadToCloudinary };
