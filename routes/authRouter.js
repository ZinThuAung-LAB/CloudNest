const { Router } = require("express");
const authRouter = Router();
const authController = require("../controllers/authController");

authRouter.get("/login", authController.getLoginPage);

authRouter.get("/register", authController.getRegisterPage);

module.exports = authRouter;
