"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFileImage = void 0;
const database_1 = require("../config/database");
const TestStudent_1 = require("../entities/TestStudent");
const testStudentRepo = () => database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
const FILE_TYPE_MAP = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
};
const uploadFileImage = async (req, res) => {
    const studentId = req.params.studentId;
    try {
        if (!req.file) {
            res.status(400).send({ message: 'Choose a file to upload' });
            return;
        }
        const extension = FILE_TYPE_MAP[req.file.mimetype];
        if (!extension) {
            res.status(400).send({ message: 'Invalid file type' });
            return;
        }
        const picPath = `${studentId}.${extension}`;
        // Update student picture using TypeORM
        await testStudentRepo().update({ student_id: studentId }, { pic: picPath });
        res.status(200).send({
            message: 'File uploaded successfully: ' + req.file.originalname,
            name: req.file.originalname,
            status: true,
        });
    }
    catch (err) {
        console.error(err);
        if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(500).send({
                message: 'File size should be less than 5MB',
            });
            return;
        }
        res.status(500).send({
            message: `Error occurred: ${err.message}`,
        });
    }
};
exports.uploadFileImage = uploadFileImage;
//# sourceMappingURL=imageUpload.controller.js.map