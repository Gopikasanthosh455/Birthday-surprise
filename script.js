const builtInPhotos = [
  "photos/photo-1.jpeg",
  "photos/photo-2.jpeg",
  "photos/photo-3.jpeg",
  "photos/photo-4.jpeg",
  "photos/photo-5.jpeg",
];

const storageKey = "birthday-surprise-photos";
const params = new URLSearchParams(window.location.search);
const isEditor = params.get("edit") === "1";
const slots = Array.from(document.querySelectorAll("[data-photo-slot]"));
const editorPanel = document.querySelector("#editorPanel");
const photoInput = document.querySelector("#photoInput");
const videoInput = document.querySelector("#videoInput");
const clearPhotos = document.querySelector("#clearPhotos");
const birthdayVideo = document.querySelector("#birthdayVideo");
let uploadedVideoUrl;

function readSavedPhotos() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function setPhotoSources() {
  const savedPhotos = readSavedPhotos();

  slots.forEach((slot) => {
    const index = Number(slot.dataset.photoSlot);
    slot.src = savedPhotos[index] || builtInPhotos[index] || "";
    slot.addEventListener(
      "error",
      () => {
        slot.removeAttribute("src");
      },
      { once: true },
    );
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function saveUploadedPhotos(files) {
  const selectedFiles = Array.from(files).slice(0, slots.length);
  const photos = await Promise.all(selectedFiles.map(fileToDataUrl));
  localStorage.setItem(storageKey, JSON.stringify(photos));
  setPhotoSources();
}

function replaceMediaSource(mediaElement, sourceUrl) {
  if (!mediaElement || !sourceUrl) {
    return;
  }

  const source = mediaElement.querySelector("source");
  source.src = sourceUrl;
  mediaElement.load();
}

setPhotoSources();

if (isEditor) {
  editorPanel.classList.add("is-visible");
}

photoInput?.addEventListener("change", (event) => {
  saveUploadedPhotos(event.target.files);
});

videoInput?.addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (!file) {
    return;
  }

  if (uploadedVideoUrl) {
    URL.revokeObjectURL(uploadedVideoUrl);
  }
  uploadedVideoUrl = URL.createObjectURL(file);
  replaceMediaSource(birthdayVideo, uploadedVideoUrl);
});

clearPhotos?.addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  setPhotoSources();
  replaceMediaSource(birthdayVideo, "videos/birthday-video.mp4");
});
