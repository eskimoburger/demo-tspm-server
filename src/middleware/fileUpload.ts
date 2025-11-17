import { Request } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

const DIR = './public/uploads/';

const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    const projectId = req.params.projectId;
    const dir = path.join(DIR, projectId);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const fileName = file.originalname.toLocaleLowerCase().split(' ').join('-');
    cb(null, fileName);
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 10, // 10MB limit
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedMimeTypes = ['image/png', 'image/jpg', 'image/jpeg', 'application/pdf'];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File types allowed: .jpeg, .jpg, .png, and .pdf'));
    }
  },
});

export const fileUploadMiddleware = upload.single('file');
