const { Router } = require("express");
const fileController = require("../controllers/fileController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");

const fileRouter = Router();

fileRouter.get("/", ensureAuthenticated, fileController.getAllFiles);

fileRouter.get("/upload", ensureAuthenticated, fileController.getUploadPage);

module.exports = fileRouter;
