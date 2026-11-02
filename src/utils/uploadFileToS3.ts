import {
  S3Client,
  PutObjectCommand,
  type PutObjectCommandInput,
} from '@aws-sdk/client-s3';

const region = process.env.NEXT_PUBLIC_AWS_REGION;
const accessKeyId = process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY;
const bucketName = process.env.NEXT_PUBLIC_AWS_BUCKET_NAME;
const cloudFrontUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL;

export const uploadFileToS3 = async (
  file: File,
  folderName: string
): Promise<string> => {
  if (!region || !accessKeyId || !secretAccessKey || !bucketName) {
    throw new Error('Missing AWS environment variables (NEXT_PUBLIC_AWS_REGION, NEXT_PUBLIC_AWS_ACCESS_KEY_ID, NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY, NEXT_PUBLIC_AWS_BUCKET_NAME). Please check your configuration.');
  }

  const s3Client = new S3Client({
    region: region || '',
    credentials: {
      accessKeyId: accessKeyId || '',
      secretAccessKey: secretAccessKey || '',
    },
  });

  const timestamp = Date.now();
  const rand = Math.floor(Math.random() * 1e6);
  const ext = file.name.includes('.') ? file.name.split('.').pop() : '';
  const fileName = ext ? `${timestamp}-${rand}.${ext}` : `${timestamp}-${rand}`;
  const fileKey = `${folderName}/${fileName}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const params: PutObjectCommandInput = {
    Bucket: bucketName,
    Key: fileKey,
    Body: buffer,
    ContentType: file.type,
  };

  try {
    await s3Client.send(new PutObjectCommand(params));
    const fileUrl = cloudFrontUrl
      ? `${cloudFrontUrl}/${fileKey}`
      : `https://${bucketName}.s3.${region}.amazonaws.com/${fileKey}`;
    return fileUrl;
  } catch (err) {
    console.error('Error uploading file:', err);
    throw new Error('Error uploading file to S3.');
  }
};
