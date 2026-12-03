const profiles = [
  { name: "Asha, 27", location: "Dar es Salaam", gender: "woman", age: 27, image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85", online: true },
  { name: "Neema, 31", location: "Arusha", gender: "woman", age: 31, image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=85", online: true },
  { name: "Baraka, 29", location: "Mwanza", gender: "man", age: 29, image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=85", online: false },
  { name: "Juma, 34", location: "Dar es Salaam", gender: "man", age: 34, image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=85", online: true },
  { name: "Zainab, 24", location: "Zanzibar", gender: "woman", age: 24, image: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=700&q=85", online: true },
  { name: "David, 38", location: "Dodoma", gender: "man", age: 38, image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=85", online: false },
  { name: "Mariam, 28", location: "Mbeya", gender: "woman", age: 28, image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85", online: true },
  { name: "Kelvin, 26", location: "Tanga", gender: "man", age: 26, image: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=700&q=85", online: true }
];

const grid = document.getElementById("profileGrid");
const dialog = document.getElementById("authDialog");
const toast = document.getElementById("toast");
let showAll = false;

function renderProfiles(items) {
  grid.innerHTML = "";
  items.forEach(profile => {
    const card = document.createElement("article");
    card.className = "profile-card";
    card.innerHTML = `
      ${profile.online ? '<span class="online-dot" title="Yuko mtandaoni"></span>' : ""}
      <img src="${profile.image}" alt="${profile.name}" loading="lazy">
      <div class="profile-info">
        <h3>${profile.name}</h3>
        <p>📍 ${profile.location}</p>
      </div>
      <button class="like-btn" aria-label="Penda ${profile.name}">♥</button>
    `;
    card.querySelector(".like-btn").addEventListener("click", event => {
      event.stopPropagation();
      event.currentTarget.style.background = "#f17867";
      event.currentTarget.style.color = "white";
      showToast(`Umependa ${profile.name}`);
    });
    card.addEventListener("click", () => showToast(`Jisajili ili kuanza mazungumzo na ${profile.name}`));
    grid.appendChild(card);
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function openDialog(mode) {
  const title = document.getElementById("dialogTitle");
  const subtitle = document.getElementById("dialogSubtitle");
  if (mode === "login") {
    title.textContent = "Ingia LEO LEO";
    subtitle.textContent = "Karibu tena — endelea mahusiano yako";
  } else {
    title.textContent = "Karibu LEO LEO";
    subtitle.textContent = "Jisajili ili kuanza kupatana";
  }
  dialog.showModal();
}

renderProfiles(profiles.slice(0, 4));

document.getElementById("joinBtn").addEventListener("click", () => openDialog("join"));
document.getElementById("loginBtn").addEventListener("click", () => openDialog("login"));
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());

dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

document.getElementById("authForm").addEventListener("submit", event => {
  event.preventEvent?.();
  event.preventDefault();
  dialog.close();
  showToast("Karibu! Akaunti yako imeanzishwa.");
  event.currentTarget.reset();
});

document.getElementById("viewAllBtn").addEventListener("click", event => {
  showAll = !showAll;
  renderProfiles(showAll ? profiles : profiles.slice(0, 4));
  event.currentTarget.textContent = showAll ? "Punguza" : "Tazama wote";
});

document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  const gender = document.getElementById("lookingFor").value;
  const age = document.getElementById("ageRange").value;
  let results = profiles.filter(profile => gender === "all" || profile.gender === gender);
  if (age !== "all") {
    const [min, max] = age.split("-").map(Number);
    results = results.filter(profile => profile.age >= min && profile.age <= max);
  }
  renderProfiles(results.length ? results : []);
  if (!results.length) grid.innerHTML = '<p style="grid-column:1/-1;color:#69736d">Hakuna matokeo kwa uchaguzi huu. Jaribu chaguo tofauti.</p>';
  document.querySelector(".profiles-section").scrollIntoView({ behavior: "smooth" });
});
