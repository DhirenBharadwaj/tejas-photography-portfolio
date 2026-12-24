(() => {
  const loader = document.querySelector(".loader");
  // no loader when coming back to the menu from another page
  if (location.hash === "#menu") return loader.remove();

  const count = loader.querySelector("span");
  const bar = loader.querySelector("i");
  const duration = 1800; // milliseconds
  let loaded = false;
  let start;

  // blob that trails the cursor while loading
  const dot = document.createElement("div");
  dot.className = "loader-blob";
  loader.append(dot);
  const target = { x: innerWidth / 2, y: innerHeight / 2 };
  const pos = { ...target };
  const move = (e) => {
    target.x = e.clientX;
    target.y = e.clientY;
  };
  addEventListener("pointermove", move);
  addEventListener("pointerdown", move);
  (function follow() {
    if (!loader.isConnected || loader.classList.contains("done")) return;
    pos.x += (target.x - pos.x) * 0.09;
    pos.y += (target.y - pos.y) * 0.09;
    dot.style.translate = `${pos.x - 35}px ${pos.y - 35}px`;
    requestAnimationFrame(follow);
  })();

  function reveal() {
    loader.style.setProperty("--x", pos.x + "px");
    loader.style.setProperty("--y", pos.y + "px");
    loader.classList.add("done");
    // blue rings spreading from the blob
    for (let i = 0; i < 3; i++) {
      const ring = document.createElement("div");
      ring.className = "ring";
      ring.style.left = pos.x + "px";
      ring.style.top = pos.y + "px";
      ring.style.animationDelay = i * 0.14 + "s";
      ring.onanimationend = () => ring.remove();
      document.body.append(ring);
    }
    // bend the photo underneath too (these variables live in script.js)
    rx = pos.x;
    ry = pos.y;
    rip = performance.now();
    setTimeout(() => {
      const r = btn.getBoundingClientRect();
      rx = r.left + r.width / 2;
      ry = r.top + r.height / 2;
    }, 1700);
    setTimeout(() => loader.remove(), 1300);
  }

  const images = [IMAGES.day, IMAGES.night].map((src) => {
    const img = new Image();
    img.src = src;
    return img.decode().catch(() => {});
  });
  Promise.all([...images, document.fonts.ready]).then(() => (loaded = true));
  // never leave visitors stuck on a slow connection
  setTimeout(() => (loaded = true), 6000);

  function tick(now) {
    start ??= now;
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    // hold at 99 until everything is ready
    const n = Math.max(1, Math.min(Math.round(eased * 100), loaded ? 100 : 99));
    count.textContent = n;
    bar.style.scale = `${n / 100} 1`;
    if (n < 100) return requestAnimationFrame(tick);
    setTimeout(reveal, 200);
  }
  requestAnimationFrame(tick);
})();
