const templates = [
  { name: "Golden Hour", image: "assets/golden-hour.svg" },
  { name: "Soft Editorial", image: "assets/soft-editorial.svg" },
  { name: "City Night", image: "assets/city-night.svg" },
  { name: "Minimal Brand", image: "assets/minimal-brand.svg" },
  { name: "Summer Energy", image: "assets/summer-energy.svg" },
  { name: "Street Style", image: "assets/street-style.svg" }
];

const templateGrid = document.getElementById("templateGrid");
const canvas = document.getElementById("canvas");
const canvasImage = document.getElementById("canvasImage");
const canvasText = document.getElementById("canvasText");
const textInput = document.getElementById("textInput");
const trackThumb = document.querySelector(".track-thumb");

function renderTemplates(items = templates) {
  templateGrid.innerHTML = "";
  items.forEach((template, index) => {
    const button = document.createElement("button");
    button.className = `template-card${index === 0 ? " active" : ""}`;
    button.innerHTML = `<img src="${template.image}" alt="${template.name}" /><span>${template.name}</span>`;
    button.addEventListener("click", () => {
      document.querySelectorAll(".template-card").forEach(card => card.classList.remove("active"));
      button.classList.add("active");
      setCanvasImage(template.image);
      document.getElementById("projectTitle").textContent = template.name;
    });
    templateGrid.appendChild(button);
  });
}

function setCanvasImage(src) {
  canvasImage.src = src;
  trackThumb.style.backgroundImage = `url("${src}")`;
}

renderTemplates();

document.getElementById("templateSearch").addEventListener("input", event => {
  const query = event.target.value.toLowerCase();
  renderTemplates(templates.filter(template => template.name.toLowerCase().includes(query)));
});

const panelTitles = { templates: "Templates", media: "Media", text: "Text" };
document.querySelectorAll(".rail-button[data-panel]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".rail-button").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".panel-view").forEach(view => view.classList.remove("active"));
    document.getElementById(`${button.dataset.panel}View`).classList.add("active");
    document.getElementById("panelTitle").textContent = panelTitles[button.dataset.panel];
    document.querySelector(".tool-panel").classList.add("mobile-open");
  });
});

document.getElementById("closePanel").addEventListener("click", () => {
  const panel = document.querySelector(".tool-panel");
  if (window.innerWidth <= 720) panel.classList.remove("mobile-open");
  else panel.classList.toggle("collapsed");
});

const fileInput = document.getElementById("fileInput");
const mediaGrid = document.getElementById("mediaGrid");
document.getElementById("uploadButton").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  [...fileInput.files].forEach(file => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = document.createElement("img");
      image.src = reader.result;
      image.alt = file.name;
      image.addEventListener("click", () => setCanvasImage(reader.result));
      mediaGrid.prepend(image);
      setCanvasImage(reader.result);
    };
    reader.readAsDataURL(file);
  });
});

textInput.addEventListener("input", () => {
  canvasText.innerHTML = textInput.value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
});

document.getElementById("textSize").addEventListener("input", event => {
  canvasText.style.fontSize = `${event.target.value}px`;
  document.getElementById("textSizeValue").textContent = `${event.target.value} px`;
});
document.getElementById("textColor").addEventListener("input", event => {
  canvasText.style.color = event.target.value;
});
document.getElementById("fontSelect").addEventListener("change", event => {
  canvasText.style.fontFamily = event.target.value === "Georgia" ? "Georgia, serif" : `"${event.target.value}", sans-serif`;
});
document.getElementById("addTextButton").addEventListener("click", () => textInput.focus());

document.querySelectorAll(".format").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".format").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    canvas.classList.remove("square", "wide");
    if (button.dataset.format !== "story") canvas.classList.add(button.dataset.format);
  });
});

let playing = false;
let playTimer = null;
let elapsed = 0;
const playButton = document.getElementById("playButton");
const playhead = document.getElementById("playhead");
const timecode = document.getElementById("timecode");
playButton.addEventListener("click", () => {
  playing = !playing;
  playButton.classList.toggle("playing", playing);
  if (playing) {
    playTimer = setInterval(() => {
      elapsed += 100;
      if (elapsed >= 5000) elapsed = 0;
      const seconds = (elapsed / 1000).toFixed(1).padStart(4, "0");
      timecode.textContent = `00:${seconds} / 00:05`;
      playhead.style.left = `${64 + (elapsed / 5000) * Math.max(200, window.innerWidth - 470)}px`;
    }, 100);
  } else {
    clearInterval(playTimer);
  }
});

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

document.getElementById("exportButton").addEventListener("click", () => {
  showToast("Reel export prepared");
});
document.getElementById("undoButton").addEventListener("click", () => showToast("Nothing to undo"));
document.getElementById("redoButton").addEventListener("click", () => showToast("Nothing to redo"));

const guideDialog = document.getElementById("guideDialog");
const dialogBackdrop = document.getElementById("dialogBackdrop");
function closeGuide() {
  guideDialog.close();
  dialogBackdrop.classList.remove("visible");
}
document.getElementById("helpButton").addEventListener("click", () => {
  guideDialog.showModal();
  dialogBackdrop.classList.add("visible");
});
document.getElementById("closeGuide").addEventListener("click", closeGuide);
dialogBackdrop.addEventListener("click", closeGuide);
guideDialog.addEventListener("close", () => dialogBackdrop.classList.remove("visible"));
