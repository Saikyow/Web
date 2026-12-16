const statsPage = document.getElementById("statsPage");
const modal = document.getElementById("clearModal");
const openButton = document.getElementById("openClear");
const cancelButton = document.getElementById("cancelClear");
const confirmButton = document.getElementById("confirmClear");

function closeModal() {
  modal.hidden = true;
  statsPage.inert = false;
  openButton.focus();
}

openButton.addEventListener("click", () => {
  modal.hidden = false;
  statsPage.inert = true;
  cancelButton.focus();
});

cancelButton.addEventListener("click", closeModal);

modal.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
  } else if (event.key === "Tab") {
    event.preventDefault();
    const nextButton = document.activeElement === cancelButton
      ? confirmButton
      : cancelButton;
    nextButton.focus();
  }
});