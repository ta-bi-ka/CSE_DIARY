const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Multer Configuration for File Uploads
 * Handles image uploads (profile pictures, ID cards, post images)
 */

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = [
    './uploads',
    './uploads/profiles',
    './uploads/id-cards',
    './uploads/posts',
    './uploads/sessions'
  ];
  
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

createUploadDirs();

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Determine upload directory based on field name
    let uploadPath = './uploads';
    
    if (file.fieldname === 'profilePicture') {
      uploadPath = './uploads/profiles';
    } else if (file.fieldname === 'idCardImage') {
      uploadPath = './uploads/id-cards';
    } else if (file.fieldname === 'postImages') {
      uploadPath = './uploads/posts';
    } else if (file.fieldname === 'sessionImage') {
      uploadPath = './uploads/sessions';
    }
    
    cb(null, uploadPath);
  },
  
  filename: function (req, file, cb) {
    // Generate unique filename: timestamp-randomstring-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '_');
    
    cb(null, `${sanitizedName}-${uniqueSuffix}${ext}`);
  }
});

// File filter: Only allow images
const fileFilter = (req, file, cb) => {
  // Allowed mime types
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed'), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB default
  },
  fileFilter: fileFilter
});

// Upload middleware configurations

/**
 * Single file upload
 */
const uploadSingle = (fieldName) => upload.single(fieldName);

/**
 * Multiple files upload (max 5 files)
 */
const uploadMultiple = (fieldName, maxCount = 5) => upload.array(fieldName, maxCount);

/**
 * Multiple fields with different names
 */
const uploadFields = (fields) => upload.fields(fields);

/**
 * Profile picture upload
 */
const uploadProfilePicture = uploadSingle('profilePicture');

/**
 * ID card image upload
 */
const uploadIdCard = uploadSingle('idCardImage');

/**
 * Post images upload (up to 5 images)
 */
const uploadPostImages = uploadMultiple('postImages', 5);

/**
 * Delete file helper
 * @param {String} filePath - Path to file
 */
const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      return true;
    } catch (error) {
      console.error('Failed to delete file:', error);
      return false;
    }
  }
  return false;
};

/**
 * Delete multiple files helper
 * @param {Array} filePaths - Array of file paths
 */
const deleteFiles = (filePaths) => {
  if (!Array.isArray(filePaths)) return false;
  
  filePaths.forEach(filePath => {
    deleteFile(filePath);
  });
  
  return true;
};

module.exports = {
  upload,
  uploadSingle,
  uploadMultiple,
  uploadFields,
  uploadProfilePicture,
  uploadIdCard,
  uploadPostImages,
  deleteFile,
  deleteFiles
};
