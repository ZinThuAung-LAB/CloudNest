const uploadForm = document.querySelector("#upload-form");
const uploadButton = document.querySelector("#upload-button");

uploadForm.addEventListener("submit", () => {
  uploadButton.disabled = true;
  uploadButton.textContent = "Uploading ...";
});
