(function () {
  const clock = document.querySelector("#status-clock");

  function updateClock() {
    if (!clock) return;

    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = new Intl.DateTimeFormat("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZoneName: "short",
    }).format(now);
  }

  updateClock();
  window.setInterval(updateClock, 1000);

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = document.querySelector(button.getAttribute("data-copy"));
      const value = target ? target.textContent.trim() : "";

      if (!value || !navigator.clipboard) {
        button.textContent = "no disponible";
        return;
      }

      try {
        await navigator.clipboard.writeText(value);
        button.textContent = "copiado";
        window.setTimeout(() => {
          button.textContent = "copiar";
        }, 1600);
      } catch (error) {
        button.textContent = "error";
      }
    });
  });
})();
