function getAllFolders(req, res) {
  res.render("folders");
}

function getNewFolderPage(req, res) {
  res.render("newFolder");
}

module.exports = {
  getAllFolders,
  getNewFolderPage,
};
