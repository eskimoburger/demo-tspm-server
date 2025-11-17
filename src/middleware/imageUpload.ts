import { Request } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

const FILE_TYPE_MAP: { [key: string]: string } = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
};

const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    const dir = './public/uploads/imagesProfiles/';

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const studentId = req.params.studentId;
    const extension = FILE_TYPE_MAP[file.mimetype];

    if (!extension) {
      return cb(new Error('Invalid file type'), '');
    }

    const filename = `${studentId}.${extension}`;
    console.log(`Saving image as: ${filename}`);
    cb(null, filename);
  },
});

const uploadImage = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 5, // 5MB limit
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedMimeTypes = ['image/jpg', 'image/jpeg', 'image/png'];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File types allowed: .jpeg, .jpg, and .png'));
    }
  },
});

export const imageUploadMiddleware = uploadImage.single('file');
