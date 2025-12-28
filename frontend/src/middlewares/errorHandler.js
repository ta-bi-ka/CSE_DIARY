import { ApiError } from '../utils/api.js';

export const notFound = (req, res, next) => {
  next(new ApiError(404, 'Route not found'));
};

export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || 'Unexpected error';
  res.status(status).json({ message });
};
