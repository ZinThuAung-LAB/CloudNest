const { Router } = require("express");
const folderController = require("../controllers/folderController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");

const folderRouter = Router();

folderRouter.get("/", ensureAuthenticated, folderController.getAllFolders);

folderRouter.get("/new", ensureAuthenticated, folderController.getNewFolderPage);
 
module.exports = folderRouter;
