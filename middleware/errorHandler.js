const multer = require("multer");

function errorHandler(err, req, res, next) {
  console.error(err.stack);

  if (err instanceof multer.MulterError) {
    let message = "There was a problem uploading your file.";

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File size must be 10 MB or smaller.";
    }

    return res.status(400).render("upload", {
      error: message,
    });
  }

  if (err.message === "Unsupported file type.") {
    return res.status(400).render("upload", {
      error: err.message,
    });
  }

  const statusCode = err.statusCode || 500;

  res.status(statusCode).render("error", {
    title: "Something went wrong",
    message:
      statusCode === 500
        ? "An unexpected error occurred. Please try again later."
        : err.message,
  });
}

module.exports = errorHandler;
