const { Router } = require("express");
const shareController = require("../controllers/shareController");

const shareRouter = Router();

shareRouter.get("/:token", shareController.getSharedFolder);
shareRouter.get("/:token/folder/:folderId", shareController.getSharedFolder);
shareRouter.get(
  "/:token/files/:fileId/download",
  shareController.downloadSharedFile,
);

module.exports = shareRouter;
