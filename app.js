const templates = [
  {
    id: "golden-hour",
    name: "Golden Hour",
    image: "assets/golden-hour.svg",
    filter: "sepia(.14) saturate(1.18) contrast(1.04)",
    tint: "rgba(220, 140, 75, .10)",
    shade: ["rgba(25, 12, 8, .02)", "rgba(15, 9, 8, .72)"],
    kicker: "THE NEW COLLECTION",
    color: "#ffffff",
    font: "Manrope",
    align: "center",
    placement: "bottom",
    motion: .08
  },
  {
    id: "soft-editorial",
    name: "Soft Editorial",
    image: "assets/soft-editorial.svg",
    filter: "sepia(.13) saturate(.72) brightness(1.06) contrast(.92)",
    tint: "rgba(241, 220, 200, .12)",
    shade: ["rgba(240, 220, 200, .15)", "rgba(20, 15, 12, .48)"],
    kicker: "A LITTLE MORE YOU",
    color: "#fffaf4",
    font: "Georgia",
    align: "left",
    placement: "top",
    motion: .045
  },
  {
    id: "city-night",
    name: "City Night",
    image: "assets/city-night.svg",
    filter: "saturate(.78) hue-rotate(190deg) contrast(1.2) brightness(.78)",
    tint: "rgba(15, 25, 78, .2)",
    shade: ["rgba(9, 15, 44, .2)", "rgba(5, 8, 24, .86)"],
    kicker: "AFTER HOURS",
    color: "#ffffff",
    font: "Manrope",
    align: "left",
    placement: "bottom",
    motion: .12
  },
  {
    id: "minimal-brand",
    name: "Minimal Brand",
    image: "assets/minimal-brand.svg",
    filter: "saturate(.16) sepia(.12) contrast(1.05)",
    tint: "rgba(244, 238, 225, .18)",
    shade: ["rgba(244, 238, 225, .4)", "rgba(244, 238, 225, .04)"],
    kicker: "LESS, BUT BETTER",
    color: "#302b26",
    font: "Georgia",
    align: "center",
    placement: "top",
    motion: .035
  },
  {
    id: "summer-energy",
    name: "Summer Energy",
    image: "assets/summer-energy.svg",
    filter: "saturate(1.42) brightness(1.04) contrast(1.04)",
    tint: "rgba(255, 180, 70, .1)",
    shade: ["rgba(255, 185, 75, .14)", "rgba(38, 20, 10, .62)"],
    kicker: "MADE FOR THE MOMENT",
    color: "#ffffff",
    font: "Manrope",
    align: "center",
    placement: "top",
    motion: .1
  },
  {
    id: "street-style",
    name: "Street Style",
    image: "assets/street-style.svg",
    filter: "grayscale(.78) contrast(1.24) brightness(.88)",
    tint: "rgba(19, 27, 24, .18)",
    shade: ["rgba(19, 27, 24, .22)", "rgba(7, 10, 9, .84)"],
    kicker: "OWN YOUR POINT OF VIEW",
    color: "#ffffff",
    font: "Manrope",
    align: "left",
    placement: "bottom",
    motion: .075
  }
];

const templateGrid = document.getElementById("templateGrid");
const canvas = document.getElementById("canvas");
const canvasImage = document.getElementById("canvasImage");
const canvasText = document.getElementById("canvasText");
const canvasKicker = document.getElementById("canvasKicker");
const canvasContent = document.querySelector(".canvas-content");
const textInput = document.getElementById("textInput");
const trackThumb = document.querySelector(".track-thumb");
const mediaGrid = document.getElementById("mediaGrid");
const fileInput = document.getElementById("fileInput");
const exportMenu = document.getElementById("exportMenu");
const exportMenuButton = document.getElementById("exportMenuButton");

let currentTemplate = templates[0];
let uploadedImageSelected = false;
let brightness = 100;
let saturation = 100;
let zoom = 100;
let selectedFormat = "story";

function renderTemplates(items = templates) {
  templateGrid.innerHTML = "";
  items.forEach(template => {
    const button = document.createElement("button");
    button.className = `template-card${template.id === currentTemplate.id ? " active" : ""}`;
    button.innerHTML = `<img src="${template.image}" alt="" /><span>${template.name}</span>`;
    button.setAttribute("aria-label", `${template.name} template`);
    button.addEventListener("click", () => {
      document.querySelectorAll(".template-card").forEach(card => card.classList.remove("active"));
      button.classList.add("active");
      applyTemplate(template);
      document.getElementById("projectTitle").textContent = template.name;
    });
    templateGrid.appendChild(button);
  });
}

function updateImageAdjustments() {
  canvasImage.style.filter = `${currentTemplate.filter} brightness(${brightness}%) saturate(${saturation}%)`;
  canvasImage.style.transform = `scale(${zoom / 100})`;
  document.getElementById("brightnessValue").textContent = `${brightness}%`;
  document.getElementById("saturationValue").textContent = `${saturation}%`;
  document.getElementById("zoomValue").textContent = `${zoom}%`;
}

