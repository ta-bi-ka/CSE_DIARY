import { USER_STATUS, ROLES } from '../config/constants.js';

export const validateStudentId = (studentId = '') => {
  const cleaned = studentId.trim();
  const regex = /^\d{2}05\d{3}$/; // XX05XXX
  if (!regex.test(cleaned)) return false;
  const year = Number(cleaned.slice(0, 2));
  const serial = Number(cleaned.slice(4));
  if (serial < 1 || serial > 180) return false;
  return year >= 0 && year <= 99;
};

export const deriveBatchFromStudentId = (studentId = '') => {
  if (!validateStudentId(studentId)) return null;
  return studentId.slice(0, 2); // e.g., '24'
};

export const ensureApproved = (user) => {
  if (!user) return false;
  if (user.status === USER_STATUS.BLOCKED) return false;
  if (user.role === ROLES.ADMIN) return true;
  return user.status === USER_STATUS.APPROVED;
};
