import { Router, Application } from 'express';
import * as controller from '../controllers/fileUpload.controller';
import * as imageController from '../controllers/imageUpload.controller';

const router = Router();

// File upload routes
router.post('/upload-file/:projectId', controller.uploadFile);
router.post('/upload-file-state9/:projectId', controller.uploadFileState9);
router.post('/upload-file-final/:projectId', controller.uploadFileFinalState);
router.get('/files/:studentId', controller.getFilesList);
router.get('/files/:studentId/:name', controller.downloadFiles);
router.post('/profile/:studentId', imageController.uploadFileImage);
router.get('/get-file-project/:projectId', controller.getFilesListProject);

// Export route setup function for backward compatibility
const routes = (app: Application): void => {
  app.use(router);
};

export default routes;
