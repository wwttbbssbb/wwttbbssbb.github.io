// ---------- Works 카드 + 필터 ----------
const grid = document.getElementById("workGrid");
const filters = document.getElementById("filters");
const categories = ["전체", ...new Set(WORKS.map(w => w.category))];
let current = "전체";

function renderFilters() {
  filters.innerHTML = categories
    .map(c => `<button class="${c === current ? "on" : ""}" data-c="${c}">${c}</button>`)
    .join("");
}
function renderWorks() {
  const list = current === "전체" ? WORKS : WORKS.filter(w => w.category === current);
  grid.innerHTML = list.map(w => `
    <article class="card" data-id="${w.id}" tabindex="0">
      <span class="tag">${w.category}</span>
      <h3>${w.title}</h3>
      <p>${w.summary}</p>
    </article>`).join("");
}
filters.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  current = b.dataset.c;
  renderFilters();
  renderWorks();
});

// ---------- 모달 ----------
const modal = document.getElementById("modal");
const $ = id => document.getElementById(id);

function openModal(id) {
  const w = WORKS.find(x => x.id === id);
  if (!w) return;
  $("mTag").textContent = w.category;
  $("mTitle").textContent = w.title;
  $("mPeriod").textContent = w.period;
  $("mSummary").textContent = w.summary;
  $("mRole").innerHTML = w.role.map(r => `<li>${r}</li>`).join("");
  $("mPoints").innerHTML = w.points.map(p => `<li>${p}</li>`).join("");
  $("mStack").innerHTML = w.stack.map(s => `<span>${s}</span>`).join("");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
grid.addEventListener("click", e => {
  const c = e.target.closest(".card");
  if (c) openModal(c.dataset.id);
});
grid.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    const c = e.target.closest(".card");
    if (c) openModal(c.dataset.id);
  }
});
$("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

// ---------- 자격증 ----------
$("certGrid").innerHTML = CERTS.map(c => `
  <div class="cert">
    <div class="ic">${c.icon}</div>
    <h3>${c.name}</h3>
    <p>${c.full}</p>
    <p>${c.org} · ${c.date}</p>
  </div>`).join("");

// ---------- 타이핑 효과 ----------
const typedEl = $("typed");
let ti = 0, ci = 0, del = false;
function type() {
  const text = TYPED[ti];
  typedEl.textContent = text.slice(0, ci);
  if (!del && ci < text.length) ci++;
  else if (!del) { del = true; return setTimeout(type, 1400); }
  else if (ci > 0) ci--;
  else { del = false; ti = (ti + 1) % TYPED.length; }
  setTimeout(type, del ? 30 : 70);
}
type();

// ---------- 스크롤 진행바 / 등장 / 카운트 ----------
addEventListener("scroll", () => {
  const h = document.documentElement;
  $("progress").style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
});
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("show");
    en.target.querySelectorAll("[data-count]").forEach(el => {
      const to = +el.dataset.count; let n = 0;
      const t = setInterval(() => { el.textContent = ++n; if (n >= to) clearInterval(t); }, 250);
    });
    io.unobserve(en.target);
  });
}, { threshold: .15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// ---------- 다크/라이트 ----------
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem("theme") || "dark"; } catch { root.dataset.theme = "dark"; }
$("themeToggle").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});

renderFilters();
renderWorks();
