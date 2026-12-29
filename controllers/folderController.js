const prisma = require("../db");

async function getAllFolders(req, res, next) {
  try {
    const folders = await prisma.folder.findMany({
      where: {
        userId: req.user.id,
        parentId: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const files = await prisma.file.findMany({
      where: {
        userId: req.user.id,
        folderId: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.render("folders", {
      folders,
      files,
      currentFolder: null,
      breadcrumbs: [],
      error: req.query.error || null,
      shareLinks: [],
    });
  } catch (error) {
    next(error);
  }
}

async function getFolderContents(req, res, next) {
  try {
    const { id } = req.params;

    const folder = await prisma.folder.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      include: {
        children: {
          where: {
            userId: req.user.id,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        files: {
          where: {
            userId: req.user.id,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!folder) {
      return res.status(404).render("error", {
        title: "Folder Not Found",
        message: "The folder you're looking for doen't exist.",
      });
    }

    const breadcrumbs = [];
    let parentId = folder.parentId;

    while (parentId) {
      const parent = await prisma.folder.findFirst({
        where: {
          id: parentId,
          userId: req.user.id,
        },
        select: {
          id: true,
          name: true,
          parentId: true,
        },
      });
      if (!parent) break;

      breadcrumbs.unshift(parent);
      parentId = parent.parentId;
    }

    const shareLinks = await prisma.sharedLink.findMany({
      where: {
        folderId: folder.id,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        token: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    res.render("folders", {
      folders: folder.children,
      files: folder.files,
      currentFolder: folder,
      breadcrumbs,
      error: req.query.error || null,
      shareLinks: shareLinks.map((link) => ({
        ...link,
        url: `${req.protocol}://${req.get("host")}/share/${encodeURIComponent(link.token)}`,
      })),
    });
  } catch (error) {
    next(error);
  }
}

async function getNewFolderPage(req, res, next) {
  try {
    const { parentId } = req.query;

    if (parentId) {
      const parentFolder = await prisma.folder.findFirst({
        where: {
          id: parentId,
          userId: req.user.id,
        },
      });

      if (!parentFolder) {
        return res.status(404).render("error", {
          title: "Folder Not Found",
          message: "The parent folder doen't exist.",
        });
      }
    }
    res.render("newFolder", {
      parentId: parentId || null,
      error: null,
    });
  } catch (error) {
    next(error);
  }
}

async function createFolder(req, res, next) {
  try {
    const { name, parentId } = req.body;

    const existingFolder = await prisma.folder.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
        userId: req.user.id,
        parentId: parentId || null,
      },
    });

    if (existingFolder) {
      return res.status(404).render("newFolder", {
        parentId: parentId || null,
        error: "A folder with this name already exists here.",
      });
    }

    if (parentId) {
      const parentFolder = await prisma.folder.findFirst({
        where: {
          id: parentId,
          userId: req.user.id,
        },
      });

      if (!parentFolder) {
        return res.status(404).render("error", {
          title: "Folder Not Found",
          message: "The parent folder doen't exist.",
        });
      }
    }

    await prisma.folder.create({
      data: {
        name,
        userId: req.user.id,
        parentId: parentId || null,
      },
    });
    res.redirect(parentId ? `/folders/${parentId}` : "/folders");
  } catch (error) {
    next(error);
  }
}

async function deleteFolder(req, res, next) {
  try {
    const { id } = req.params;

    const folder = await prisma.folder.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      select: {
        parentId: true,
      },
    });

    if (!folder) {
      return res.status(404).render("error", {
        title: "Folder Not Found",
        message: "The folder you're trying to rename doen't exist.",
      });
    }

    await prisma.folder.deleteMany({
      where: {
        id,
        userId: req.user.id,
      },
    });
    res.redirect(folder.parentId ? `/folders/${folder.parentId}` : "/folders");
  } catch (error) {
    next(error);
  }
}

async function renameFolder(req, res, next) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const folder = await prisma.folder.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      select: {
        parentId: true,
      },
    });

    if (!folder) {
      return res.status(404).render("error", {
        title: "Folder Not Found",
        message: "The folder you're trying to rename doen't exist.",
      });
    }

    const existingFolder = await prisma.folder.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
        userId: req.user.id,
        parentId: folder.parentId,
        id: {
          not: id,
        },
      },
    });

    if (existingFolder) {
      const folders = await prisma.folder.findMany({
        where: {
          userId: req.user.id,
          parentId: folder.parentId,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(400).render("folders", {
        folders,
        files: [],
        currentFolder: null,
        breadcrumbs: [],
        error: "A folder with this name already exists here.",
        shareLinks: [],
      });
    }

    await prisma.folder.updateMany({
      where: {
        id,
        userId: req.user.id,
      },
      data: {
        name,
      },
    });
    res.redirect(folder.parentId ? `/folders/${folder.parentId}` : "/folders");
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
  getFolderContents,
};
