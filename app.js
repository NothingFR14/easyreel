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
const mediaGrid = document.getElementById("mediaGrid");
const fileInput = document.getElementById("fileInput");
const audioInput = document.getElementById("audioInput");
const audioPreview = document.getElementById("audioPreview");
const exportMenu = document.getElementById("exportMenu");
const exportMenuButton = document.getElementById("exportMenuButton");

let currentTemplate = templates[0];
let brightness = 100;
let saturation = 100;
let zoom = 100;
let selectedFormat = "story";
let activeSceneIndex = 0;
let durationSeconds = 15;
let soundtrackUrl = null;
let audioContext = null;
let audioDestination = null;
let audioSource = null;
let soundtrackVolume = 70;
let selectedSoundEffect = "none";
let soundEffectVolume = 60;
const scenes = [{
  src: templates[0].image,
  image: new Image(),
  name: templates[0].name,
  isUpload: false
}];
scenes[0].image.src = scenes[0].src;

function createScene(src, name, isUpload) {
  const image = new Image();
  image.src = src;
  return { src, image, name, isUpload };
}

function renderTimelineScenes() {
  const mediaTrack = document.getElementById("mediaTrack");
  mediaTrack.innerHTML = "";
  scenes.forEach((scene, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `scene-clip${index === activeSceneIndex ? " active" : ""}`;
    button.setAttribute("aria-label", `Select scene ${index + 1}: ${scene.name}`);
    button.title = scene.name;
    const image = document.createElement("img");
    image.src = scene.src;
    image.alt = "";
    const label = document.createElement("span");
    label.textContent = `Scene ${String(index + 1).padStart(2, "0")}`;
    button.append(image, label);
    button.addEventListener("click", () => selectScene(index));
    mediaTrack.appendChild(button);
  });
}

function renderMediaGrid() {
  mediaGrid.innerHTML = "";
  scenes.forEach((scene, index) => {
    if (!scene.isUpload) return;
    const image = document.createElement("img");
    image.src = scene.src;
    image.alt = scene.name;
    image.title = `Scene ${index + 1}: ${scene.name}`;
    image.addEventListener("click", () => selectScene(index));
    mediaGrid.appendChild(image);
  });
}

function selectScene(index) {
  if (index < 0 || index >= scenes.length) return;
  activeSceneIndex = index;
  canvasImage.src = scenes[index].src;
  document.querySelectorAll(".scene-clip").forEach((button, sceneIndex) => {
    button.classList.toggle("active", sceneIndex === index);
  });
}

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
  if (isUpload) {
    if (scenes.length === 1 && !scenes[0].isUpload) {
      scenes[0] = createScene(src, "Photo", true);
      activeSceneIndex = 0;
    } else {
      scenes.push(createScene(src, "Photo", true));
      activeSceneIndex = scenes.length - 1;
    }
    renderTimelineScenes();
    renderMediaGrid();
    selectScene(activeSceneIndex);
  }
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
  fitCanvasText();
  if (!scenes.some(scene => scene.isUpload)) {
    scenes[0] = createScene(template.image, template.name, false);
    renderTimelineScenes();
  }
  selectScene(activeSceneIndex);
}

function updateText() {
  canvasText.innerHTML = textInput.value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
  document.querySelector(".text-track").textContent = textInput.value || "Text";
  fitCanvasText();
}

function fitCanvasText() {
  const sizeInput = document.getElementById("textSize");
  let size = Number(sizeInput.value);
  canvasText.style.overflowWrap = "normal";
  canvasText.style.fontSize = `${size}px`;
  const availableWidth = canvasContent.clientWidth;
  const textWidth = canvasText.scrollWidth;
  if (availableWidth && textWidth > availableWidth) {
    size = Math.max(Number(sizeInput.min), Math.floor(size * availableWidth / textWidth * .96));
    sizeInput.value = String(size);
    canvasText.style.fontSize = `${size}px`;
    if (canvasText.scrollWidth > availableWidth) canvasText.style.overflowWrap = "anywhere";
  }
  document.getElementById("textSizeValue").textContent = `${size} px`;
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
  const files = [...fileInput.files].filter(file => file.type.startsWith("image/"));
  fileInput.value = "";
  const reads = files.map(file => new Promise(resolve => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve({ file, src: reader.result }));
    reader.addEventListener("error", () => {
      showToast(`Could not read ${file.name}`);
      resolve(null);
    });
    reader.readAsDataURL(file);
  }));
  Promise.all(reads).then(results => {
    results.filter(Boolean).forEach(({ file, src }) => {
      setCanvasImage(src, true);
      scenes[activeSceneIndex].name = file.name;
      renderTimelineScenes();
      renderMediaGrid();
      selectScene(activeSceneIndex);
    });
  });
});

