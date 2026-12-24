const prisma = require("../db");
const path = require("node:path");
const fs = require("node:fs");

async function createShareLink(req, res, next) {
  try {
    const { id } = req.params;
    const expirationDays = Number(req.body.expirationDays);

    const allowedExpirations = [1, 7, 30];

    if (!allowedExpirations.includes(expirationDays)) {
      return res.status(400).render("error", {
        title: "Invalid Expiration",
        message: "Please select a valid link expiration period.",
      });
    }

    const folder = await prisma.folder.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!folder) {
      return res.status(404).render("error", {
        title: "Folder Not Found",
        message: "The folder you're trying to share doesn't exist.",
      });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expirationDays);

    const shareLink = await prisma.sharedLink.create({
      data: {
        folderId: folder.id,
        expiresAt,
      },
    });

    res.redirect(
      `/folders/${folder.id}?shareToken=${encodeURIComponent(shareLink.token)}`,
    );
  } catch (error) {
    next(error);
  }
}

async function getSharedFolderTree(folderId) {
  const folder = await prisma.folder.findUnique({
    where: {
      id: folderId,
    },
    select: {
      id: true,
      name: true,
      files: {
        orderBy: { createdAt: "desc" },
      },
      children: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!folder) {
    return null;
  }

  const children = await Promise.all(
    folder.children.map((child) => getSharedFolderTree(child.id)),
  );

  return {
    ...folder,
    children,
  };
}

function findFolderInTree(folder, folderId) {
  if (folder.id === folderId) {
    return folder;
  }

  for (const child of folder.children) {
    const found = findFolderInTree(child, folderId);

    if (found) {
      return found;
    }
  }

  return null;
}

function getAllFolderIds(folder) {
  const folderIds = [folder.id];

  for (const child of folder.children) {
    folderIds.push(...getAllFolderIds(child));
  }

  return folderIds;
}

async function getSharedFolder(req, res, next) {
  try {
    const { token } = req.params;

    const sharedLink = await prisma.sharedLink.findUnique({
      where: {
        token,
      },
      include: {
        folder: {
          include: {
            files: {
              orderBy: {
                createdAt: "desc",
              },
            },
            children: {
              orderBy: {
                createdAt: "desc",
              },
            },
          },
        },
      },
    });

    if (!sharedLink || sharedLink.expiresAt <= new Date()) {
      return res.status(404).render("error", {
        title: "Share Link Unavailable",
        message: "This shared link is invalid or has expired",
      });
    }

    const rootFolder = await getSharedFolderTree(sharedLink.folderId);

    if (!rootFolder) {
      return res.status(404).render("error", {
        title: "Folder Not Found",
        message: "The shared folder no longer exists.",
      });
    }

    const requestedFolderId = req.params.folderId || sharedLink.folderId;

    const folder = findFolderInTree(rootFolder, requestedFolderId);

    if (!folder) {
      return res.status(404).render("error", {
        title: "Folder Not Found",
        message: "The shared folder not part of the shared folder   .",
      });
    }

    res.render("sharedFolder", {
      folder,
      token,
    });
  } catch (error) {
    next(error);
  }
}

async function downloadSharedFile(req, res, next) {
  try {
    const { token, fileId } = req.params;

    const sharedLink = await prisma.sharedLink.findUnique({
      where: {
        token,
      },
      select: {
        folderId: true,
        expiresAt: true,
      },
    });

    if (!sharedLink || sharedLink.expiresAt <= new Date()) {
      return res.status(404).render("error", {
        title: "Share Link Unavailable",
        message: "This shared link is invalid or has expired.",
      });
    }

    const rootFolder = await getSharedFolderTree(sharedLink.folderId);

    if (!rootFolder) {
      return res.status(404).render("error", {
        title: "Folder Not Found",
        message: "The shared folder no longer exists.",
      });
    }

    const folderIds = getAllFolderIds(rootFolder);

    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        folderId: {
          in: folderIds,
        },
      },
    });

    if (!file) {
      return res.status(404).render("error", {
        title: "File Not Found",
        message: "This file is not available through this share link.",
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

async function revokeShareLink(req, res, next) {
  try {
    const { id } = req.params;

    const shareLink = await prisma.sharedLink.findFirst({
      where: {
        id,
        folder: {
          is: {
            userId: req.user.id,
          },
        },
      },
    });

    if (!shareLink) {
      return res.status(404).render("error", {
        title: "Share Link Not Found",
        message:
          "The share link doesn't exist or you don't have permission to revoke it.",
      });
    }

    await prisma.sharedLink.delete({
      where: {
        id: shareLink.id,
      },
    });

    res.redirect(`/folders/${shareLink.folderId}`);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createShareLink,
  getSharedFolder,
  downloadSharedFile,
  revokeShareLink,
};
