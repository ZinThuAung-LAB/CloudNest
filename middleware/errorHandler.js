function errorHandler(err, req, res, next) {
  console.error(err.stack);

  if (res.headerSent) {
    return next(err);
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
