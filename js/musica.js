(() => {
  const audio = document.querySelector("#trilha");
  const button = document.querySelector("#music");
  const label = button.querySelector("span");
  const gestures = new AbortController();

  function updateButton() {
    const action = audio.paused ? "Tocar" : "Pausar";
    const title = audio.error ? "Ouvir Carta de Maria no Spotify" : action + " Carta de Maria";
    button.classList.toggle("playing", !audio.paused && !audio.error);
    button.setAttribute("aria-label", title);
    button.title = title + " • Rubel e Marina Sena";
    label.textContent = audio.error ? "Ouvir no Spotify" : "Carta de Maria";
  }

  function play() {
    audio.play().catch(updateButton);
  }

  // Alguns navegadores só liberam o som durante um toque ou clique.
  function firstGesture(event) {
    if (button.contains(event.target) || !audio.paused || audio.error) return;
    if (event.type === "keydown" && !["Enter", " "].includes(event.key)) return;
    play();
  }

  for (const event of ["touchend", "click", "keydown"]) {
    document.addEventListener(event, firstGesture, {capture: true, signal: gestures.signal});
  }

  audio.addEventListener("play", updateButton);
  audio.addEventListener("playing", () => gestures.abort(), {once: true});
  audio.addEventListener("pause", updateButton);
  audio.addEventListener("error", updateButton);

  button.addEventListener("click", () => {
    if (audio.error) {
      window.open("https://open.spotify.com/track/34qCqokpKqKYffBetKAFky", "_blank", "noopener,noreferrer");
    } else if (audio.paused) {
      play();
    } else {
      // Depois de uma pausa manual, só o botão deve retomar a música.
      gestures.abort();
      audio.pause();
    }
  });

  updateButton();
  if (audio.paused && !audio.error) play();
  else if (!audio.paused) gestures.abort();
})();
