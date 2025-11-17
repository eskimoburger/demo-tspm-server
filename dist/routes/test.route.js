"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const TestStudent_1 = require("../entities/TestStudent");
const TestStudentReg_1 = require("../entities/TestStudentReg");
const StudentReg_1 = require("../entities/StudentReg");
const TeacherReg_1 = require("../entities/TeacherReg");
const StudentRegForTest_1 = require("../entities/StudentRegForTest");
const bcrypt = __importStar(require("bcrypt"));
const nodemailer = __importStar(require("nodemailer"));
const router = (0, express_1.Router)();
// Upload data from CSV files
router.post('/test', async (req, res) => {
    try {
        const { student_id, prefix_th, student_name_th, student_lastname_th, prefix_eng, student_name_eng, student_lastname_eng, student_email } = req.body;
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const newStudent = testStudentRepo.create({
            student_id,
            prefix_th,
            student_name_th,
            student_lastname_th,
            student_name_eng,
            student_lastname_eng,
            student_email
        });
        const result = await testStudentRepo.save(newStudent);
        console.log('Upload All Student to database Successfully!!');
        res.send(result);
    }
    catch (error) {
        console.error('Upload test student error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Post data to student_reg
router.post('/sendreg', async (req, res) => {
    try {
        const { username, password } = req.body;
        const testStudentRegRepo = database_1.AppDataSource.getRepository(TestStudentReg_1.TestStudentReg);
        const newReg = testStudentRegRepo.create({
            username,
            password
        });
        const result = await testStudentRegRepo.save(newReg);
        console.log('Upload All Student to Reg Successfully!!');
        res.send(result);
    }
    catch (error) {
        console.error('Send registration error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Send email (Note: Contains hardcoded credentials - should use environment variables)
router.post('/mail', async (req, res) => {
    try {
        const { email, password } = req.body;
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'eskimoburger@gmail.com',
                pass: 'eskee230541'
            }
        });
        const mailOptions = {
            from: 'The Student Project Management System',
            to: email,
            subject: 'Welcome To The Student Project Management System',
            html: `<h2>ยินดีต้อนรับเข้าสู่ระบบการจัดการโครงงานของนิสิตคณะวิศวกรรมศาสตร์ภาควิชาวิศวกรรมไฟฟ้าและคอมพิวเตอร์</h2><h3>รหัสผ่านของคุณคือ  : ${password} </h3>`
        };
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        res.send('Email sent: ' + info.response);
    }
    catch (error) {
        console.error('Send mail error:', error);
        res.status(500).send(error);
    }
});
// Get all test students
router.get('/get', async (req, res) => {
    try {
        const testStudentRepo = database_1.AppDataSource.getRepository(TestStudent_1.TestStudent);
        const results = await testStudentRepo.find();
        res.send(results);
    }
    catch (error) {
        console.error('Get students error:', error);
        res.status(500).send(error.message);
    }
});
// Show all tables
router.get('/show', async (req, res) => {
    try {
        const query = `SELECT table_name FROM information_schema.tables WHERE table_schema = 'cpe08'`;
        const results = await database_1.AppDataSource.query(query);
        console.log(results.length);
        res.send(results);
    }
    catch (error) {
        console.error('Show tables error:', error);
        res.status(500).send(error.message);
    }
});
// Login with useragent check
router.post('/all', async (req, res) => {
    try {
        const { username, password } = req.body;
        const studentRegRepo = database_1.AppDataSource.getRepository(StudentReg_1.StudentReg);
        const teacherRegRepo = database_1.AppDataSource.getRepository(TeacherReg_1.TeacherReg);
        // Try student first
        let result = await studentRegRepo.findOne({
            where: { username }
        });
        // If not found, try teacher
        if (!result) {
            result = await teacherRegRepo.findOne({
                where: { username }
            });
        }
        if (!result) {
            res.json({ loggedIn: false, message: 'ไม่พบข้อมูลผู้ใช้' });
            return;
        }
        console.log(result.username);
        if (password === result.password) {
            // Check if request has useragent
            const isMobile = req.useragent?.isMobile || false;
            res.send(isMobile);
            console.log(isMobile);
        }
        else {
            res.json({
                loggedIn: false,
                message: 'รหัสนิสิตหรือรหัสผ่านไม่ถูกต้อง'
            });
        }
    }
    catch (error) {
        console.error('Login all error:', error);
        res.status(500).json({ loggedIn: false, message: 'Server error' });
    }
});
// Save multiple students (bulk insert)
router.post('/save-students', async (req, res) => {
    try {
        const { testData } = req.body;
        if (!testData || !Array.isArray(testData)) {
            res.status(400).json({ message: 'Invalid test data' });
            return;
        }
        // Use raw query for bulk insert (more efficient than individual saves)
        const values = testData.map((data) => [
            data.studentcode,
            data.prefixname,
            data.studentname,
            data.studentsurname,
            data.prefixnameeng,
            data.studentnameeng,
            data.studentsurnameeng,
            data.studentemail
        ]);
        const query = `INSERT INTO students_fortest (student_id, prefix_th, student_name_th, student_lastname_th, prefix_eng, student_name_eng, student_lastname_eng, student_email) VALUES ?`;
        await database_1.AppDataSource.query(query, [values]);
        console.log('complete');
        res.send('complete');
    }
    catch (error) {
        console.error('Save students error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Send registration with hashed password
router.post('/send-reg-hash', async (req, res) => {
    try {
        const { username, password, number } = req.body;
        const salt = await bcrypt.genSalt();
        const hashPassword = await bcrypt.hash(password, salt);
        const studentRegRepo = database_1.AppDataSource.getRepository(StudentRegForTest_1.StudentRegForTest);
        const newReg = studentRegRepo.create({
            username,
            password: hashPassword
        });
        await studentRegRepo.save(newReg);
        console.log(`Upload All Student ${number} to Reg Successfully!!`);
        res.send({ number, student: username });
    }
    catch (error) {
        console.error('Send reg hash error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
// Check hashed password
router.post('/hashcheck', async (req, res) => {
    try {
        const { username, password } = req.body;
        const studentRegRepo = database_1.AppDataSource.getRepository(StudentRegForTest_1.StudentRegForTest);
        const result = await studentRegRepo.findOne({
            where: { username }
        });
        if (!result) {
            res.json({ loggedIn: false, message: "User doesn't exist" });
            return;
        }
        console.log(result.username);
        const hash = await bcrypt.compare(password, result.password);
        if (hash) {
            res.json({
                loggedIn: true,
                username: username,
                role: 'student' // StudentRegForTest doesn't have role field
            });
        }
        else {
            res.json({ loggedIn: false, message: 'wrong password or username' });
        }
    }
    catch (error) {
        console.error('Hash check error:', error);
        res.status(500).json({ loggedIn: false, message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=test.route.js.map