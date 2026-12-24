const { title } = require("node:process");
const prisma = require("../db");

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

module.exports = {
  createShareLink,
};
