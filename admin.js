// Admin Dashboard — Supabase Auth, Storage (project-images), CRUD Projects

document.documentElement.classList.remove("dark");
document.body.classList.remove("dark");

const loginView = document.getElementById("login-view");
const dashboardView = document.getElementById("dashboard-view");
const navAuthActions = document.getElementById("nav-auth-actions");
const adminEmailBadge = document.getElementById("admin-email-badge");
const configWarning = document.getElementById("config-warning");

const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const loginSubmitBtn = document.getElementById("login-submit-btn");
const logoutBtn = document.getElementById("logout-btn");

const projectForm = document.getElementById("project-form");
const formHeading = document.getElementById("form-heading");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const saveProjectBtn = document.getElementById("save-project-btn");
const saveBtnText = document.getElementById("save-btn-text");

const fId = document.getElementById("f-id");
const fTitle = document.getElementById("f-title");
const fCategory = document.getElementById("f-category");
const fYear = document.getElementById("f-year");
const fRole = document.getElementById("f-role");
const fDuration = document.getElementById("f-duration");
const fDesc = document.getElementById("f-desc");
const fTags = document.getElementById("f-tags");
const fLink = document.getElementById("f-link");
const fCover = document.getElementById("f-cover");
const fCoverFile = document.getElementById("f-cover-file");
const coverUploadLabel = document.getElementById("cover-upload-label");
const coverPreviewWrap = document.getElementById("cover-preview-wrap");
const coverPreview = document.getElementById("cover-preview");
const fHighlights = document.getElementById("f-highlights");
const fGallery = document.getElementById("f-gallery");
const fGalleryFiles = document.getElementById("f-gallery-files");
const galleryUploadLabel = document.getElementById("gallery-upload-label");

const projectsListEl = document.getElementById("admin-projects-list");
const projectsCountBadge = document.getElementById("projects-count-badge");
const refreshListBtn = document.getElementById("refresh-list-btn");
const importConfigBtn = document.getElementById("import-config-btn");

const deleteModal = document.getElementById("delete-modal");
const deleteProjectNameEl = document.getElementById("delete-project-name");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

let adminProjects = [];
let pendingDeleteId = null;

// ── Toast Helper ──────────────────────────────────────────
let toastTimer = null;
function showToast(title, msg, isError = false) {
  const toast = document.getElementById("admin-toast");
  const iconWrap = document.getElementById("toast-icon-wrap");
  const icon = document.getElementById("toast-icon");
  document.getElementById("toast-title").textContent = title;
  document.getElementById("toast-msg").textContent = msg;

  iconWrap.className = isError
    ? "w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0"
    : "w-9 h-9 rounded-full bg-strawberry flex items-center justify-center text-roseDeep shrink-0";
  icon.className = isError ? "fas fa-exclamation text-sm" : "fas fa-check text-sm";

  toast.classList.remove("translate-y-24", "opacity-0");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("translate-y-24", "opacity-0");
  }, 4000);
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[m]));
}

// ── Cover Preview ─────────────────────────────────────────
function updateCoverPreview(url) {
  const clean = (url || "").trim();
  if (clean) {
    coverPreview.src = clean;
    coverPreviewWrap.classList.remove("hidden");
  } else {
    coverPreview.src = "";
    coverPreviewWrap.classList.add("hidden");
  }
}

fCover.addEventListener("input", () => updateCoverPreview(fCover.value));

