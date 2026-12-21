const bcrypt = require("bcryptjs");
const prisma = require("../db");

function getLoginPage(req, res) {
  const messages = req.session.messages || [];
  const error = messages.pop();
  req.session.messages = [];
  res.render("login", { error });
}

function logoutUser(req, res, next) {
  req.logout((error) => {
    if (error) {
      return next(error);
    }
    res.redirect("/auth/login");
  });
}

function getRegisterPage(req, res) {
  res.render("register");
}

async function registerUser(req, res, next) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).render("register", {
        error: "All field are required!",
      });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      return res.status(400).render("register", {
        error: "Username or email is already registered.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
      },
    });

    return res.redirect("/auth/login");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getLoginPage,
  getRegisterPage,
  registerUser,
  logoutUser,
};
