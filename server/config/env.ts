import dotenv from 'dotenv';

dotenv.config();

// TODO: Add env validation logic here
export const config = {
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  port: process.env.PORT || 5000,
  awsAccessKey: process.env.AWS_ACCESS_KEY_ID || '',
  awsSecretKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  awsBucketName: process.env.AWS_BUCKET_NAME || '',
  resendApiKey: process.env.RESEND_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
};
