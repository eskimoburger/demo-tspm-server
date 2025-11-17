import { Request } from 'express';
import { UploadedFile } from 'express-fileupload';

declare global {
  namespace Express {
    interface Request {
      files?: {
        [key: string]: UploadedFile | UploadedFile[];
      } | null;
    }
  }
}

export interface AuthRequest extends Request {
  user?: {
    id: string | number;
    username: string;
    role?: string;
  };
}