function setCanvasImage(src, isUpload = false) {
  uploadedImageSelected = isUpload;
  canvasImage.src = src;
  trackThumb.style.backgroundImage = `url("${src}")`;
}

function applyTemplate(template) {
  currentTemplate = template;
  canvas.dataset.template = template.id;
  canvasKicker.textContent = template.kicker;
  canvasContent.style.textAlign = template.align;
  canvasContent.style.top = template.placement === "top" ? "14%" : "auto";
  canvasContent.style.bottom = template.placement === "top" ? "auto" : "9%";
  canvasText.style.color = template.color;
  canvasText.style.fontFamily = template.font === "Georgia" ? "Georgia, serif" : `"${template.font}", sans-serif`;
  canvasText.style.fontWeight = template.id === "soft-editorial" || template.id === "minimal-brand" ? "600" : "800";
  document.getElementById("textColor").value = template.color;
  document.getElementById("fontSelect").value = template.font;
  updateImageAdjustments();
  if (!uploadedImageSelected) setCanvasImage(template.image);
}

function updateText() {
  canvasText.innerHTML = textInput.value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
  document.querySelector(".text-track").textContent = textInput.value || "Text";
}

renderTemplates();
applyTemplate(currentTemplate);
updateText();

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

document.getElementById("uploadButton").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  [...fileInput.files].filter(file => file.type.startsWith("image/")).forEach(file => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const image = document.createElement("img");
      image.src = reader.result;
      image.alt = file.name;
      image.title = file.name;
      image.addEventListener("click", () => setCanvasImage(reader.result, true));
      mediaGrid.prepend(image);
      setCanvasImage(reader.result, true);
    });
    reader.addEventListener("error", () => showToast(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
});

textInput.addEventListener("input", updateText);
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

document.getElementById("brightnessInput").addEventListener("input", event => {
  brightness = Number(event.target.value);
  updateImageAdjustments();
});
document.getElementById("saturationInput").addEventListener("input", event => {
  saturation = Number(event.target.value);
  updateImageAdjustments();
});
document.getElementById("zoomInput").addEventListener("input", event => {
  zoom = Number(event.target.value);
  updateImageAdjustments();
});

document.querySelectorAll(".format").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".format").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    selectedFormat = button.dataset.format;
    canvas.classList.remove("square", "wide");
    if (selectedFormat !== "story") canvas.classList.add(selectedFormat);
  });
});

function getOutputDimensions(width) {
  if (selectedFormat === "square") return { width, height: width };
  if (selectedFormat === "wide") return { width: width * 16 / 9, height: width };
  return { width, height: width * 16 / 9 };
}

function wrapText(context, text, maxWidth) {
  const lines = [];
  text.split("\n").forEach(paragraph => {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      return;
    }
    let line = "";
    words.forEach(word => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    lines.push(line);
  });
  return lines;
}