function ensureAudioGraph() {
  if (audioDestination) return;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) throw new Error("This browser does not support soundtrack export.");
  audioContext = new AudioContextConstructor();
  audioDestination = audioContext.createMediaStreamDestination();
  audioSource = audioContext.createMediaElementSource(audioPreview);
  audioSource.connect(audioContext.destination);
  audioSource.connect(audioDestination);
}

function updateAudioPreviewLabel() {
  const button = document.getElementById("previewAudioButton");
  if (soundtrackUrl && !audioPreview.paused) {
    button.textContent = "Ⅱ Pause soundtrack";
  } else if (!soundtrackUrl && selectedSoundEffect !== "none") {
    button.textContent = "▶ Preview sound effect";
  } else {
    button.textContent = "▶ Preview sound";
  }
}

function scheduleSceneSoundEffect(type = selectedSoundEffect, startTime = audioContext.currentTime, playToSpeakers = false) {
  if (!audioDestination || type === "none" || soundEffectVolume === 0) return;
  const volume = soundEffectVolume / 100;
  if (type === "whoosh") {
    const length = Math.floor(audioContext.sampleRate * .65);
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < length; index++) samples[index] = Math.random() * 2 - 1;
    const noise = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    noise.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(240, startTime);
    filter.frequency.exponentialRampToValueAtTime(1900, startTime + .55);
    gain.gain.setValueAtTime(.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume * .6, startTime + .12);
    gain.gain.exponentialRampToValueAtTime(.0001, startTime + .65);
    noise.connect(filter);
    gain.connect(audioDestination);
    if (playToSpeakers) gain.connect(audioContext.destination);
    filter.connect(gain);
    noise.start(startTime);
    noise.stop(startTime + .66);
    return;
  }

  const tones = type === "chime" ? [[660, .7], [880, .62]] : [[1500, .06], [620, .12]];
  tones.forEach(([frequency, duration], index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const when = startTime + (type === "chime" ? index * .1 : index * .025);
    oscillator.type = type === "click" ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, when);
    gain.gain.setValueAtTime(.0001, when);
    gain.gain.linearRampToValueAtTime(volume * (type === "click" ? .5 : .35), when + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, when + duration);
    oscillator.connect(gain);
    gain.connect(audioDestination);
    if (playToSpeakers) gain.connect(audioContext.destination);
    oscillator.start(when);
    oscillator.stop(when + duration + .01);
  });
}

document.getElementById("uploadAudioButton").addEventListener("click", () => audioInput.click());
audioInput.addEventListener("change", () => {
  const file = audioInput.files[0];
  audioInput.value = "";
  if (!file) return;
  if (!file.type.startsWith("audio/")) {
    showToast("Choose an audio file for the soundtrack.");
    return;
  }
  if (soundtrackUrl) URL.revokeObjectURL(soundtrackUrl);
  audioPreview.pause();
  soundtrackUrl = URL.createObjectURL(file);
  audioPreview.src = soundtrackUrl;
  audioPreview.volume = soundtrackVolume / 100;
  document.getElementById("audioFileName").textContent = file.name;
  document.getElementById("audioSelection").hidden = false;
  document.getElementById("volumeControl").hidden = false;
  updateAudioPreviewLabel();
});
audioPreview.addEventListener("error", () => {
  if (soundtrackUrl) {
    const reason = audioPreview.error?.message || "The format may not be supported.";
    showToast(`Could not load this audio file. ${reason}`);
    document.getElementById("previewAudioButton").textContent = "▶ Preview sound";
  }
});
audioPreview.addEventListener("play", updateAudioPreviewLabel);
audioPreview.addEventListener("pause", updateAudioPreviewLabel);
document.getElementById("previewAudioButton").addEventListener("click", async () => {
  if (!soundtrackUrl && selectedSoundEffect === "none") {
    showToast("Upload a soundtrack or choose a scene sound effect first.");
    return;
  }

  try {
    ensureAudioGraph();
    await audioContext.resume();
    if (soundtrackUrl && audioPreview.paused) {
      audioPreview.volume = soundtrackVolume / 100;
      await audioPreview.play();
    } else if (soundtrackUrl && !audioPreview.paused) {
      audioPreview.pause();
    }
    if (selectedSoundEffect !== "none") {
      scheduleSceneSoundEffect(selectedSoundEffect, audioContext.currentTime, true);
    }
    updateAudioPreviewLabel();
    if (!soundtrackUrl && selectedSoundEffect !== "none") showToast("Sound effect played");
  } catch (error) {
    showToast(error.message || "Could not play audio. Try another audio file.");
  }
});
document.getElementById("removeAudioButton").addEventListener("click", () => {
  audioPreview.pause();
  audioPreview.removeAttribute("src");
  audioPreview.load();
  if (soundtrackUrl) URL.revokeObjectURL(soundtrackUrl);
  soundtrackUrl = null;
  document.getElementById("audioSelection").hidden = true;
  document.getElementById("volumeControl").hidden = true;
  updateAudioPreviewLabel();
});
document.getElementById("volumeInput").addEventListener("input", event => {
  soundtrackVolume = Number(event.target.value);
  audioPreview.volume = soundtrackVolume / 100;
  document.getElementById("volumeValue").textContent = `${soundtrackVolume}%`;
});
document.getElementById("soundEffectInput").addEventListener("change", event => {
  selectedSoundEffect = event.target.value;
  document.getElementById("effectVolumeControl").hidden = selectedSoundEffect === "none";
  updateAudioPreviewLabel();
});
document.getElementById("effectVolumeInput").addEventListener("input", event => {
  soundEffectVolume = Number(event.target.value);
  document.getElementById("effectVolumeValue").textContent = `${soundEffectVolume}%`;
});

