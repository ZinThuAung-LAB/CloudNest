const { Router } = require("express");
const fileController = require("../controllers/fileController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");
const upload = require("../config/multer");

const fileRouter = Router();

fileRouter.get("/", ensureAuthenticated, fileController.getAllFiles);

fileRouter.get("/:id/download", ensureAuthenticated, fileController.downloadFile);

fileRouter.get("/upload", ensureAuthenticated, fileController.getUploadPage);
fileRouter.post(
  "/upload",
  ensureAuthenticated,
  upload.single("file"),
  fileController.uploadFile,
);

module.exports = fileRouter;
