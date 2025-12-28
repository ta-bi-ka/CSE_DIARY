/**
 * Validator Utility Functions
 * Input validation for various fields
 */

/**
 * Validate BUET Student ID format: XX05XXX
 * XX = year (00-99), 05 = department code (CSE), XXX = serial (001-180)
 * 
 * @param {String} studentId - Student ID to validate
 * @returns {Object} - { isValid: Boolean, error: String|null, batch: String|null }
 */
const validateStudentId = (studentId) => {
  // Check if studentId exists
  if (!studentId) {
    return {
      isValid: false,
      error: 'Student ID is required',
      batch: null
    };
  }
  
  // Convert to string and uppercase
  const id = studentId.toString().toUpperCase().trim();
  
  // Check format: XX05XXX (7 digits)
  const regex = /^(\d{2})05(\d{3})$/;
  const match = id.match(regex);
  
  if (!match) {
    return {
      isValid: false,
      error: 'Student ID must follow format XX05XXX (e.g., 2005123)',
      batch: null
    };
  }
  
  const yearPrefix = match[1]; // First 2 digits
  const serial = match[2]; // Last 3 digits
  
  // Validate year (00-99, but practically 18-35 for 2018-2035)
  const year = parseInt(yearPrefix, 10);
  const currentYear = new Date().getFullYear();
  const currentYearSuffix = currentYear % 100;
  
  if (year < 0 || year > currentYearSuffix + 10) {
    return {
      isValid: false,
      error: `Invalid admission year. Year prefix should be between 00 and ${currentYearSuffix + 10}`,
      batch: null
    };
  }
  
  // Validate serial (001-180)
  const serialNum = parseInt(serial, 10);
  if (serialNum < 1 || serialNum > 180) {
    return {
      isValid: false,
      error: 'Serial number must be between 001 and 180',
      batch: null
    };
  }
  
  // Extract batch (admission year)
  const batch = `20${yearPrefix}`;
  
  return {
    isValid: true,
    error: null,
    batch: batch
  };
};

/**
 * Validate Email Address
 * @param {String} email - Email to validate
 * @returns {Object} - { isValid: Boolean, error: String|null }
 */
const validateEmail = (email) => {
  if (!email) {
    return {
      isValid: false,
      error: 'Email is required'
    };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      error: 'Invalid email format'
    };
  }
  
  return {
    isValid: true,
    error: null
  };
};

/**
 * Validate Password Strength
 * @param {String} password - Password to validate
 * @returns {Object} - { isValid: Boolean, error: String|null, strength: String }
 */
const validatePassword = (password) => {
  if (!password) {
    return {
      isValid: false,
      error: 'Password is required',
      strength: 'none'
    };
  }
  
  // Minimum 6 characters
  if (password.length < 6) {
    return {
      isValid: false,
      error: 'Password must be at least 6 characters long',
      strength: 'weak'
    };
  }
  
  // Check strength
  let strength = 'weak';
  let hasUpper = /[A-Z]/.test(password);
  let hasLower = /[a-z]/.test(password);
  let hasNumber = /[0-9]/.test(password);
  let hasSpecial = /[^A-Za-z0-9]/.test(password);
  
  const criteriaCount = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  
  if (password.length >= 8 && criteriaCount >= 2) {
    strength = 'medium';
  }
  if (password.length >= 10 && criteriaCount >= 3) {
    strength = 'strong';
  }
  
  return {
    isValid: true,
    error: null,
    strength: strength
  };
};

/**
 * Validate Date is Weekend (Saturday or Sunday)
 * @param {Date|String} date - Date to check
 * @returns {Object} - { isValid: Boolean, error: String|null, dayName: String }
 */
const validateIsWeekend = (date) => {
  if (!date) {
    return {
      isValid: false,
      error: 'Date is required',
      dayName: null
    };
  }
  
  const dateObj = new Date(date);
  
  if (isNaN(dateObj.getTime())) {
    return {
      isValid: false,
      error: 'Invalid date format',
      dayName: null
    };
  }
  
  const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 6 = Saturday
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = dayNames[dayOfWeek];
  
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return {
      isValid: true,
      error: null,
      dayName: dayName
    };
  }
  
  return {
    isValid: false,
    error: `Sessions must be scheduled on weekends. ${dayName} is not a weekend day`,
    dayName: dayName
  };
};

/**
 * Validate Phone Number (Bangladesh)
 * @param {String} phone - Phone number
 * @returns {Object} - { isValid: Boolean, error: String|null }
 */
const validatePhoneNumber = (phone) => {
  if (!phone) {
    return {
      isValid: true, // Phone is optional
      error: null
    };
  }
  
  // Remove spaces, dashes, and plus signs
  const cleanPhone = phone.replace(/[\s\-+]/g, '');
  
  // Bangladesh number: 11 digits starting with 01, or with country code 8801
  const bdPhoneRegex = /^(01[3-9]\d{8}|8801[3-9]\d{8})$/;
  
  if (!bdPhoneRegex.test(cleanPhone)) {
    return {
      isValid: false,
      error: 'Invalid Bangladesh phone number. Format: 01XXXXXXXXX'
    };
  }
  
  return {
    isValid: true,
    error: null
  };
};

/**
 * Validate URL Format
 * @param {String} url - URL to validate
 * @returns {Object} - { isValid: Boolean, error: String|null }
 */
const validateUrl = (url) => {
  if (!url) {
    return {
      isValid: true, // URL is optional
      error: null
    };
  }
  
  try {
    new URL(url);
    return {
      isValid: true,
      error: null
    };
  } catch (error) {
    return {
      isValid: false,
      error: 'Invalid URL format. Must include protocol (http:// or https://)'
    };
  }
};

/**
 * Sanitize String Input (prevent XSS)
 * @param {String} input - String to sanitize
 * @returns {String} - Sanitized string
 */
const sanitizeString = (input) => {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  // Remove HTML tags and special characters
  return input
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[<>'"]/g, '') // Remove dangerous characters
    .trim();
};

/**
 * Validate Pagination Parameters
 * @param {Number} page - Page number
 * @param {Number} limit - Items per page
 * @returns {Object} - { page: Number, limit: Number }
 */
const validatePagination = (page, limit) => {
  const validPage = Math.max(1, parseInt(page) || 1);
  const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
  
  return {
    page: validPage,
    limit: validLimit
  };
};

module.exports = {
  validateStudentId,
  validateEmail,
  validatePassword,
  validateIsWeekend,
  validatePhoneNumber,
  validateUrl,
  sanitizeString,
  validatePagination
};
