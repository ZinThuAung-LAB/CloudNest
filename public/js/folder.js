document.addEventListener("DOMContentLoaded", () => {
  const renameButtons = document.querySelectorAll(".rename-toggle");
  const cancelButtons = document.querySelectorAll(".cancel-rename");
  const fileRenameButtons = document.querySelectorAll(".file-rename-toggle");
  const fileCancelButtons = document.querySelectorAll(".file-cancel-rename");
  const copyButtons = document.querySelectorAll(".copy-share-link");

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

  fileRenameButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const fileId = button.dataset.fileId;
      const form = document.getElementById(`rename-file-${fileId}`);

      form.hidden = !form.hidden;
    });
  });

  fileCancelButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const fileId = button.dataset.fileId;
      const form = document.getElementById(`rename-file-${fileId}`);

      form.hidden = true;
    });
  });

  const confirmationForms = document.querySelectorAll("[data-confirm]");

  confirmationForms.forEach((form) => {
    form.addEventListener("submit", (event) => {
      const message = form.dataset.confirm;

      if (!confirm(message)) {
        event.preventDefault();
      }
    });
  });

  copyButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const shareUrl = button.dataset.shareUrl;

      try {
        await navigator.clipboard.writeText(shareUrl);

        const originalText = button.textContent;
        button.textContent = "Copied!";

        setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      } catch (error) {
        console.error("Failed to copy share link:", error);
        alert("Unable to copy the link. Please copy it manually.");
      }
    });
  });
});
