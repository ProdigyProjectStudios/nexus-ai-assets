import { Response } from 'express';

interface ApiResponseData {
  success: boolean;
  message: string;
  data: any;
}

export const apiResponse = (
  res: Response,
  statusCode: number,
  success: boolean,
  message: string,
  data: any = null
) => {
  const response: ApiResponseData = {
    success,
    message,
    data,
  };

  return res.status(statusCode).json(response);
};

export const successResponse = (res: Response, message: string, data: any = null, statusCode = 200) => {
  return apiResponse(res, statusCode, true, message, data);
};

export const errorResponse = (res: Response, message: string, statusCode = 400, data: any = null) => {
  return apiResponse(res, statusCode, false, message, data);
};