// ── Upload Image Helper to Supabase Storage ───────────────
async function uploadImageToBucket(file) {
  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const safeBase = file.name
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .slice(0, 40);
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeBase}.${ext}`;

  const { error: uploadError } = await db.storage
    .from(PROJECT_IMAGES_BUCKET)
    .upload(filePath, file, { cacheControl: "3600", upsert: false });

  if (uploadError) throw uploadError;

  const { data } = db.storage.from(PROJECT_IMAGES_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

fCoverFile.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file || !db) return;

  coverUploadLabel.textContent = "Uploading...";
  fCoverFile.disabled = true;
  try {
    const publicUrl = await uploadImageToBucket(file);
    fCover.value = publicUrl;
    updateCoverPreview(publicUrl);
    showToast("Cover Uploaded ✦", "Gambar cover berhasil diupload ke Supabase Storage.");
  } catch (err) {
    showToast("Upload Gagal", err.message || "Pastikan bucket 'project-images' & policy sudah dibuat.", true);
  } finally {
    coverUploadLabel.textContent = "Upload Cover";
    fCoverFile.disabled = false;
    fCoverFile.value = "";
  }
});

fGalleryFiles.addEventListener("change", async (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length || !db) return;

  galleryUploadLabel.textContent = `Uploading (${files.length})...`;
  fGalleryFiles.disabled = true;
  try {
    const uploadedUrls = [];
    for (const file of files) {
      const url = await uploadImageToBucket(file);
      uploadedUrls.push(url);
    }
    const existing = fGallery.value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    fGallery.value = [...existing, ...uploadedUrls].join("\n");
    showToast("Gallery Uploaded ✦", `${uploadedUrls.length} foto berhasil diupload.`);
  } catch (err) {
    showToast("Upload Gallery Gagal", err.message || "Gagal mengupload gambar gallery.", true);
  } finally {
    galleryUploadLabel.textContent = "+ Upload Foto";
    fGalleryFiles.disabled = false;
    fGalleryFiles.value = "";
  }
});

// ── Form Helpers ──────────────────────────────────────────
function resetForm() {
  projectForm.reset();
  fId.value = "";
  fCategory.value = "it";
  formHeading.textContent = "Tambah Project ✦";
  saveBtnText.textContent = "Simpan Project";
  cancelEditBtn.classList.add("hidden");
  updateCoverPreview("");
}

function populateFormForEdit(proj) {
  fId.value = proj.id;
  fTitle.value = proj.title || "";
  fCategory.value = proj.category || "it";
  fYear.value = proj.year || "";
  fRole.value = proj.role || "";
  fDuration.value = proj.duration || "";
  fDesc.value = proj.desc || "";
  fTags.value = (Array.isArray(proj.tags) ? proj.tags : []).join(", ");
  fLink.value = proj.link || "";
  fCover.value = proj.cover || "";
  fHighlights.value = (Array.isArray(proj.highlights) ? proj.highlights : []).join("\n");
  fGallery.value = (Array.isArray(proj.gallery) ? proj.gallery : []).join("\n");
  updateCoverPreview(proj.cover || "");

  formHeading.textContent = "Edit Project ✦";
  saveBtnText.textContent = "Update Project";
  cancelEditBtn.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

cancelEditBtn.addEventListener("click", resetForm);

// ── Load & Render Projects List ───────────────────────────
async function loadAdminProjects() {
  if (!db) return;
  projectsListEl.innerHTML = `
    <div class="fancy-card p-8 text-center text-sm text-mauve">
      <i class="fas fa-spinner fa-spin mr-2 text-roseRibbon"></i> Memuat project dari Supabase...
    </div>`;

  const { data, error } = await db
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    projectsListEl.innerHTML = `
      <div class="fancy-card p-6 text-center text-sm text-rose-600">
        Gagal memuat data: ${escapeHtml(error.message)}
      </div>`;
    return;
  }

  adminProjects = data || [];
  projectsCountBadge.textContent = `${adminProjects.length} Projects`;

  if (adminProjects.length === 0) {
    projectsListEl.innerHTML = `
      <div class="fancy-card p-10 text-center space-y-3">
        <p class="font-fancy italic text-xl text-purple-950">Belum ada project di Supabase ✦</p>
        <p class="text-xs sm:text-sm text-mauve">Tambah project lewat form di sebelah kiri, atau klik <strong>Import dari config.js</strong> untuk memindahkan project lamamu.</p>
      </div>`;
    return;
  }

  projectsListEl.innerHTML = "";
  adminProjects.forEach((p) => {
    const isIT = p.category === "it";
    const tags = Array.isArray(p.tags) ? p.tags : [];
    const thumb = p.cover
      ? `<img src="${escapeHtml(p.cover)}" alt="${escapeHtml(p.title)}" class="w-20 h-20 rounded-xl object-cover border border-roseRibbon/25 shrink-0">`
      : `<div class="w-20 h-20 rounded-xl bg-strawberry/70 border border-roseRibbon/25 flex items-center justify-center text-roseDeep shrink-0">
           <i class="fas ${isIT ? "fa-code" : "fa-palette"} text-xl"></i>
         </div>`;

    const item = document.createElement("div");
    item.className = "fancy-card p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center";
    item.innerHTML = `
      ${thumb}
      <div class="flex-1 min-w-0 space-y-1.5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="tag ${isIT ? "tag-it" : "tag-nonit"}">${isIT ? "IT" : "Non-IT"}</span>
          ${p.year ? `<span class="text-xs text-mauve font-medium">${escapeHtml(p.year)}</span>` : ""}
        </div>
        <h3 class="font-fancy italic font-bold text-lg text-purple-950 leading-snug">${escapeHtml(p.title)}</h3>
        <p class="text-xs text-mauve line-clamp-2">${escapeHtml(p.desc)}</p>
        <div class="flex flex-wrap gap-1 pt-0.5">
          ${tags.slice(0, 5).map((t) => `<span class="px-2 py-0.5 rounded-full bg-blush border border-roseRibbon/25 text-[10px] font-semibold text-berry">${escapeHtml(t)}</span>`).join("")}
        </div>
      </div>
      <div class="flex sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
        <a href="project.html?id=${encodeURIComponent(p.id)}" target="_blank"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full bg-blush border border-roseRibbon/30 text-xs font-semibold text-mauve hover:text-berry hover:border-roseRibbon transition">
          <i class="fas fa-eye text-[11px]"></i> View
        </a>
        <button type="button" class="edit-btn flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full bg-strawberry/80 hover:bg-roseRibbon text-xs font-semibold text-berry hover:text-white transition cursor-pointer">
          <i class="fas fa-pen text-[11px]"></i> Edit
        </button>
        <button type="button" class="delete-btn flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full bg-rose-50 hover:bg-rose-500 border border-rose-200 text-xs font-semibold text-rose-600 hover:text-white transition cursor-pointer">
          <i class="fas fa-trash text-[11px]"></i> Hapus
        </button>
      </div>`;

    item.querySelector(".edit-btn").addEventListener("click", () => populateFormForEdit(p));
    item.querySelector(".delete-btn").addEventListener("click", () => openDeleteModal(p));
    projectsListEl.appendChild(item);
  });
}

refreshListBtn.addEventListener("click", loadAdminProjects);

// ── Save (Insert / Update) Project ────────────────────────
projectForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!db) return;

  const payload = {
    title: fTitle.value.trim(),
    desc: fDesc.value.trim(),
    category: fCategory.value,
    year: fYear.value.trim(),
    role: fRole.value.trim(),
    duration: fDuration.value.trim(),
    link: fLink.value.trim() || "#",
    cover: fCover.value.trim(),
    tags: fTags.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    highlights: fHighlights.value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    gallery: fGallery.value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  };

  if (!payload.title || !payload.desc) return;

  const editingId = fId.value.trim();
  saveProjectBtn.disabled = true;
  saveBtnText.textContent = editingId ? "Mengupdate..." : "Menyimpan...";

  try {
    if (editingId) {
      const { error } = await db.from("projects").update(payload).eq("id", editingId);
      if (error) throw error;
      showToast("Project Diupdate ✦", `"${payload.title}" berhasil diperbarui.`);
    } else {
      const { error } = await db.from("projects").insert([payload]);
      if (error) throw error;
      showToast("Project Ditambahkan ✦", `"${payload.title}" sekarang tampil di portfoliomu!`);
    }
    resetForm();
    await loadAdminProjects();
  } catch (err) {
    showToast("Gagal Menyimpan", err.message || "Terjadi kesalahan saat menyimpan.", true);
  } finally {
    saveProjectBtn.disabled = false;
    saveBtnText.textContent = fId.value ? "Update Project" : "Simpan Project";
  }
});

// ── Delete Project Modal ──────────────────────────────────
function openDeleteModal(proj) {
  pendingDeleteId = proj.id;
  deleteProjectNameEl.textContent = proj.title;
  deleteModal.classList.remove("hidden");
}

function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.classList.add("hidden");
}

cancelDeleteBtn.addEventListener("click", closeDeleteModal);
deleteModal.addEventListener("click", (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});

confirmDeleteBtn.addEventListener("click", async () => {
  if (!pendingDeleteId || !db) return;
  confirmDeleteBtn.disabled = true;
  try {
    const { error } = await db.from("projects").delete().eq("id", pendingDeleteId);
    if (error) throw error;
    if (String(fId.value) === String(pendingDeleteId)) resetForm();
    showToast("Project Dihapus", "Project berhasil dihapus dari database.");
    closeDeleteModal();
    await loadAdminProjects();
  } catch (err) {
    showToast("Gagal Menghapus", err.message || "Terjadi kesalahan saat menghapus.", true);
  } finally {
    confirmDeleteBtn.disabled = false;
  }
});

// ── One-Click Import from config.js ───────────────────────
importConfigBtn.addEventListener("click", async () => {
  if (!db || typeof CONFIG === "undefined" || !Array.isArray(CONFIG.projects)) return;

  importConfigBtn.disabled = true;
  const originalHtml = importConfigBtn.innerHTML;
  importConfigBtn.innerHTML = `<i class="fas fa-spinner fa-spin text-roseRibbon"></i> Importing...`;

  try {
    const existingTitles = new Set(adminProjects.map((p) => (p.title || "").trim().toLowerCase()));
    const toInsert = CONFIG.projects
      .filter((p) => !existingTitles.has((p.title || "").trim().toLowerCase()))
      .map((p) => ({
        title: p.title || "",
        desc: p.desc || "",
        category: p.category || "it",
        tags: Array.isArray(p.tags) ? p.tags : [],
        link: p.link || "#",
        cover: p.cover || "",
        year: p.year || "",
        role: p.role || "",
        duration: p.duration || "",
        highlights: Array.isArray(p.highlights) ? p.highlights : [],
        gallery: Array.isArray(p.gallery) ? p.gallery : [],
      }));

    if (toInsert.length === 0) {
      showToast("Sudah Lengkap", "Semua project dari config.js sudah ada di Supabase.");
      return;
    }

    const { error } = await db.from("projects").insert(toInsert);
    if (error) throw error;

    showToast("Import Berhasil ✦", `${toInsert.length} project dari config.js masuk ke Supabase!`);
    await loadAdminProjects();
  } catch (err) {
    showToast("Import Gagal", err.message || "Gagal mengimport data.", true);
  } finally {
    importConfigBtn.disabled = false;
    importConfigBtn.innerHTML = originalHtml;
  }
});

// ── Auth State & Login / Logout ───────────────────────────
function showAuthenticatedUI(user) {
  loginView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
  navAuthActions.classList.remove("hidden");
  navAuthActions.classList.add("flex");
  adminEmailBadge.textContent = user.email || "Admin";
  loadAdminProjects();
}

function showLoggedOutUI() {
  dashboardView.classList.add("hidden");
  loginView.classList.remove("hidden");
  navAuthActions.classList.add("hidden");
  navAuthActions.classList.remove("flex");
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!db) {
    loginError.textContent = "Isi SUPABASE_URL dan SUPABASE_ANON_KEY di supabase-client.js dulu ya.";
    loginError.classList.remove("hidden");
    return;
  }

  loginError.classList.add("hidden");
  loginSubmitBtn.disabled = true;
  loginSubmitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Signing In...`;

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  const { data, error } = await db.auth.signInWithPassword({ email, password });
  loginSubmitBtn.disabled = false;
  loginSubmitBtn.innerHTML = `<i class="fas fa-right-to-bracket text-xs"></i> Sign In`;

  if (error) {
    loginError.textContent = error.message;
    loginError.classList.remove("hidden");
    return;
  }

  loginForm.reset();
  if (data?.user) showAuthenticatedUI(data.user);
});

logoutBtn.addEventListener("click", async () => {
  if (!db) return;
  await db.auth.signOut();
  resetForm();
  showLoggedOutUI();
  showToast("Logged Out", "Kamu sudah keluar dari halaman admin.");
});

// ── Init ──────────────────────────────────────────────────
async function initAdmin() {
  if (!db) {
    configWarning.classList.remove("hidden");
    showLoggedOutUI();
    return;
  }

  const { data } = await db.auth.getSession();
  if (data?.session?.user) {
    showAuthenticatedUI(data.session.user);
  } else {
    showLoggedOutUI();
  }

  db.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      showAuthenticatedUI(session.user);
    } else {
      showLoggedOutUI();
    }
  });
}

initAdmin();
