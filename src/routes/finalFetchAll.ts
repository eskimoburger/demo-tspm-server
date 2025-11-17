import { Router, Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { TestStudent } from '../entities/TestStudent';
import { Teacher } from '../entities/Teacher';

const router = Router();

// Fetch list of students and teachers for insert data
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const testStudentRepo = AppDataSource.getRepository(TestStudent);
    const teacherRepo = AppDataSource.getRepository(Teacher);

    // Get all students with formatted names
    const students = await testStudentRepo
      .createQueryBuilder('test_students')
      .select([
        "CONCAT(test_students.prefix_th, ' ', test_students.student_name_th, ' ', test_students.student_lastname_th) as name",
        'test_students.student_id as id'
      ])
      .getRawMany();

    // Get all teachers
    const teachers = await teacherRepo.find();

    res.json({
      studentList: students,
      teacherList: teachers
    });
  } catch (error) {
    console.error('Fetch all error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
