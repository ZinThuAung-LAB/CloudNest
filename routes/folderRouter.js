const { Router } = require("express");
const folderController = require("../controllers/folderController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");
const { folder } = require("../db");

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

module.exports = folderRouter;
