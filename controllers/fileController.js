const prisma = require("../db");
const path = require("path");
const fsPromises = require("fs").promises;
const STORAGE_LIMIT = 100 * 1024 * 1024;

function getUploadedFilePath(filename) {
  const uploadsDirectory = path.resolve(__dirname, "..", "uploads");
  const filePath = path.resolve(uploadsDirectory, filename);

  if (!filePath.startsWith(`${uploadsDirectory}${path.sep}`)) {
    throw new Error("Invalid File Path.");
  }

  return filePath;
}

async function removeUploadedFile(filename) {
  if (!filename) return;

  const filePath = getUploadedFilePath(filename);

  try {
    await fsPromises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

async function getAllFiles(req, res, next) {
  try {
    const { search, sortBy, type } = req.query;
    const sortOptions = {
      newest: { createdAt: "desc" },
      oldest: { createdAt: "asc" },
      "name-asc": { originalName: "asc" },
      "name-desc": { originalName: "desc" },
      "size-desc": { size: "desc" },
      "size-asc": { size: "asc" },
    };

    const typeFilters = {
      images: {
        mimeType: {
          startsWith: "image/",
        },
      },
      documents: {
        mimeType: {
          in: [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "text/plain",
          ],
        },
      },
    };

    const selectedType = typeFilters[type] ? type : "all";
    const orderBy = sortOptions[sortBy] || sortOptions.newest;

    const files = await prisma.file.findMany({
      where: {
        userId: req.user.id,
        ...(search && {
          originalName: {
            contains: search,
            mode: "insensitive",
          },
        }),
        ...(selectedType !== "all" && typeFilters[selectedType]),
      },
      include: {
        folder: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy,
    });

    res.render("files", {
      files,
      search: search || "",
      sortBy: sortOptions[sortBy] ? sortBy : "newest",
      type: selectedType,
    });
  } catch (error) {
    next(error);
  }
}

function getUploadPage(req, res) {
  const { folderId } = req.query;
  res.render("upload", {
    error: null,
    folderId: folderId || null,
  });
}

async function uploadFile(req, res, next) {
  try {
    const { folderId } = req.body;
    if (!req.file) {
      return res.status(400).render("upload", {
        error: "Please select a file to upload",
        folderId: folderId || null,
      });
    }

    const { originalname, filename, mimetype, size } = req.file;

    const storage = await prisma.file.aggregate({
      where: {
        userId: req.user.id,
      },
      _sum: {
        size: true,
      },
    });

    const storageUsed = storage._sum.size || 0;

    if (storageUsed + size > STORAGE_LIMIT) {
      await removeUploadedFile(filename);

      return res.status(400).render("upload", {
        error:
          "Storage limit exceeded. Your account has a maximum storage capacity of 100MB.",
        folderId: folderId || null,
      });
    }

    if (folderId) {
      const folder = await prisma.folder.findFirst({
        where: {
          id: folderId,
          userId: req.user.id,
        },
      });

      if (!folder) {
        await removeUploadedFile(filename);

        return res.status(404).render("error", {
          title: "Folder Not Found",
          message: "The selected folder doesn't exist.",
        });
      }
    }

    const existingFile = await prisma.file.findFirst({
      where: {
        userId: req.user.id,
        folderId: folderId || null,
        originalName: {
          equals: originalname,
          mode: "insensitive",
        },
      },
    });

    if (existingFile) {
      await removeUploadedFile(filename);

      return res.status(400).render("upload", {
        error: "A file with this name already exists in this location.",
        folderId: folderId || null,
      });
    }

    await prisma.file.create({
      data: {
        originalName: originalname,
        storedName: filename,
        mimeType: mimetype,
        size,
        userId: req.user.id,
        folderId: folderId || null,
      },
    });

    res.redirect(folderId ? `/folders/${folderId}` : "/folders");
  } catch (error) {
    if (req.file) {
      try {
        await removeUploadedFile(req.file.filename);
      } catch (cleanupError) {
        console.error("Failed to clean up uploaded file:", cleanupError);
      }
    }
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

    const filePath = getUploadedFilePath(file.storedName);

    res.download(filePath, file.originalName, (error) => {
      if (!error) return;

      if (res.headersSent) {
        return next(error);
      }

      if (error.code === "ENOENT") {
        return res.status(404).render("error", {
          title: "File not found",
          message: "The file is no longer available on the server.",
        });
      }
      next(error);
    });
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

    const filePath = getUploadedFilePath(file.storedName);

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

    res.redirect(file.folderId ? `/folders/${file.folderId}` : "/folders");
  } catch (error) {
    next(error);
  }
}

async function renameFile(req, res, next) {
  try {
    const { id } = req.params;
    const { newName } = req.body;

    const file = await prisma.file.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!file) {
      return res.status(404).render("error", {
        title: "File Not Found",
        message: "The file you're trying to rename doesn't exist.",
      });
    }

    const trimmedName = newName?.trim();

    if (!trimmedName) {
      return res.status(400).render("error", {
        title: "Invalid Filename",
        message: "The filename cannot be empty",
      });
    }

    const existingFile = await prisma.file.findFirst({
      where: {
        userId: req.user.id,
        folderId: file.folderId,
        originalName: {
          equals: trimmedName,
          mode: "insensitive",
        },
        id: {
          not: file.id,
        },
      },
    });

    if (existingFile) {
      const message = "A file with this name already exists in this location.";

      return res.redirect(
        file.folderId
          ? `/folders/${file.folderId}?error=${encodeURIComponent(message)}`
          : `/folders?error=${encodeURIComponent(message)}`,
      );
    }

    await prisma.file.update({
      where: {
        id: file.id,
      },
      data: {
        originalName: trimmedName,
      },
    });

    res.redirect(file.folderId ? `/folders/${file.folderId}` : "/folders");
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
  renameFile,
};
