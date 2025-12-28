const User = require('../models/User');
const { generateTokenPair, verifyRefreshToken } = require('../utils/jwt');
const { validateStudentId, validateEmail, validatePassword, sanitizeString } = require('../utils/validators');
const { notifyAccountApproved, notifyAccountRejected } = require('../utils/notifications');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * @route   POST /api/auth/register
 * @desc    Register new user (creates pending account)
 * @access  Public
 */
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, studentId, role } = req.body;
  const allowedRoles = ['student', 'alumni', 'admin'];

  // ============================================================
  // STEP 1: VALIDATE REQUIRED FIELDS (INPUT VALIDATION)
  // ============================================================

  // Validate name
  const rawName = typeof name === 'string' ? name.trim() : '';
  if (!rawName) {
    return res.status(400).json({
      success: false,
      message: 'Name is required'
    });
  }

  // Validate email
  if (!email || typeof email !== 'string' || email.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Email is required'
    });
  }

  // Validate password
  if (!password || typeof password !== 'string' || password.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Password is required'
    });
  }

  // Validate studentId
  if (!studentId || typeof studentId !== 'string' || studentId.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Student ID is required'
    });
  }

  // ============================================================
  // STEP 2: NORMALIZE & SANITIZE INPUTS
  // ============================================================

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedStudentId = studentId.toString().toUpperCase().trim();
  const sanitizedName = sanitizeString(rawName);
  const normalizedRole = (role || 'student').toString().toLowerCase().trim();

  if (!sanitizedName) {
    return res.status(400).json({
      success: false,
      message: 'Name is required'
    });
  }

  if (!allowedRoles.includes(normalizedRole)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid role. Allowed roles are student, alumni, or admin'
    });
  }

  // ============================================================
  // STEP 3: VALIDATE EMAIL FORMAT
  // ============================================================

  const emailValidation = validateEmail(normalizedEmail);
  if (!emailValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: emailValidation.error
    });
  }

  // ============================================================
  // STEP 4: VALIDATE PASSWORD STRENGTH
  // ============================================================

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: passwordValidation.error
    });
  }

  // ============================================================
  // STEP 5: VALIDATE STUDENT ID FORMAT
  // ============================================================

  const studentIdValidation = validateStudentId(normalizedStudentId);
  if (!studentIdValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: studentIdValidation.error
    });
  }

  // ============================================================
  // STEP 6: CHECK FOR DUPLICATES (EMAIL AND STUDENT ID)
  // ============================================================

  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { studentId: normalizedStudentId }]
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered. Please use a different email or login if you already have an account'
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Student ID already registered. Please use a different Student ID or login if you already have an account'
      });
    }
  }

  // ============================================================
  // STEP 7: CREATE USER AS ACTIVE/APPROVED BY DEFAULT
  // ============================================================

  const user = await User.create({
    name: sanitizedName,
    email: normalizedEmail,
    password,
    studentId: normalizedStudentId,
    role: normalizedRole,
    status: 'approved' // Active by default; no admin approval required
  });

  // ============================================================
  // STEP 8: GENERATE TOKEN AND AUTO-LOGIN USER
  // ============================================================
  
  // Generate tokens (same as login flow)
  const { accessToken, refreshToken } = generateTokenPair(user);
  
  // Save refresh token to database
  user.refreshToken = refreshToken;
  await user.save();

  // ============================================================
  // STEP 9: RETURN SUCCESS RESPONSE WITH TOKEN
  // ============================================================

  res.status(201).json({
    success: true,
    message: 'Registration successful! You are now logged in.',
    token: accessToken,
    data: {
      token: accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        batch: user.batch,
        role: user.role,
        status: user.status
      }
    }
  });
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user and return JWT tokens
 * @access  Public
 */
exports.login = asyncHandler(async (req, res) => {
  const { email, studentId, password } = req.body;
  
  // User must provide either email or studentId
  if (!email && !studentId) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email or student ID'
    });
  }
  
  if (!password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide password'
    });
  }
  
  // Find user by email or studentId
  const query = email ? { email } : { studentId: studentId.toUpperCase() };
  const user = await User.findOne(query).select('+password');
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
  
  // Check password
  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
  
  // Ignore account status during login; valid credentials always proceed
  
  // Generate tokens
  const { accessToken, refreshToken } = generateTokenPair(user);
  
  // Save refresh token to database
  user.refreshToken = refreshToken;
  await user.save();
  
  // 🔧 FIX: Return response with standard success format
  // This matches the format expected by frontend:
  // - success: true indicates successful login
  // - data object contains token and user info
  // - frontend extracts token from response.data.token OR response.token
  res.status(200).json({
    success: true,
    message: 'Login successful',
    token: accessToken,
    data: {
      token: accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }
  });
});

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token using refresh token
 * @access  Public
 */
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  
  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: 'Refresh token is required'
    });
  }
  
  // Verify refresh token
  const decoded = verifyRefreshToken(refreshToken);
  
  // Find user with this refresh token
  const user = await User.findOne({
    _id: decoded.userId,
    refreshToken: refreshToken
  });
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
  
  // Generate new token pair
  const tokens = generateTokenPair(user);
  
  // Update refresh token in database
  user.refreshToken = tokens.refreshToken;
  await user.save();
  
  res.json({
    success: true,
    message: 'Token refreshed successfully',
    data: tokens
  });
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (invalidate refresh token)
 * @access  Private
 */
exports.logout = asyncHandler(async (req, res) => {
  // Clear refresh token from database
  req.user.refreshToken = null;
  await req.user.save();
  
  res.json({
    success: true,
    message: 'Logged out successfully',
    data: {}
  });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user
 * @access  Private
 */
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId).select('-password -refreshToken');
  
  res.json({
    success: true,
    message: 'Current user retrieved successfully',
    data: { user }
  });
});
