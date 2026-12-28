document.addEventListener("DOMContentLoaded", () => {
  const sortSelect = document.querySelector(".file-sort");

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      sortSelect.form.submit();
    });
  }
});

const typeSelect = document.querySelector(".file-type");

if (typeSelect) {
  typeSelect.addEventListener("change", () => {
    typeSelect.form.submit();
  });
}
