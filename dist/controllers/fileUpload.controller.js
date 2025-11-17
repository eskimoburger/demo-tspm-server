"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFilesListProject = exports.downloadFiles = exports.getFilesList = exports.EditUploadFileFinalState = exports.uploadFileFinalState = exports.uploadFileState9 = exports.uploadFile = void 0;
const database_1 = require("../config/database");
const TestProjectFile_1 = require("../entities/TestProjectFile");
const TestDataProject_1 = require("../entities/TestDataProject");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const testProjectFileRepo = () => database_1.AppDataSource.getRepository(TestProjectFile_1.TestProjectFile);
const testDataProjectRepo = () => database_1.AppDataSource.getRepository(TestDataProject_1.TestDataProject);
const uploadFile = async (req, res) => {
    const projectId = parseInt(req.params.projectId);
    try {
        if (!req.file) {
            res.status(400).send({ message: 'Choose a file to upload' });
            return;
        }
        const filePath = `${projectId}/${req.file.originalname}`;
        // Update file path in database using TypeORM
        await testProjectFileRepo().update({ id_project: projectId }, { state3_file: filePath });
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
                message: 'File size should be less than 10MB',
            });
            return;
        }
        res.status(500).send({
            message: `Error occurred: ${err.message}`,
        });
    }
};
exports.uploadFile = uploadFile;
const uploadFileState9 = async (req, res) => {
    const projectId = parseInt(req.params.projectId);
    try {
        if (!req.file) {
            res.status(400).send({ message: 'Choose a file to upload' });
            return;
        }
        const filePath = `${projectId}/${req.file.originalname}`;
        // Update file path using TypeORM
        await testProjectFileRepo().update({ id_project: projectId }, { state9_file: filePath });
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
                message: 'File size should be less than 10MB',
            });
            return;
        }
        res.status(500).send({
            message: `Error occurred: ${err.message}`,
        });
    }
};
exports.uploadFileState9 = uploadFileState9;
const uploadFileFinalState = async (req, res) => {
    const projectId = parseInt(req.params.projectId);
    try {
        if (!req.file) {
            res.status(400).send({ message: 'Choose a file to upload' });
            return;
        }
        const filePath = `${projectId}/${req.file.originalname}`;
        // Use transaction for multiple updates
        await database_1.AppDataSource.transaction(async (transactionalEntityManager) => {
            // Update file path
            await transactionalEntityManager.update(TestProjectFile_1.TestProjectFile, { id_project: projectId }, { final_file: filePath });
            // Reset final assessment status
            await transactionalEntityManager.update(TestDataProject_1.TestDataProject, { id: projectId }, { final_asses: 0 });
        });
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
                message: 'File size should be less than 10MB',
            });
            return;
        }
        res.status(500).send({
            message: `Error occurred: ${err.message}`,
        });
    }
};
exports.uploadFileFinalState = uploadFileFinalState;
const EditUploadFileFinalState = async (req, res) => {
    const projectId = parseInt(req.params.projectId);
    try {
        if (!req.file) {
            res.status(400).send({ message: 'Choose a file to upload' });
            return;
        }
        const filePath = `${projectId}/${req.file.originalname}`;
        await testProjectFileRepo().update({ id_project: projectId }, { final_file: filePath });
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
                message: 'File size should be less than 10MB',
            });
            return;
        }
        res.status(500).send({
            message: `Error occurred: ${err.message}`,
        });
    }
};
exports.EditUploadFileFinalState = EditUploadFileFinalState;
const getFilesList = (req, res) => {
    const fullUrl = req.protocol + 's://' + req.get('host');
    const studentId = req.params.studentId;
    const uploadPath = path_1.default.join(global.__basedir, '../public/uploads', studentId);
    fs_1.default.readdir(uploadPath, (err, files) => {
        if (err) {
            res.status(500).send({
                message: 'Files not found.',
            });
            return;
        }
        const filesList = files.map((file) => ({
            name: file,
            url: `${fullUrl}/files/${studentId}/${file}`,
            show: `${fullUrl}/${studentId}/${file}`,
        }));
        res.status(200).send(filesList);
    });
};
exports.getFilesList = getFilesList;
const downloadFiles = (req, res) => {
    const fileName = req.params.name;
    const studentId = req.params.studentId;
    const uploadPath = path_1.default.join(global.__basedir, '../public/uploads');
    const filePath = path_1.default.join(uploadPath, studentId, fileName);
    res.download(filePath, (err) => {
        if (err) {
            res.status(500).send({
                message: 'File cannot be downloaded: ' + err.message,
            });
        }
    });
};
exports.downloadFiles = downloadFiles;
const getFilesListProject = (req, res) => {
    const fullUrl = req.protocol + '://' + req.get('host');
    const { projectId } = req.params;
    const uploadPath = path_1.default.join(global.__basedir, '../public/uploads', projectId);
    fs_1.default.readdir(uploadPath, (err, files) => {
        if (err) {
            res.status(500).send({
                message: 'Files not found.',
            });
            return;
        }
        const filterFile = (filename) => {
            return filename !== 'state3file.pdf' && filename !== 'state9file.pdf';
        };
        const filesList = files
            .filter(filterFile)
            .map((filename) => {
            const stats = fs_1.default.statSync(path_1.default.join(uploadPath, filename));
            return {
                name: filename,
                time: stats.mtime.getTime(),
                url: `${fullUrl}/files/${projectId}/${filename}`,
                show: `${fullUrl}/${projectId}/${filename}`,
            };
        })
            .sort((a, b) => b.time - a.time);
        res.status(200).send(filesList);
    });
};
exports.getFilesListProject = getFilesListProject;
//# sourceMappingURL=fileUpload.controller.js.map