function drawFrame(target, progress = 0) {
  const context = target.getContext("2d");
  const { width, height } = target;
  if (!canvasImage.complete || !canvasImage.naturalWidth) return false;

  context.clearRect(0, 0, width, height);
  context.save();
  context.filter = `${currentTemplate.filter} brightness(${brightness}%) saturate(${saturation}%)`;
  const coverScale = Math.max(width / canvasImage.naturalWidth, height / canvasImage.naturalHeight);
  const motionScale = 1 + currentTemplate.motion * progress;
  const imageWidth = canvasImage.naturalWidth * coverScale * (zoom / 100) * motionScale;
  const imageHeight = canvasImage.naturalHeight * coverScale * (zoom / 100) * motionScale;
  const panX = (progress - .5) * width * currentTemplate.motion * .5;
  const panY = (progress - .5) * height * currentTemplate.motion * .35;
  context.drawImage(canvasImage, (width - imageWidth) / 2 - panX, (height - imageHeight) / 2 - panY, imageWidth, imageHeight);
  context.restore();

  context.fillStyle = currentTemplate.tint;
  context.fillRect(0, 0, width, height);
  const shade = context.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, currentTemplate.shade[0]);
  shade.addColorStop(.48, "rgba(0, 0, 0, .04)");
  shade.addColorStop(1, currentTemplate.shade[1]);
  context.fillStyle = shade;
  context.fillRect(0, 0, width, height);

  const previewWidth = canvas.getBoundingClientRect().width || 310;
  const scale = width / previewWidth;
  const margin = width * .08;
  const contentWidth = width - margin * 2;
  const align = currentTemplate.align;
  const textX = align === "left" ? margin : align === "right" ? width - margin : width / 2;
  const fontSize = Number(document.getElementById("textSize").value) * scale;
  const fontFamily = document.getElementById("fontSelect").value === "Georgia" ? "Georgia, serif" : `"${document.getElementById("fontSelect").value}", sans-serif`;
  context.textAlign = align;
  context.textBaseline = "top";
  context.fillStyle = document.getElementById("textColor").value;
  context.font = `${canvasText.style.fontWeight || "800"} ${fontSize}px ${fontFamily}`;
  const lines = wrapText(context, textInput.value, contentWidth);
  const lineHeight = fontSize * .92;
  const kickerSize = Math.max(12 * scale, 8);
  const kickerHeight = kickerSize * 1.8;
  const gap = fontSize * .2;
  const totalHeight = kickerHeight + gap + lineHeight * lines.length;
  let startY;
  if (currentTemplate.placement === "top") startY = height * .14;
  else if (currentTemplate.placement === "center") startY = (height - totalHeight) / 2;
  else startY = height * .84 - totalHeight;

  context.font = `600 ${kickerSize}px "DM Sans", "Segoe UI", sans-serif`;
  context.textAlign = align;
  context.fillStyle = currentTemplate.id === "city-night" ? "#f05a3c" : document.getElementById("textColor").value;
  context.fillText(canvasKicker.textContent, textX, startY);
  context.font = `${canvasText.style.fontWeight || "800"} ${fontSize}px ${fontFamily}`;
  context.fillStyle = document.getElementById("textColor").value;
  lines.forEach((line, index) => context.fillText(line, textX, startY + kickerHeight + gap + index * lineHeight, contentWidth));
  return true;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function downloadBlob(blob, extension) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `easyreel-${currentTemplate.id}.${extension}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.getElementById("exportButton").addEventListener("click", () => {
  const dimensions = getOutputDimensions(1080);
  const output = document.createElement("canvas");
  output.width = dimensions.width;
  output.height = dimensions.height;
  if (!drawFrame(output)) {
    showToast("Wait for the image to finish loading before exporting");
    return;
  }
  output.toBlob(blob => {
    if (!blob) {
      showToast("Could not create the PNG image");
      return;
    }
    downloadBlob(blob, "png");
    showToast("PNG image downloaded");
  }, "image/png");
});

exportMenuButton.addEventListener("click", () => {
  const isOpen = !exportMenu.hidden;
  exportMenu.hidden = isOpen;
  exportMenuButton.setAttribute("aria-expanded", String(!isOpen));
});
document.addEventListener("click", event => {
  if (!event.target.closest(".export-wrap")) {
    exportMenu.hidden = true;
    exportMenuButton.setAttribute("aria-expanded", "false");
  }
});

document.getElementById("exportVideoButton").addEventListener("click", () => {
  exportMenu.hidden = true;
  exportMenuButton.setAttribute("aria-expanded", "false");
  if (!window.MediaRecorder || typeof HTMLCanvasElement.prototype.captureStream !== "function") {
    showToast("Video export is not supported in this browser. Export a PNG instead.");
    return;
  }

  const dimensions = getOutputDimensions(720);
  const output = document.createElement("canvas");
  output.width = Math.round(dimensions.width);
  output.height = Math.round(dimensions.height);
  if (!drawFrame(output)) {
    showToast("Wait for the image to finish loading before exporting");
    return;
  }

  const stream = output.captureStream(30);
  const mimeType = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
    .find(type => MediaRecorder.isTypeSupported(type));
  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  const chunks = [];
  recorder.addEventListener("dataavailable", event => {
    if (event.data.size > 0) chunks.push(event.data);
  });
  recorder.addEventListener("error", () => {
    stream.getTracks().forEach(track => track.stop());
    showToast("Video export failed. Try exporting a PNG instead.");
  });
  recorder.addEventListener("stop", () => {
    stream.getTracks().forEach(track => track.stop());
    if (!chunks.length) {
      showToast("No video was produced. Try exporting a PNG instead.");
      return;
    }
    const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
    downloadBlob(blob, "webm");
    showToast("Five-second reel downloaded");
  }, { once: true });

  showToast("Rendering your five-second reel...");
  recorder.start();
  const startTime = performance.now();
  function renderVideoFrame(now) {
    const progress = Math.min((now - startTime) / 5000, 1);
    drawFrame(output, progress);
    if (progress < 1 && recorder.state === "recording") {
      requestAnimationFrame(renderVideoFrame);
    } else if (recorder.state === "recording") {
      recorder.stop();
    }
  }
  requestAnimationFrame(renderVideoFrame);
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
  if (!playing) {
    clearInterval(playTimer);
    return;
  }
  playTimer = setInterval(() => {
    elapsed = (elapsed + 100) % 5000;
    const seconds = (elapsed / 1000).toFixed(1).padStart(4, "0");
    timecode.textContent = `00:${seconds} / 00:05`;
    const progress = elapsed / 5000;
    canvasImage.style.transform = `scale(${zoom / 100 * (1 + currentTemplate.motion * progress)})`;
    playhead.style.left = `${64 + progress * Math.max(200, window.innerWidth - 470)}px`;
  }, 100);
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
