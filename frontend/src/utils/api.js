export class ApiError extends Error {
  constructor(statusCode = 500, message = 'Something went wrong') {
    super(message);
    this.statusCode = statusCode;
  }
}

export const apiResponse = (res, statusCode, data) => res.status(statusCode).json(data);
