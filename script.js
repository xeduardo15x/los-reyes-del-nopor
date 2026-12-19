// Catálogo de ejemplo: reemplaza estos datos por series y materiales que puedas distribuir legalmente.
const series = [
  {
    id: 1, title: "Sombras del destino", genre: "Drama · Misterio", year: "2026",
    colors: ["#74323d", "#171321"],
    description: "Una historia de secretos familiares, decisiones difíciles y destinos que se cruzan.",
    seasons: [{ name: "Temporada 1", episodes: ["Un nuevo comienzo", "Secretos del pasado", "La verdad sale a la luz"] }]
  },
  {
    id: 2, title: "Corazones en juego", genre: "Romance · Drama", year: "2025",
    colors: ["#8b563d", "#281521"],
    description: "Dos vidas muy distintas se encuentran y ponen a prueba todo lo que creen saber del amor.",
    seasons: [{ name: "Temporada 1", episodes: ["El encuentro", "Una promesa", "Caminos separados"] }]
  },
  {
    id: 3, title: "Código secreto", genre: "Suspenso · Acción", year: "2026",
    colors: ["#24515b", "#111724"],
    description: "Una investigación revela una red de secretos que nadie esperaba encontrar.",
    seasons: [{ name: "Temporada 1", episodes: ["La primera pista", "Bajo vigilancia", "Punto de quiebre"] }]
  },
  {
    id: 4, title: "Vidas cruzadas", genre: "Drama · Familiar", year: "2024",
    colors: ["#78613b", "#211b20"],
    description: "Una familia intenta reconstruirse mientras salen a la luz historias que habían permanecido ocultas.",
    seasons: [{ name: "Temporada 1", episodes: ["Reencuentros", "Lo que callamos", "Un nuevo día"] }]
  }
];

const grid = document.querySelector("#seriesGrid");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const resultCount = document.querySelector("#resultCount");
const dialog = document.querySelector("#seriesDialog");
const dialogContent = document.querySelector("#dialogContent");

function renderSeries(query = "") {
  const filtered = series.filter(item =>
    `${item.title} ${item.genre} ${item.year}`.toLowerCase().includes(query.toLowerCase())
  );
  grid.innerHTML = filtered.map(item => `
    <article class="series-card" tabindex="0" role="button" data-id="${item.id}" aria-label="Ver información de ${item.title}">
      <div class="poster" style="--poster-a:${item.colors[0]};--poster-b:${item.colors[1]}">
        <span class="poster-mark">LRPTV · ORIGINAL</span>
        <h3>${item.title}</h3>
      </div>
      <div class="card-info"><strong>${item.title}</strong><p>${item.genre} · ${item.year}</p></div>
    </article>
  `).join("");
  emptyState.hidden = filtered.length !== 0;
  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "serie" : "series"}`;
}

function openSeries(id) {
  const item = series.find(entry => entry.id === Number(id));
  if (!item) return;
  dialogContent.innerHTML = `
    <p class="dialog-kicker">${item.genre} · ${item.year}</p>
    <h2 class="dialog-title">${item.title}</h2>
    <p class="dialog-description">${item.description}</p>
    ${item.seasons.map(season => `
      <section class="season">
        <h3>${season.name}</h3>
        ${season.episodes.map((episode, index) => `
          <div class="episode"><span>Capítulo ${index + 1}: ${episode}</span><span>Información</span></div>
        `).join("")}
      </section>
    `).join("")}
    <p class="dialog-description">Los enlaces de reproducción se podrán añadir cuando dispongas de videos propios o autorizados.</p>
  `;
  dialog.showModal();
}

grid.addEventListener("click", event => {
  const card = event.target.closest(".series-card");
  if (card) openSeries(card.dataset.id);
});
grid.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    const card = event.target.closest(".series-card");
    if (card) { event.preventDefault(); openSeries(card.dataset.id); }
  }
});
searchInput.addEventListener("input", event => renderSeries(event.target.value));
document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
document.querySelector("#year").textContent = new Date().getFullYear();
renderSeries();


// Confirmación informativa de mayoría de edad. No equivale a verificación legal de identidad.
const ageGate = document.querySelector("#ageGate");
const confirmAge = document.querySelector("#confirmAge");
const ageConfirmed = sessionStorage.getItem("lrn_age_confirmed") === "yes";
if (ageConfirmed) ageGate.hidden = true;
confirmAge.addEventListener("click", () => {
  sessionStorage.setItem("lrn_age_confirmed", "yes");
  ageGate.hidden = true;
});
// Comprobar conexión con Supabase
async function probarSupabase() {
  const { data, error } = await supabaseClient
    .from("categorias")
    .select("*");

  if (error) {
    console.error("Error de conexión:", error.message);
  } else {
    console.log("¡Supabase conectado correctamente!", data);
  }
}

probarSupabase();
