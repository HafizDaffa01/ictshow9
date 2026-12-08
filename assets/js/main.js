/* Navbar: solid background after scrolling */
const nav = document.getElementById("mainNav");
const setNavState = () => nav.classList.toggle("scrolled", window.scrollY > 12);
setNavState();
window.addEventListener("scroll", setNavState, { passive: true });

/* Reveal sections on scroll */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* Close the mobile menu after choosing a section */
const menu = document.getElementById("navMenu");
menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    const collapse = bootstrap.Collapse.getInstance(menu);
    if (collapse && menu.classList.contains("show")) collapse.hide();
  });
});

/* Scroll progress bar */
const progress = document.getElementById("scrollProgress");
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
};
updateProgress();
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

/* Interactive simulator */
const sim = document.getElementById("simulator");
if (sim) {
  const btn = document.getElementById("simToggle");
  const lcd1 = document.getElementById("lcdLine1");
  const lcd2 = document.getElementById("lcdLine2");
  const valueEl = document.getElementById("sensorValue");
  const fillEl = document.getElementById("meterFill");
  const servoEl = document.getElementById("servoValue");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raining = false;
  let frame;

  const setValue = (value) => {
    valueEl.textContent = value;
    fillEl.style.width = (value / 1023) * 100 + "%";
  };

  const animateValue = (target) => {
    cancelAnimationFrame(frame);
    if (reduceMotion) {
      setValue(target);
      return;
    }
    const start = Number(valueEl.textContent);
    const startedAt = performance.now();
    const tick = (now) => {
      const p = Math.min((now - startedAt) / 900, 1);
      setValue(Math.round(start + (target - start) * p));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };

  const render = () => {
    sim.classList.toggle("is-raining", raining);
    lcd1.textContent = raining ? "HUJAN TERDETEKSI" : "CUACA CERAH";
    lcd2.textContent = raining ? "ATAP TERTUTUP" : "ATAP TERBUKA";
    servoEl.textContent = raining ? "90°" : "0°";
    btn.setAttribute("aria-pressed", String(raining));
    btn.innerHTML = raining
      ? '<i class="bi bi-sun" aria-hidden="true"></i> Keringkan sensor'
      : '<i class="bi bi-droplet" aria-hidden="true"></i> Teteskan air';
    animateValue(raining ? 180 : 820);
  };

  btn.addEventListener("click", () => {
    raining = !raining;
    render();
  });

  setValue(820);
}
