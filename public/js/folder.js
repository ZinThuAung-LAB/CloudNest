document.addEventListener("DOMContentLoaded", () => {
  const renameButtons = document.querySelectorAll(".rename-toggle");
  const cancelButtons = document.querySelectorAll(".cancel-rename");

  renameButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const folderId = button.dataset.folderId;
      const form = document.getElementById(`rename-${folderId}`);

      form.hidden = !form.hidden;
    });
  });

  cancelButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const folderId = button.dataset.folderId;
      const form = document.getElementById(`rename-${folderId}`);

      form.hidden = true;
    });
  });
});
