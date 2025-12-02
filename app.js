// -------------------- Cloudinary Config --------------------
const CLOUD_NAME = "dgkrkxfst";
const UPLOAD_PRESET = "gallery_preset";

const SLOTS = ["slot1", "slot2"];

// DOM
const dropArea = document.getElementById("dropArea");
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const galleryRow = document.getElementById("galleryRow");
const progressWrap = document.getElementById("progressWrap");
const progressBar = document.getElementById("progress");
const progressText = document.getElementById("progressText");

let selectedFile = null;
let selectedTargetSlot = null;

uploadBtn.disabled = true;
progressWrap.classList.add("hidden");

// -------------------- Progress --------------------
function showProgress(p) {
  progressWrap.classList.remove("hidden");
  progressBar.style.width = p + "%";
  progressText.textContent = p + "%";

  if (p >= 100) {
    setTimeout(() => {
      progressWrap.classList.add("hidden");
      progressBar.style.width = "0%";
      progressText.textContent = "0%";
    }, 700);
  }
}

// -------------------- Update Slot UI --------------------
function setSlotImage(slot, meta) {
  const card = galleryRow.querySelector(`[data-slot="${slot}"]`);
  const imgWrap = card.querySelector(".imgWrap");
  const addBtn = card.querySelector(".addBtn");
  const editBtn = card.querySelector(".editBtn");
  const delBtn = card.querySelector(".deleteBtn");

  if (meta && meta.url) {
    imgWrap.classList.remove("placeholder");
    imgWrap.innerHTML = `<img src="${meta.url}" />`;

    addBtn.classList.add("hidden");
    editBtn.classList.remove("hidden");
    delBtn.classList.remove("hidden");

  } else {
    imgWrap.classList.add("placeholder");
    imgWrap.innerHTML = "No image";

    addBtn.classList.remove("hidden");
    editBtn.classList.add("hidden");
    delBtn.classList.add("hidden");
  }
}

// -------------------- Load saved --------------------
function loadGallery() {
  SLOTS.forEach(slot => {
    const saved = localStorage.getItem(slot);
    setSlotImage(slot, saved ? JSON.parse(saved) : null);
  });
}
loadGallery();

// -------------------- Pick Slot --------------------
function detectTargetSlot() {
  if (!localStorage.getItem("slot1")) selectedTargetSlot = "slot1";
  else if (!localStorage.getItem("slot2")) selectedTargetSlot = "slot2";
  else selectedTargetSlot = "slot1";
  uploadBtn.disabled = false;
}

// -------------------- Drag & Drop --------------------
["dragenter", "dragover"].forEach(ev => {
  dropArea.addEventListener(ev, e => {
    e.preventDefault();
    dropArea.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach(ev => {
  dropArea.addEventListener(ev, e => {
    e.preventDefault();
    if (ev === "drop") {
      const files = e.dataTransfer.files;
      if (files.length) {
        selectedFile = files[0];
        detectTargetSlot();
      }
    }
    dropArea.classList.remove("dragover");
  });
});

// -------------------- File Picker --------------------
fileInput.addEventListener("change", e => {
  if (e.target.files.length > 0) {
    selectedFile = e.target.files[0];
    detectTargetSlot();
  }
});

// -------------------- Upload Button --------------------
uploadBtn.addEventListener("click", async () => {
  if (!selectedFile || !selectedTargetSlot) return;
  uploadBtn.disabled = true;
  await uploadToCloudinary(selectedFile, selectedTargetSlot);
  selectedFile = null;
  selectedTargetSlot = null;
});

// -------------------- Upload to Cloudinary --------------------
async function uploadToCloudinary(file, slot) {
  try {
    showProgress(20);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", UPLOAD_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: fd }
    );

    const data = await res.json();
    if (!data.secure_url) {
      alert("Upload failed");
      return;
    }

    showProgress(80);

    const meta = {
      url: data.secure_url,
      publicId: data.public_id
    };

    localStorage.setItem(slot, JSON.stringify(meta));
    setSlotImage(slot, meta);

    showProgress(100);

  } catch (err) {
    console.error(err);
  }
}

// -------------------- Edit Slot --------------------
function editSlot(slot) {
  selectedTargetSlot = slot;
  fileInput.click();

  fileInput.onchange = async e => {
    if (!e.target.files.length) return;
    selectedFile = e.target.files[0];
    await uploadToCloudinary(selectedFile, slot);
  };
}

// -------------------- Delete Slot --------------------
function deleteSlot(slot) {
  localStorage.removeItem(slot);
  setSlotImage(slot, null);
}

// -------------------- Attach Events --------------------
document.querySelectorAll(".addBtn").forEach(btn => {
  btn.addEventListener("click", () => editSlot(btn.dataset.slot));
});

document.querySelectorAll(".editBtn").forEach(btn => {
  btn.addEventListener("click", () => editSlot(btn.dataset.slot));
});

document.querySelectorAll(".deleteBtn").forEach(btn => {
  btn.addEventListener("click", () => deleteSlot(btn.dataset.slot));
});
