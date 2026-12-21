const { Router } = require("express");
const fileController = require("../controllers/fileController");

const fileRouter = Router();

fileRouter.get("/", fileController.getAllFiles);

fileRouter.get("/upload", fileController.getUploadPage);

module.exports = fileRouter;
    