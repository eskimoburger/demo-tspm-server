import { Router, Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { TestStudent } from '../entities/TestStudent';
import { TestStudentReg } from '../entities/TestStudentReg';
import { StudentReg } from '../entities/StudentReg';
import { TeacherReg } from '../entities/TeacherReg';
import { StudentRegForTest } from '../entities/StudentRegForTest';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';

const router = Router();

// Upload data from CSV files
router.post('/test', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      student_id,
      prefix_th,
      student_name_th,
      student_lastname_th,
      prefix_eng,
      student_name_eng,
      student_lastname_eng,
      student_email
    } = req.body;

    const testStudentRepo = AppDataSource.getRepository(TestStudent);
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
  } catch (error) {
    console.error('Upload test student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Post data to student_reg
router.post('/sendreg', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    const testStudentRegRepo = AppDataSource.getRepository(TestStudentReg);
    const newReg = testStudentRegRepo.create({
      username,
      password
    });

    const result = await testStudentRegRepo.save(newReg);
    console.log('Upload All Student to Reg Successfully!!');
    res.send(result);
  } catch (error) {
    console.error('Send registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send email (Note: Contains hardcoded credentials - should use environment variables)
router.post('/mail', async (req: Request, res: Response): Promise<void> => {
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
  } catch (error) {
    console.error('Send mail error:', error);
    res.status(500).send(error);
  }
});

// Get all test students
router.get('/get', async (req: Request, res: Response): Promise<void> => {
  try {
    const testStudentRepo = AppDataSource.getRepository(TestStudent);
    const results = await testStudentRepo.find();
    res.send(results);
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).send((error as any).message);
  }
});

// Show all tables
router.get('/show', async (req: Request, res: Response): Promise<void> => {
  try {
    const query = `SELECT table_name FROM information_schema.tables WHERE table_schema = 'cpe08'`;
    const results = await AppDataSource.query(query);
    console.log(results.length);
    res.send(results);
  } catch (error) {
    console.error('Show tables error:', error);
    res.status(500).send((error as any).message);
  }
});

// Login with useragent check
router.post('/all', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    const studentRegRepo = AppDataSource.getRepository(StudentReg);
    const teacherRegRepo = AppDataSource.getRepository(TeacherReg);

    // Try student first
    let result: any = await studentRegRepo.findOne({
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
      const isMobile = (req as any).useragent?.isMobile || false;
      res.send(isMobile);
      console.log(isMobile);
    } else {
      res.json({
        loggedIn: false,
        message: 'รหัสนิสิตหรือรหัสผ่านไม่ถูกต้อง'
      });
    }
  } catch (error) {
    console.error('Login all error:', error);
    res.status(500).json({ loggedIn: false, message: 'Server error' });
  }
});

// Save multiple students (bulk insert)
router.post('/save-students', async (req: Request, res: Response): Promise<void> => {
  try {
    const { testData } = req.body;

    if (!testData || !Array.isArray(testData)) {
      res.status(400).json({ message: 'Invalid test data' });
      return;
    }

    // Use raw query for bulk insert (more efficient than individual saves)
    const values = testData.map((data: any) => [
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

    await AppDataSource.query(query, [values]);
    console.log('complete');
    res.send('complete');
  } catch (error) {
    console.error('Save students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send registration with hashed password
router.post('/send-reg-hash', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, number } = req.body;

    const salt = await bcrypt.genSalt();
    const hashPassword = await bcrypt.hash(password, salt);

    const studentRegRepo = AppDataSource.getRepository(StudentRegForTest);
    const newReg = studentRegRepo.create({
      username,
      password: hashPassword
    });

    await studentRegRepo.save(newReg);
    console.log(`Upload All Student ${number} to Reg Successfully!!`);
    res.send({ number, student: username });
  } catch (error) {
    console.error('Send reg hash error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check hashed password
router.post('/hashcheck', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    const studentRegRepo = AppDataSource.getRepository(StudentRegForTest);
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
    } else {
      res.json({ loggedIn: false, message: 'wrong password or username' });
    }
  } catch (error) {
    console.error('Hash check error:', error);
    res.status(500).json({ loggedIn: false, message: 'Server error' });
  }
});

export default router;
