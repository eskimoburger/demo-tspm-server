import { Router, Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { StudentReg } from '../entities/StudentReg';
import { TestStudentReg } from '../entities/TestStudentReg';
import { TeacherReg } from '../entities/TeacherReg';
import { StudentProject } from '../entities/StudentProject';

const router = Router();

// Login route for students_reg table
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.json({ loggedIn: false, message: 'Username and password are required' });
      return;
    }

    const studentRegRepo = AppDataSource.getRepository(StudentReg);
    const result = await studentRegRepo.findOne({
      where: { username }
    });

    if (!result) {
      res.json({ loggedIn: false, message: "User doesn't exist" });
      return;
    }

    // Direct password comparison (not secure, but matching original implementation)
    if (password === result.password) {
      res.json({
        loggedIn: true,
        username: username,
        role: result.role,
      });
    } else {
      res.json({ loggedIn: false, message: 'wrong password or username' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ loggedIn: false, message: 'Server error' });
  }
});

// Login route for test_students_reg and teachers_reg (UNION query)
router.post('/all', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.json({ loggedIn: false, message: 'Username and password are required' });
      return;
    }

    const testStudentRegRepo = AppDataSource.getRepository(TestStudentReg);
    const teacherRegRepo = AppDataSource.getRepository(TeacherReg);

    // Try to find user in test_students_reg first
    let result = await testStudentRegRepo.findOne({
      where: { username }
    });

    // If not found, try teachers_reg
    if (!result) {
      result = await teacherRegRepo.findOne({
        where: { username }
      }) as any;
    }

    if (!result) {
      res.json({ loggedIn: false, message: 'ไม่พบข้อมูลผู้ใช้' });
      return;
    }

    console.log(`${result.username} Login Complete`);

    // Direct password comparison (not secure, but matching original implementation)
    if (password === result.password) {
      res.json({
        loggedIn: true,
        username: username,
        role: result.role,
        id: result.id,
      });
    } else {
      res.json({
        loggedIn: false,
        message: 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง',
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ loggedIn: false, message: 'Server error' });
  }
});

// Test route (sends username back)
router.post('/test', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username } = req.body;
    console.log(username);
    res.send('good');
  } catch (error) {
    console.error('Test error:', error);
    res.status(500).send('Server error');
  }
});

// Get project by student name
router.get('/getproject/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const studentProjectRepo = AppDataSource.getRepository(StudentProject);
    const results = await studentProjectRepo.find({
      where: { student_name: id }
    });

    if (results.length === 0) {
      res.send([
        {
          project_name_eng: 'nodata',
        },
      ]);
      return;
    }

    res.send(results);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
