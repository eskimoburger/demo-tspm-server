import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { TestStudent } from '../entities/TestStudent';

const testStudentRepo = () => AppDataSource.getRepository(TestStudent);

const FILE_TYPE_MAP: { [key: string]: string } = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
};

export const uploadFileImage = async (req: Request, res: Response): Promise<void> => {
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
    await testStudentRepo().update(
      { student_id: studentId },
      { pic: picPath }
    );

    res.status(200).send({
      message: 'File uploaded successfully: ' + req.file.originalname,
      name: req.file.originalname,
      status: true,
    });
  } catch (err: any) {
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
