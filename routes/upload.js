import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const uploadsDir = join(__dirname, '..', 'uploads');

const router = Router();

// Ensure uploads directory exists
try {
  await fs.access(uploadsDir);
} catch {
  await fs.mkdir(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = (process.env.ALLOWED_FILE_TYPES || 
      'image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm').split(',');
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'), false);
    }
  }
});

// Upload avatar
router.post('/avatar', upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileId = uuidv4();
    const fileExt = extname(req.file.originalname);
    const fileName = `avatar-${fileId}${fileExt}`;
    const filePath = join(uploadsDir, fileName);

    // Process image with sharp (resize and optimize)
    if (req.file.mimetype.startsWith('image/')) {
      await sharp(req.file.buffer)
        .resize(200, 200, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toFile(filePath);
    } else {
      await fs.writeFile(filePath, req.file.buffer);
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${fileName}`;
    
    res.json({
      success: true,
      url: fileUrl,
      filename: fileName
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Upload media (images, videos, etc.)
router.post('/media', upload.single('media'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileId = uuidv4();
    const fileExt = extname(req.file.originalname);
    const fileName = `media-${fileId}${fileExt}`;
    const filePath = join(uploadsDir, fileName);

    // Process based on file type
    if (req.file.mimetype.startsWith('image/')) {
      // Optimize images
      await sharp(req.file.buffer)
        .resize(800, 600, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toFile(filePath);
    } else {
      // For videos and other files, save as-is
      await fs.writeFile(filePath, req.file.buffer);
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${fileName}`;
    
    res.json({
      success: true,
      url: fileUrl,
      filename: fileName,
      type: req.file.mimetype,
      size: req.file.size
    });
  } catch (error) {
    console.error('Media upload error:', error);
    res.status(500).json({ error: 'Media upload failed' });
  }
});

// Delete file
router.delete('/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = join(uploadsDir, filename);
    
    await fs.unlink(filePath);
    
    res.json({ success: true, message: 'File deleted' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(404).json({ error: 'File not found' });
  }
});

export { router as uploadRoutes };