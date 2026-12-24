const { Router } = require("express");
const folderController = require("../controllers/folderController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");
const shareController = require("../controllers/shareController");

const folderRouter = Router();

folderRouter.get("/", ensureAuthenticated, folderController.getAllFolders);

folderRouter.get(
  "/new",
  ensureAuthenticated,
  folderController.getNewFolderPage,
);
folderRouter.post("/new", ensureAuthenticated, folderController.createFolder);

folderRouter.get(
  "/:id",
  ensureAuthenticated,
  folderController.getFolderContents,
);

folderRouter.post(
  "/:id/delete",
  ensureAuthenticated,
  folderController.deleteFolder,
);

folderRouter.post(
  "/:id/rename",
  ensureAuthenticated,
  folderController.renameFolder,
);

folderRouter.post(
  "/:id/share",
  ensureAuthenticated,
  shareController.createShareLink,
);

module.exports = folderRouter;
