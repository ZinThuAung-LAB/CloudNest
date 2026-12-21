const { Router } = require("express");
const authRouter = Router();
const authController = require("../controllers/authController");
const passport = require("../config/passport");

authRouter.get("/login", authController.getLoginPage);
authRouter.post(
  "/login",
  passport.authenticate("local", {
    failureRedirect: "/auth/login",
    failureMessage: true,
  }),
  (req, res) => {
    res.redirect("/dashboard");
  },
);

authRouter.get("/register", authController.getRegisterPage);
authRouter.post("/register", authController.registerUser);

module.exports = authRouter;
