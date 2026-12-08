// ============================================================
//  🔑 KONFIGURASI SUPABASE
//  Ganti kedua nilai di bawah dengan Project URL & Anon Key
//  dari Supabase Dashboard → Project Settings → API
// ============================================================
const SUPABASE_URL = "https://sighsnvmbrsozalyxtvc.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_Cu0Fcy0bU0qVXNcUb4k49A_OyDuP6El";
const PROJECT_IMAGES_BUCKET = "project-images";

function isSupabaseConfigured() {
  return Boolean(
    window.supabase &&
      SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      !SUPABASE_URL.includes("YOUR_PROJECT_ID") &&
      !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY"),
  );
}

const db = isSupabaseConfigured()
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/**
 * Ambil daftar project dari Supabase.
 * Jika Supabase belum dikonfigurasi, koneksi gagal, atau tabel masih kosong,
 * otomatis fallback ke CONFIG.projects dari config.js.
 */
async function fetchPortfolioProjects() {
  const fallback = (typeof CONFIG !== "undefined" && Array.isArray(CONFIG.projects)
    ? CONFIG.projects
    : []
  ).map((p, index) => ({
    ...p,
    id: p.id ?? index,
    tags: Array.isArray(p.tags) ? p.tags : [],
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
  }));

  if (!db) {
    return { projects: fallback, source: "config" };
  }

  try {
    const { data, error } = await db
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Supabase fetch error, fallback ke config.js:", error.message);
      return { projects: fallback, source: "config" };
    }

    if (!data || data.length === 0) {
      return { projects: fallback, source: "config" };
    }

    const normalized = data.map((p) => ({
      ...p,
      tags: Array.isArray(p.tags) ? p.tags : [],
      highlights: Array.isArray(p.highlights) ? p.highlights : [],
      gallery: Array.isArray(p.gallery) ? p.gallery : [],
    }));

    return { projects: normalized, source: "supabase" };
  } catch (err) {
    console.warn("Gagal konek ke Supabase, fallback ke config.js:", err);
    return { projects: fallback, source: "config" };
  }
}
