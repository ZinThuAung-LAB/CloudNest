document.addEventListener("DOMContentLoaded", () => {
  const progressBar = document.querySelector(".storage-progress-fill");

  if (progressBar) {
    progressBar.style.width = `${progressBar.dataset.progress}%`;
  }
});
