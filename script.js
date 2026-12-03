import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const config = window.LEO_LEO_CONFIG || {};
const publicKey = config.supabasePublishableKey || config.supabaseAnonKey;
const isConfigured = Boolean(
  config.supabaseUrl &&
  !config.supabaseUrl.includes("YOUR-PROJECT") &&
  publicKey &&
  !publicKey.includes("YOUR_SUPABASE")
);

const supabase = isConfigured
  ? createClient(config.supabaseUrl, publicKey)
  : null;

const fallbackProfiles = [
  { id: "1", name: "Asha", age: 27, location: "Dar es Salaam", gender: "woman", avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85", is_online: true },
  { id: "2", name: "Neema", age: 31, location: "Arusha", gender: "woman", avatar_url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=85", is_online: true },
  { id: "3", name: "Baraka", age: 29, location: "Mwanza", gender: "man", avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=85", is_online: false },
  { id: "4", name: "Juma", age: 34, location: "Dar es Salaam", gender: "man", avatar_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=85", is_online: true },
  { id: "5", name: "Zainab", age: 24, location: "Zanzibar", gender: "woman", avatar_url: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=700&q=85", is_online: true },
  { id: "6", name: "David", age: 38, location: "Dodoma", gender: "man", avatar_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=85", is_online: false },
  { id: "7", name: "Mariam", age: 28, location: "Mbeya", gender: "woman", avatar_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85", is_online: true },
  { id: "8", name: "Kelvin", age: 26, location: "Tanga", gender: "man", avatar_url: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=700&q=85", is_online: true }
];

const grid = document.getElementById("profileGrid");
const dialog = document.getElementById("authDialog");
const toast = document.getElementById("toast");
let profiles = [...fallbackProfiles];
let showAll = false;
let authMode = "join";

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function ageFromBirthDate(value) {
  if (!value) return null;
  const birth = new Date(`${value}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDifference = today.getMonth() - birth.getMonth();
  if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderProfiles(items) {
  grid.innerHTML = "";
  if (!items.length) {
    grid.innerHTML = '<p style="grid-column:1/-1;color:#69736d">Hakuna matokeo kwa uchaguzi huu. Jaribu chaguo tofauti.</p>';
    return;
  }

  items.forEach(profile => {
    const card = document.createElement("article");
    card.className = "profile-card";
    const age = profile.birth_date ? ageFromBirthDate(profile.birth_date) : profile.age;
    const name = escapeHtml(profile.name || "Mwanachama");
    const location = escapeHtml(profile.location || "Mahali hakijatajwa");
    const avatar = escapeHtml(profile.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=85");
    card.innerHTML = `
      ${profile.is_online ? '<span class="online-dot" title="Yuko mtandaoni"></span>' : ""}
      <img src="${avatar}" alt="Wasifu wa ${name}" loading="lazy">
      <div class="profile-info">
        <h3>${name}${age ? `, ${age}` : ""}</h3>
        <p>📍 ${location}</p>
      </div>
      <button class="like-btn" aria-label="Penda ${name}" aria-pressed="false">♥</button>
    `;
    card.querySelector(".like-btn").addEventListener("click", event => {
      event.stopPropagation();
      event.currentTarget.classList.toggle("liked");
      event.currentTarget.setAttribute("aria-pressed", event.currentTarget.classList.contains("liked").toString());
      void toggleLike(profile);
    });
    card.addEventListener("click", () => showToast(`Jisajili ili kuanza mazungumzo na ${name}`));
    grid.appendChild(card);
  });
}

async function loadProfiles(filters = {}) {
  if (!supabase) {
    let items = [...fallbackProfiles];
    if (filters.gender && filters.gender !== "all") items = items.filter(item => item.gender === filters.gender);
    if (filters.age && filters.age !== "all") {
      const [min, max] = filters.age.split("-").map(Number);
      items = items.filter(item => item.age >= min && item.age <= max);
    }
    profiles = items;
    renderProfiles(showAll ? items : items.slice(0, 4));
    return;
  }

  let query = supabase.from("profiles").select("id,name,gender,birth_date,location,bio,avatar_url,is_online");
  if (filters.gender && filters.gender !== "all") query = query.eq("gender", filters.gender);
  if (filters.age && filters.age !== "all") {
    const [min, max] = filters.age.split("-").map(Number);
    const today = new Date();
    const newestBirth = new Date(today.getFullYear() - min, today.getMonth(), today.getDate()).toISOString().slice(0, 10);
    const oldestBirth = new Date(today.getFullYear() - max - 1, today.getMonth(), today.getDate()).toISOString().slice(0, 10);
    query = query.gte("birth_date", oldestBirth).lte("birth_date", newestBirth);
  }

  const { data, error } = await query.limit(50);
  if (error) {
    console.error(error);
    showToast("Imeshindikana kupakia wasifu.");
    return;
  }
  profiles = data || [];
  renderProfiles(showAll ? profiles : profiles.slice(0, 4));
}

async function toggleLike(profile) {
  if (!supabase) {
    showToast("Penda imehifadhiwa — hongera kwa kujaribu.");
    return;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    openDialog("join");
    showToast("Ingia au jisajili ili kupenda.");
    return;
  }

  const { data: existing } = await supabase
    .from("likes")
    .select("liker_id")
    .eq("liker_id", user.id)
    .eq("liked_id", profile.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from("likes").delete().eq("liker_id", user.id).eq("liked_id", profile.id);
    if (error) showToast("Imeshindikana kubadilisha upendeleo.");
    else showToast(`Umeondoa upendeleo kwa ${profile.name}`);
  } else {
    const { error } = await supabase.from("likes").insert({ liker_id: user.id, liked_id: profile.id });
    if (error) showToast("Imeshindikana kuhifadhi upendeleo.");
    else showToast(`Umependa ${profile.name}`);
  }
}

async function uploadAvatar(userId, file) {
  if (!file || file.size === 0) return null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Picha lazima iwe JPG, PNG, au WebP.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Picha haiwezi kuzidi 5 MB.");
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${userId}/avatar.${extension}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true, cacheControl: "3600", contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}

function openDialog(mode) {
  authMode = mode;
  document.getElementById("dialogTitle").textContent = mode === "login" ? "Ingia LEO LEO" : "Karibu LEO LEO";
  document.getElementById("dialogSubtitle").textContent = mode === "login" ? "Karibu tena — endelea mahusiano yako" : "Jisajili ili kuanza kupatana";
  document.querySelectorAll(".signup-field, .name-field").forEach(field => field.style.display = mode === "join" ? "grid" : "none");
  dialog.showModal();
}

async function handleAuth(event) {
  event.preventDefault();
  if (!supabase) {
    dialog.close();
    showToast("Jaza Supabase URL na public/publishable key ili kuanza uthibitishaji.");
    return;
  }

  const form = new FormData(event.currentTarget);
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const submitButton = event.currentTarget.querySelector("button[type='submit']");
  submitButton.disabled = true;

  try {
    if (authMode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showToast("Umeingia kwenye akaunti yako.");
    } else {
      const name = String(form.get("name") || "").trim();
      if (!name) throw new Error("Jina kamili linahitajika.");
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } }
      });
      if (error) throw error;
      if (!data.user) throw new Error("Hakikisho la barua pepe linahitajika.");

      if (data.session) {
        const avatarUrl = await uploadAvatar(data.user.id, form.get("avatar"));
        const profileUpdate = {
          name,
          gender: form.get("gender"),
          birth_date: form.get("birthDate") || null,
          location: String(form.get("location") || "").trim() || null,
          avatar_url: avatarUrl
        };
        const { error: profileError } = await supabase.from("profiles").update(profileUpdate).eq("id", data.user.id);
        if (profileError) throw profileError;
        showToast("Akaunti imeundwa! Wasifu wako uko tayari.");
      } else {
        showToast("Akaunti imeundwa. Angalia barua pepe kuthibitisha akaunti.");
      }
    }
    dialog.close();
    event.currentTarget.reset();
    await refreshAuthState();
  } catch (error) {
    showToast(error.message || "Imeshindikana kumaliza ombi.");
  } finally {
    submitButton.disabled = false;
  }
}

async function refreshAuthState() {
  if (!supabase) return;
  const { data: { user } } = await supabase.auth.getUser();
  const joinButton = document.getElementById("joinBtn");
  const loginButton = document.getElementById("loginBtn");
  if (user) {
    loginButton.textContent = "Toka";
    joinButton.textContent = "Wasifu";
  } else {
    loginButton.textContent = "Ingia";
    joinButton.textContent = "Jiunge";
  }
}

renderProfiles(fallbackProfiles.slice(0, 4));
void loadProfiles();
void refreshAuthState();

document.getElementById("joinBtn").addEventListener("click", async () => {
  if (!supabase) return openDialog("join");
  const { data: { user } } = await supabase.auth.getUser();
  if (user) document.querySelector(".profiles-section").scrollIntoView({ behavior: "smooth" });
  else openDialog("join");
});
document.getElementById("loginBtn").addEventListener("click", async () => {
  if (!supabase) return openDialog("login");
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    await supabase.auth.signOut();
    showToast("Umetoka kwenye akaunti.");
    await refreshAuthState();
  } else openDialog("login");
});
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
document.getElementById("authForm").addEventListener("submit", handleAuth);

document.getElementById("viewAllBtn").addEventListener("click", event => {
  showAll = !showAll;
  renderProfiles(showAll ? profiles : profiles.slice(0, 4));
  event.currentTarget.textContent = showAll ? "Punguza" : "Tazama wote";
});

document.getElementById("searchForm").addEventListener("submit", async event => {
  event.preventDefault();
  showAll = false;
  document.getElementById("viewAllBtn").textContent = "Tazama wote";
  await loadProfiles({
    gender: document.getElementById("lookingFor").value,
    age: document.getElementById("ageRange").value
  });
  document.querySelector(".profiles-section").scrollIntoView({ behavior: "smooth" });
});

if (supabase) {
  supabase.auth.onAuthStateChange(() => { void refreshAuthState(); });
}
