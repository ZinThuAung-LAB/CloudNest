const { Router } = require("express");
const fileController = require("../controllers/fileController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");
const upload = require("../config/multer");
const { folder } = require("../db");

const fileRouter = Router();

function handleUpload(req, res, next) {
  upload.single("file")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).render("upload", {
        error: "File size cannot exceed 10 MB.",
        folderId: req.body.folderId || null,
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).render("upload", {
        error: "Unexpected file field. Please use a correct upload form.",
        folderId: req.body.folderId || null,
      });
    }

    if (error.message === "Unsupported file type.") {
      return res.status(400).render("upload", {
        error: error.message,
        folderId: req.body.folderId || null,
      });
    }

    next(error);
  });
}

fileRouter.get("/", ensureAuthenticated, fileController.getAllFiles);

fileRouter.get(
  "/:id/download",
  ensureAuthenticated,
  fileController.downloadFile,
);

fileRouter.get("/upload", ensureAuthenticated, fileController.getUploadPage);
fileRouter.post(
  "/upload",
  ensureAuthenticated,
  handleUpload,
  fileController.uploadFile,
);

fileRouter.post("/:id/delete", ensureAuthenticated, fileController.deleteFile);

fileRouter.post("/:id/rename", ensureAuthenticated, fileController.renameFile);

module.exports = fileRouter;
