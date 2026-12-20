const WHATSAPP_NUMBER = "918980400680";

const CATS = [
  "All",
  "Instagram Filters",
  "Traditional Edits",
  "3D & Anime",
  "Couple & Aesthetic",
  "Product Photo",
  "Coding & ML",
  "Study & Exams",
  "Content Creation"
];

const TOOLS = ["Gemini", "ChatGPT", "Claude", "DeepSeek"];

const SEEDS = [
  ["Instagram Filters", "Retro Flash", "90s disposable camera flash portrait, warm grain, natural skin texture."],
  ["Traditional Edits", "Festive Glow", "Traditional outfit portrait with golden diya bokeh and editorial lighting."],
  ["3D & Anime", "Anime Scene", "Cinematic anime film frame, dramatic rim lighting, crisp linework."],
  ["Couple & Aesthetic", "Cafe Polaroid", "Polaroid border around a cozy coffee shop candid photo, warm tones."],
  ["Product Photo", "Studio Pedestal", "Product on matte stone pedestal, clean shadows, ad-ready lighting."],
  ["Coding & ML", "ML Audit", "Audit this ML pipeline for leakage, imbalance, and overfitting."],
  ["Study & Exams", "Concept Map", "Explain [TOPIC] in bullets with 1 analogy, 3 formulas, and 3 questions."],
  ["Content Creation", "Reel Hooks", "Write 5 short curiosity hooks under 10 words for [TOPIC]."]
];

const DATA = [];
let id = 1;
for (let r = 0; r < 130; r++) {
  SEEDS.forEach(([cat, title, text], i) => {
    DATA.push({
      id: id++,
      cat,
      tool: TOOLS[(id + r + i) % TOOLS.length],
      title: `${title} #${r + 1}`,
      text: `${text} Variant ${r + 1}, crisp output.`
    });
  });
}

let activeCat = "All";
let limit = 12;

const catsEl = document.getElementById("cats");
const gridEl = document.getElementById("grid");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const toolEl = document.getElementById("tool");
const moreBtn = document.getElementById("moreBtn");
const toastEl = document.getElementById("toast");

function showToast() {
  if (!toastEl) return;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 1400);
}

function renderCats() {
  if (!catsEl) return;
  catsEl.innerHTML = CATS.map(c =>
    `<button class="cat ${c === activeCat ? "active" : ""}" data-c="${c}" type="button">${c}</button>`
  ).join("");
  catsEl.querySelectorAll(".cat").forEach(b => {
    b.onclick = () => {
      activeCat = b.dataset.c;
      limit = 12;
      renderCats();
      render();
    };
  });
}

function render() {
  if (!gridEl || !countEl) return;
  const q = (searchEl?.value || "").trim().toLowerCase();
  const t = toolEl?.value || "ALL";

  const list = DATA.filter(x =>
    (activeCat === "All" || x.cat === activeCat) &&
    (t === "ALL" || x.tool === t) &&
    (!q || x.title.toLowerCase().includes(q) || x.text.toLowerCase().includes(q))
  );

  const view = list.slice(0, limit);
  countEl.textContent = `Showing ${view.length} of ${list.length} prompts (Total: ${DATA.length})`;

  gridEl.innerHTML = view.map(x => `
    <div class="card">
      <div class="muted" style="font-size:0.8rem;">${x.cat} • ${x.tool}</div>
      <h3>${x.title}</h3>
      <div class="prompt-box">${x.text}</div>
      <button class="btn copy" data-text="${encodeURIComponent(x.text)}" type="button">Copy Prompt</button>
    </div>
  `).join("");

  if (moreBtn) {
    moreBtn.style.display = limit < list.length ? "inline-block" : "none";
  }

  gridEl.querySelectorAll(".copy").forEach(b => {
    b.onclick = async () => {
      const text = decodeURIComponent(b.dataset.text || "");
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      showToast();
    };
  });
}

if (searchEl) searchEl.oninput = () => { limit = 12; render(); };
if (toolEl) toolEl.onchange = () => { limit = 12; render(); };
if (moreBtn) moreBtn.onclick = () => { limit += 12; render(); };

document.querySelectorAll(".pick").forEach(b => {
  b.onclick = () => {
    const pkgEl = document.getElementById("pkg");
    if (pkgEl) pkgEl.value = b.dataset.pkg || "";
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
  };
});

const orderForm = document.getElementById("orderForm");
if (orderForm) {
  orderForm.onsubmit = e => {
    e.preventDefault();
    const name = (document.getElementById("name")?.value || "").trim();
    const pkg = (document.getElementById("pkg")?.value || "").trim();
    const note = (document.getElementById("note")?.value || "").trim();
    const msg = `Hi, I'm ${name}. Interested in ${pkg}. ${note}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
  };
}

const themeBtn = document.getElementById("themeBtn");
if (themeBtn) {
  themeBtn.onclick = () => document.body.classList.toggle("light");
}

renderCats();
render();