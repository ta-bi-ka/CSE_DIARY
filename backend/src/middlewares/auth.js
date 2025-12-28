const User = require('../models/User');
const { verifyAccessToken, extractTokenFromHeader } = require('../utils/jwt');

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user to request
 */
const protect = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided'
      });
    }
    
    // Verify token
    const decoded = verifyAccessToken(token);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password -refreshToken');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Attach user to request
    req.user = user;
    req.userId = user._id;
    
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Invalid token'
    });
  }
};

/**
 * Check if user is approved
 * Must be used after protect middleware
 */
const requireApproved = (req, res, next) => {
  if (req.user.status !== 'approved') {
    return res.status(403).json({
      success: false,
      message: 'Your account is not approved yet. Please wait for admin approval',
      status: req.user.status
    });
  }
  next();
};

/**
 * Check if user is admin
 * Must be used after protect middleware
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required'
    });
  }
  next();
};

/**
 * Check if user is alumni
 * Must be used after protect middleware
 */
const requireAlumni = (req, res, next) => {
  if (req.user.role !== 'alumni') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only alumni can perform this action'
    });
  }
  next();
};

/**
 * Check if user is either student or alumni (not admin)
 * Must be used after protect middleware
 */
const requireMember = (req, res, next) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({
      success: false,
      message: 'This action is only available to students and alumni'
    });
  }
  next();
};

/**
 * Optional authentication - attaches user if token exists, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (token) {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId).select('-password -refreshToken');
      
      if (user) {
        req.user = user;
        req.userId = user._id;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

module.exports = {
  protect,
  requireApproved,
  requireAdmin,
  requireAlumni,
  requireMember,
  optionalAuth
};
