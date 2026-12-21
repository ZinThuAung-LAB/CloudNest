function getAllFiles(req, res) {
  res.render("files");
}

function getUploadPage(req, res) {
  res.render("upload");
}

module.exports = {
  getAllFiles,
  getUploadPage,
};
