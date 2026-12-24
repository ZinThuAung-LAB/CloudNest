const prisma = require("../db");

async function getDashboard(req, res, next) {
  try {
    const storage = await prisma.file.aggregate({
      where: {
        userId: req.user.id,
      },
      _sum: {
        size: true,
      },
    });

    const storageUsed = storage._sum.size || 0;
    res.render("dashboard", {
      storageUsed,
    });
  } catch (error) {
    next(error);  
  }
}

module.exports = {
  getDashboard,
};
