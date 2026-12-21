function getLoginPage(req, res) {
  res.render("login");
}

function getRegisterPage(req, res) {
  res.render("register");
}

module.exports = {
  getLoginPage,
  getRegisterPage,
};
