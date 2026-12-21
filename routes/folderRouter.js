const { Router } = require("express");
const folderController = require("../controllers/folderController");

const folderRouter = Router();

folderRouter.get("/", folderController.getAllFolders);

folderRouter.get("/new", folderController.getNewFolderPage);

module.exports = folderRouter;
