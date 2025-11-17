import { Router, Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { TestStudent } from '../entities/TestStudent';

const router = Router();

// Get student profile by student ID
router.get('/student-profile/:studentId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;

    const testStudentRepo = AppDataSource.getRepository(TestStudent);
    const results = await testStudentRepo.find({
      where: { student_id: studentId }
    });

    if (results.length === 0) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    const student = results[0];
    let status = false;
    const fullUrl = `${req.protocol}://${req.get('host')}/imagesProfiles/${student.pic}`;
    const noImage = `${req.protocol}://${req.get('host')}/imagesProfiles/noimage.jpg`;
    let picture = '';

    if (student.pic === 'ยังไม่มีรายละเอียด' || !student.pic) {
      picture = noImage;
      status = false;
    } else {
      picture = fullUrl;
      status = true;
    }

    res.send({
      dataStudent: student,
      picture: { status, data: picture }
    });
  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