textInput.addEventListener("input", updateText);
document.getElementById("textSize").addEventListener("input", event => {
  fitCanvasText();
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
document.getElementById("durationInput").addEventListener("input", event => {
  durationSeconds = Number(event.target.value);
  elapsed %= durationSeconds * 1000;
  document.getElementById("durationValue").textContent = `${durationSeconds}s`;
  timecode.textContent = `${formatClock(elapsed / 1000)} / ${formatClock(durationSeconds)}`;
});

document.querySelectorAll(".format").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".format").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    selectedFormat = button.dataset.format;
    canvas.classList.remove("square", "wide");
    if (selectedFormat !== "story") canvas.classList.add(selectedFormat);
    setTimeout(fitCanvasText, 280);
  });
});

window.addEventListener("resize", () => requestAnimationFrame(fitCanvasText));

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

function drawFrame(target, progress = null) {
  const context = target.getContext("2d");
  const { width, height } = target;
  const sceneIndex = progress === null
    ? activeSceneIndex
    : Math.min(Math.floor(progress * scenes.length), scenes.length - 1);
  const scene = scenes[sceneIndex];
  const image = scene?.image;
  if (!image?.complete || !image.naturalWidth) return false;
  const sceneProgress = progress === null ? 0 : (progress * scenes.length) % 1;

  context.clearRect(0, 0, width, height);
  context.save();
  context.filter = `${currentTemplate.filter} brightness(${brightness}%) saturate(${saturation}%)`;
  const coverScale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const motionScale = 1 + currentTemplate.motion * sceneProgress;
  const imageWidth = image.naturalWidth * coverScale * (zoom / 100) * motionScale;
  const imageHeight = image.naturalHeight * coverScale * (zoom / 100) * motionScale;
  const panX = (sceneProgress - .5) * width * currentTemplate.motion * .5;
  const panY = (sceneProgress - .5) * height * currentTemplate.motion * .35;
  context.drawImage(image, (width - imageWidth) / 2 - panX, (height - imageHeight) / 2 - panY, imageWidth, imageHeight);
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
  const fontSize = parseFloat(getComputedStyle(canvasText).fontSize) * scale;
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

function formatClock(seconds) {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainder = wholeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function waitForSceneImages() {
  return Promise.all(scenes.map(scene => {
    if (scene.image.complete) {
      return scene.image.naturalWidth
        ? Promise.resolve()
        : Promise.reject(new Error(`Could not load ${scene.name}`));
    }
    return new Promise((resolve, reject) => {
      scene.image.addEventListener("load", resolve, { once: true });
      scene.image.addEventListener("error", () => reject(new Error(`Could not load ${scene.name}`)), { once: true });
    });
  }));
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

document.getElementById("exportButton").addEventListener("click", async () => {
  try {
    await waitForSceneImages();
  } catch (error) {
    showToast(error.message);
    return;
  }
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

document.getElementById("exportVideoButton").addEventListener("click", async () => {
  exportMenu.hidden = true;
  exportMenuButton.setAttribute("aria-expanded", "false");
  const exportDuration = durationSeconds;
  const exportEffect = selectedSoundEffect;
  if (!window.MediaRecorder || typeof HTMLCanvasElement.prototype.captureStream !== "function") {
    showToast("Video export is not supported in this browser. Export a PNG instead.");
    return;
  }

  try {
    await waitForSceneImages();
  } catch (error) {
    showToast(error.message);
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
  if (soundtrackUrl || exportEffect !== "none") {
    try {
      if (playing) {
        playing = false;
        clearInterval(playTimer);
        playButton.classList.remove("playing");
      }
      ensureAudioGraph();
      await audioContext.resume();
      if (soundtrackUrl) {
        audioPreview.pause();
        audioPreview.volume = soundtrackVolume / 100;
        audioPreview.currentTime = 0;
        await audioPreview.play();
      }
      audioDestination.stream.getAudioTracks().forEach(track => stream.addTrack(track));
      if (exportEffect !== "none") {
        const effectStart = audioContext.currentTime + .05;
        scenes.forEach((_, index) => scheduleSceneSoundEffect(
          exportEffect,
          effectStart + exportDuration * index / scenes.length
        ));
      }
    } catch (error) {
      stream.getTracks().forEach(track => track.stop());
      showToast(error.message || "Could not start soundtrack export.");
      return;
    }
  }
  const mimeType = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
    .find(type => MediaRecorder.isTypeSupported(type));
  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  const chunks = [];
  recorder.addEventListener("dataavailable", event => {
    if (event.data.size > 0) chunks.push(event.data);
  });
  recorder.addEventListener("error", () => {
    stream.getTracks().forEach(track => track.stop());
    audioPreview.pause();
    showToast("Video export failed. Try exporting a PNG instead.");
  });
  recorder.addEventListener("stop", () => {
    stream.getTracks().forEach(track => track.stop());
    if (soundtrackUrl) {
      audioPreview.pause();
      audioPreview.currentTime = 0;
    }
    if (!chunks.length) {
      showToast("No video was produced. Try exporting a PNG instead.");
      return;
    }
    const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
    const extension = blob.type.includes("webm") ? "webm" : "mp4";
    downloadBlob(blob, extension);
    showToast(`${exportDuration}-second reel downloaded`);
  }, { once: true });

  showToast(`Rendering your ${exportDuration}-second reel...`);
  recorder.start();
  const startTime = performance.now();
  function renderVideoFrame(now) {
    const progress = Math.min((now - startTime) / (exportDuration * 1000), 1);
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
    audioPreview.pause();
    return;
  }
  if (soundtrackUrl || selectedSoundEffect !== "none") {
    try {
      ensureAudioGraph();
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(() => showToast("Could not start audio playback."));
      }
      if (soundtrackUrl) {
        if (Number.isFinite(audioPreview.duration) && audioPreview.duration > 0) {
          audioPreview.currentTime = (elapsed / 1000) % audioPreview.duration;
        }
        audioPreview.volume = soundtrackVolume / 100;
        audioPreview.play().catch(() => showToast("Could not play this soundtrack."));
      }
      if (selectedSoundEffect !== "none") scheduleSceneSoundEffect(selectedSoundEffect, audioContext.currentTime, true);
    } catch (error) {
      showToast(error.message);
    }
  }
  playTimer = setInterval(() => {
    const durationMs = durationSeconds * 1000;
    elapsed = (elapsed + 100) % durationMs;
    const progress = elapsed / durationMs;
    const sceneIndex = Math.min(Math.floor(progress * scenes.length), scenes.length - 1);
    if (sceneIndex !== activeSceneIndex) {
      selectScene(sceneIndex);
      if (selectedSoundEffect !== "none" && audioContext?.state === "running") {
        scheduleSceneSoundEffect(selectedSoundEffect, audioContext.currentTime, true);
      }
    }
    timecode.textContent = `${formatClock(elapsed / 1000)} / ${formatClock(durationSeconds)}`;
    const sceneProgress = (progress * scenes.length) % 1;
    canvasImage.style.transform = `scale(${zoom / 100 * (1 + currentTemplate.motion * sceneProgress)})`;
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
