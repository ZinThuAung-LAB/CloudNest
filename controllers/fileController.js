const prisma = require("../db");
const path = require("path");
const fs = require("fs");
const fsPromises = require("fs").promises;

async function getAllFiles(req, res, next) {
  try {
    const files = await prisma.file.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.render("files", {
      files,
    });
  } catch (error) {
    next(error);
  }
}

function getUploadPage(req, res) {
  res.render("upload", { error: null });
}

async function uploadFile(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).render("upload", {
        error: "Please select a file to upload",
      });
    }

    const { originalname, filename, mimetype, size } = req.file;

    await prisma.file.create({
      data: {
        originalName: originalname,
        storedName: filename,
        mimeType: mimetype,
        size,
        userId: req.user.id,
      },
    });

    res.redirect("/files");
  } catch (error) {
    next(error);
  }
}

async function downloadFile(req, res, next) {
  try {
    const { id } = req.params;

    const file = await prisma.file.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!file) {
      return res.status(404).render("error", {
        title: "File Not Found",
        message: "The file you're looking for doen't exist.",
      });
    }

    const filePath = path.join(__dirname, "..", "uploads", file.storedName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).render("error", {
        title: "File Not Found",
        message: "The file is no longer available on the server.",
      });
    }
    res.download(filePath, file.originalName);
  } catch (error) {
    next(error);
  }
}

async function deleteFile(req, res, next) {
  try {
    const { id } = req.params;
    const file = await prisma.file.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!file) {
      return res.status(404).render("error", {
        title: "File Not Found",
        message: "The file you're trying to delete doesn't exist.",
      });
    }

    const filePath = path.join(__dirname, "..", "uploads", file.storedName);

    await prisma.file.delete({
      where: {
        id: file.id,
      },
    });

    try {
      await fsPromises.unlink(filePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    res.redirect("/files");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllFiles,
  getUploadPage,
  uploadFile,
  downloadFile,
  deleteFile,
};
