import { Router, Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Teacher } from '../entities/Teacher';

const router = Router();

// Get all teachers
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherRepo = AppDataSource.getRepository(Teacher);
    const results = await teacherRepo.find();

    res.send(results);
  } catch (error) {
    console.error('Get all teachers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get teacher by username
router.get('/byuser/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const teacherRepo = AppDataSource.getRepository(Teacher);
    const results = await teacherRepo.find({
      where: { username: id }
    });

    console.log('pull Complete');
    res.send(results);
  } catch (error) {
    console.error('Get teacher by username error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new teacher
router.post('/teachers', async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacher_name } = req.body;

    if (!teacher_name) {
      res.status(400).json({ message: 'Teacher name is required' });
      return;
    }

    const teacherRepo = AppDataSource.getRepository(Teacher);

    // Get the last teacher to generate new username
    const teachers = await teacherRepo.find({
      order: { id: 'DESC' },
      take: 1
    });

    if (teachers.length === 0) {
      res.status(500).json({ message: 'No teachers in database to generate username' });
      return;
    }

    const lastTeacher = teachers[0];
    const lastUsername = lastTeacher.username || 't0';

    // Extract number from username (e.g., "t123" -> 123)
    const match = lastUsername.match(/\d+/);
    const lastIndex = match ? parseInt(match[0]) : 0;
    const newIndex = lastIndex + 1;
    const newUsernameFinal = `t${newIndex}`;

    // Create new teacher
    const newTeacher = teacherRepo.create({
      name: teacher_name,
      username: newUsernameFinal
    });

    await teacherRepo.save(newTeacher);
    res.send('Add Complete!!');
  } catch (error) {
    console.error('Add teacher error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
