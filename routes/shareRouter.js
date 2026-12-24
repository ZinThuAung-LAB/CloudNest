const { Router } = require("express");
const shareController = require("../controllers/shareController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");
const shareRouter = Router();

shareRouter.get("/:token", shareController.getSharedFolder);
shareRouter.get("/:token/folder/:folderId", shareController.getSharedFolder);
shareRouter.get(
  "/:token/files/:fileId/download",
  shareController.downloadSharedFile,
);
shareRouter.post(
  "/:id/revoke",
  ensureAuthenticated,
  shareController.revokeShareLink,
);

module.exports = shareRouter;
