"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.imageUploadMiddleware = void 0;
const multer_1 = __importDefault(require("multer"));
const fs_1 = __importDefault(require("fs"));
const FILE_TYPE_MAP = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
};
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const dir = './public/uploads/imagesProfiles/';
        if (!fs_1.default.existsSync(dir)) {
            fs_1.default.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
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
const uploadImage = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 5, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = ['image/jpg', 'image/jpeg', 'image/png'];
        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('File types allowed: .jpeg, .jpg, and .png'));
        }
    },
});
exports.imageUploadMiddleware = uploadImage.single('file');
//# sourceMappingURL=imageUpload.js.map