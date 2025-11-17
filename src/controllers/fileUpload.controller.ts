import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { TestProjectFile } from '../entities/TestProjectFile';
import { TestDataProject } from '../entities/TestDataProject';
import fs from 'fs';
import path from 'path';

const testProjectFileRepo = () => AppDataSource.getRepository(TestProjectFile);
const testDataProjectRepo = () => AppDataSource.getRepository(TestDataProject);

export const uploadFile = async (req: Request, res: Response): Promise<void> => {
  const projectId = parseInt(req.params.projectId);

  try {
    if (!req.file) {
      res.status(400).send({ message: 'Choose a file to upload' });
      return;
    }

    const filePath = `${projectId}/${req.file.originalname}`;

    // Update file path in database using TypeORM
    await testProjectFileRepo().update(
      { id_project: projectId },
      { state3_file: filePath }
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
        message: 'File size should be less than 10MB',
      });
      return;
    }

    res.status(500).send({
      message: `Error occurred: ${err.message}`,
    });
  }
};

export const uploadFileState9 = async (req: Request, res: Response): Promise<void> => {
  const projectId = parseInt(req.params.projectId);

  try {
    if (!req.file) {
      res.status(400).send({ message: 'Choose a file to upload' });
      return;
    }

    const filePath = `${projectId}/${req.file.originalname}`;

    // Update file path using TypeORM
    await testProjectFileRepo().update(
      { id_project: projectId },
      { state9_file: filePath }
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
        message: 'File size should be less than 10MB',
      });
      return;
    }

    res.status(500).send({
      message: `Error occurred: ${err.message}`,
    });
  }
};

export const uploadFileFinalState = async (req: Request, res: Response): Promise<void> => {
  const projectId = parseInt(req.params.projectId);

  try {
    if (!req.file) {
      res.status(400).send({ message: 'Choose a file to upload' });
      return;
    }

    const filePath = `${projectId}/${req.file.originalname}`;

    // Use transaction for multiple updates
    await AppDataSource.transaction(async (transactionalEntityManager) => {
      // Update file path
      await transactionalEntityManager.update(TestProjectFile,
        { id_project: projectId },
        { final_file: filePath }
      );

      // Reset final assessment status
      await transactionalEntityManager.update(TestDataProject,
        { id: projectId },
        { final_asses: 0 }
      );
    });

    res.status(200).send({
      message: 'File uploaded successfully: ' + req.file.originalname,
      name: req.file.originalname,
      status: true,
    });
  } catch (err: any) {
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

export const EditUploadFileFinalState = async (req: Request, res: Response): Promise<void> => {
  const projectId = parseInt(req.params.projectId);

  try {
    if (!req.file) {
      res.status(400).send({ message: 'Choose a file to upload' });
      return;
    }

    const filePath = `${projectId}/${req.file.originalname}`;

    await testProjectFileRepo().update(
      { id_project: projectId },
      { final_file: filePath }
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
        message: 'File size should be less than 10MB',
      });
      return;
    }

    res.status(500).send({
      message: `Error occurred: ${err.message}`,
    });
  }
};

export const getFilesList = (req: Request, res: Response): void => {
  const fullUrl = req.protocol + 's://' + req.get('host');
  const studentId = req.params.studentId;
  const uploadPath = path.join((global as any).__basedir, '../public/uploads', studentId);

  fs.readdir(uploadPath, (err, files) => {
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

export const downloadFiles = (req: Request, res: Response): void => {
  const fileName = req.params.name;
  const studentId = req.params.studentId;
  const uploadPath = path.join((global as any).__basedir, '../public/uploads');

  const filePath = path.join(uploadPath, studentId, fileName);

  res.download(filePath, (err) => {
    if (err) {
      res.status(500).send({
        message: 'File cannot be downloaded: ' + err.message,
      });
    }
  });
};

export const getFilesListProject = (req: Request, res: Response): void => {
  const fullUrl = req.protocol + '://' + req.get('host');
  const { projectId } = req.params;
  const uploadPath = path.join((global as any).__basedir, '../public/uploads', projectId);

  fs.readdir(uploadPath, (err, files) => {
    if (err) {
      res.status(500).send({
        message: 'Files not found.',
      });
      return;
    }

    const filterFile = (filename: string): boolean => {
      return filename !== 'state3file.pdf' && filename !== 'state9file.pdf';
    };

    const filesList = files
      .filter(filterFile)
      .map((filename) => {
        const stats = fs.statSync(path.join(uploadPath, filename));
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
