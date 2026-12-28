document.addEventListener("DOMContentLoaded", () => {
  const sortSelect = document.querySelector(".file-sort");

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      sortSelect.form.submit();
    });
  }
});
