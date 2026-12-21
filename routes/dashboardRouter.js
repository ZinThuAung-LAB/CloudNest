const { Router } = require("express");
const dashboardController = require("../controllers/dashboardController");
const ensureAuthenticated = require("../middleware/ensureAuthenticated");

const dashboardRouter = Router();

dashboardRouter.get("/", ensureAuthenticated, dashboardController.getDashboard);

module.exports = dashboardRouter;
