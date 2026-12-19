// 1. Confirmación de mayoría de edad (forzando display: none para que CSS no lo bloquee)
const ageGate = document.querySelector("#ageGate");
const confirmAge = document.querySelector("#confirmAge");
if (ageGate && confirmAge) {
  const ageConfirmed = sessionStorage.getItem("lrn_age_confirmed") === "yes";
  if (ageConfirmed) ageGate.style.display = "none";
  confirmAge.addEventListener("click", () => {
    sessionStorage.setItem("lrn_age_confirmed", "yes");
    ageGate.style.display = "none";
  });
}

// 2. Referencias a los elementos del HTML
const grid = document.querySelector("#seriesGrid");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const resultCount = document.querySelector("#resultCount");
const dialog = document.querySelector("#seriesDialog");
const dialogContent = document.querySelector("#dialogContent");
const closeDialogBtn = document.querySelector("#closeDialog");
const yearEl = document.querySelector("#year");

let videosCatalog = [];

// 3. Mostrar tarjetas en el catálogo
function renderVideos(query = "") {
  if (!grid) return;
  const q = query.trim().toLowerCase();
  const filtered = videosCatalog.filter(item =>
    `${item.titulo || ""} ${item.descripcion || ""}`.toLowerCase().includes(q)
  );

  grid.innerHTML = filtered.map(item => `
    <article class="series-card" tabindex="0" role="button" data-id="${item.id}" aria-label="Ver ${item.titulo || 'Video'}">
      <div class="poster" style="background: #1a1a1a ${item.portada_url ? `url('${item.portada_url}') center/cover no-repeat` : ''};">
        ${!item.portada_url ? `<span class="poster-mark">LRN</span><h3>${item.titulo || 'Sin título'}</h3>` : ''}
      </div>
      <div class="card-info">
        <strong>${item.titulo || 'Sin título'}</strong>
        <p>${item.descripcion || 'Video'}</p>
      </div>
    </article>
  `).join("");

  if (emptyState) emptyState.hidden = filtered.length !== 0;
  if (resultCount) resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "video" : "videos"}`;
}

// 4. Abrir el reproductor al hacer clic en una tarjeta
function openVideo(id) {
  const item = videosCatalog.find(entry => String(entry.id) === String(id));
  if (!item || !dialog || !dialogContent) return;

  const url = item.video_url || "";
  const esArchivoDirecto = /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

  const reproductorHTML = url
    ? esArchivoDirecto
      ? `<video controls autoplay style="width:100%; border-radius:8px; margin-top:12px; background:#000;">
           <source src="${url}" />
           Tu navegador no soporta la reproducción de video.
         </video>`
      : `<iframe src="${url}" style="width:100%; height:400px; border:none; border-radius:8px; margin-top:12px; background:#000;" allowfullscreen></iframe>`
    : `<p class="dialog-description">No hay enlace de video disponible.</p>`;

  dialogContent.innerHTML = `
    <p class="dialog-kicker">${item.descripcion || "Video"}</p>
    <h2 class="dialog-title">${item.titulo || "Sin título"}</h2>
    ${reproductorHTML}
  `;
  dialog.showModal();
}

// 5. Cargar los videos reales desde Supabase
async function cargarVideosDesdeSupabase() {
  if (typeof supabaseClient === "undefined") {
    console.error("No se encontró supabaseClient. Revisa supabase.js");
    return;
  }

  const { data, error } = await supabaseClient
    .from("videos")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error("Error cargando videos de Supabase:", error.message);
    return;
  }

  videosCatalog = data || [];
  renderVideos(searchInput ? searchInput.value : "");
}

// 6. Eventos
if (grid) {
  grid.addEventListener("click", event => {
    const card = event.target.closest(".series-card");
    if (card) openVideo(card.dataset.id);
  });
  grid.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      const card = event.target.closest(".series-card");
      if (card) { event.preventDefault(); openVideo(card.dataset.id); }
    }
  });
}

if (searchInput) searchInput.addEventListener("input", event => renderVideos(event.target.value));

if (closeDialogBtn && dialog) {
  closeDialogBtn.addEventListener("click", () => {
    dialogContent.innerHTML = "";
    dialog.close();
  });
}

if (dialog) {
  dialog.addEventListener("click", event => {
    if (event.target === dialog) {
      dialogContent.innerHTML = "";
      dialog.close();
    }
  });
}

if (yearEl) yearEl.textContent = new Date().getFullYear();

cargarVideosDesdeSupabase();
