const prisma = require("../db");

async function getAllFolders(req, res) {
  try {
    const folders = await prisma.folder.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    res.render("folders", { folders });
  } catch (error) {
    next(error);
  }
}

function getNewFolderPage(req, res) {
  res.render("newFolder");
}

async function createFolder(req, res, next) {
  try {
    const { name } = req.body;

    await prisma.folder.create({
      data: {
        name,
        userId: req.user.id,
      },
    });
    res.redirect("/folders");
  } catch (error) {
    next(error);
  }
}

async function deleteFolder(req, res, next) {
  try {
    const { id } = req.params;

    await prisma.folder.deleteMany({
      where: {
        id,
        userId: req.user.id,
      },
    });
    res.redirect("/folders");
  } catch (error) {
    next(error);
  }
}

async function renameFolder(req, res, next) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    await prisma.folder.updateMany({
      where: {
        id,
        userId: req.user.id,
      },
      data: {
        name,
      },
    });
    res.redirect("/folders");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllFolders,
  getNewFolderPage,
  createFolder,
  deleteFolder,
  renameFolder,
};
