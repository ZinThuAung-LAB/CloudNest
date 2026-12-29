require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const errorHandler = require("./middleware/errorHandler");
const session = require("express-session");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");
const passport = require("./config/passport");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing from environment variables.");
}

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  app.set("trust proxy", 1);
}

const prisma = require("./db");
const indexRouter = require("./routes/indexRouter");
const authRouter = require("./routes/authRouter");
const dashboardRouter = require("./routes/dashboardRouter");
const folderRouter = require("./routes/folderRouter");
const fileRouter = require("./routes/fileRouter");
const shareRouter = require("./routes/shareRouter");

app.use(helmet());

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
      sessionModelName: "session",
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
    },
  }),
);
app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.isAuthenticated = req.isAuthenticated();
  next();
});

app.set("view engine", "ejs");

app.use("/", indexRouter);
app.use("/auth", authRouter);
app.use("/dashboard", dashboardRouter);
app.use("/folders", folderRouter);
app.use("/files", fileRouter);
app.use("/share", shareRouter);

app.use((req, res, next) => {
  res.status(404).render("error", {
    title: "Page not foound",
    message: "Sorry, the page you're looking for doen't exist.",
  });
});

app.use(errorHandler);

async function startServer() {
  try {
    await prisma.$connect();

    console.log("Connected to PostgreSQL through Prisma!");

    app.listen(PORT, () => {
      console.log(`CloudNest server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start CloudNest", error);
    process.exit(1);
  }
}

startServer();
