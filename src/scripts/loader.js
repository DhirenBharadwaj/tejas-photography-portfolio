(() => {
  const loader = document.querySelector(".loader");
  // no loader when coming back to the menu from another page
  if (location.hash === "#menu") return loader.remove();

  history.scrollRestoration = "manual";
  scrollTo(0, 0);

  const count = loader.querySelector("span");
  const bar = loader.querySelector("i");
  const duration = 1800; // counting time
  const opening = 1100; // reveal time
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let loaded = false;
  let start;
  let doneAt;

  const images = [IMAGES.day, IMAGES.night].map((src) => {
    const img = new Image();
    img.src = src;
    return img.decode().catch(() => {});
  });
  Promise.all([...images, document.fonts.ready]).then(() => (loaded = true));
  setTimeout(() => (loaded = true), 6000);

  // the liquid hole trails the cursor, like on the landing page
  const target = { x: innerWidth / 2, y: innerHeight / 2 };
  const head = { ...target };
  const tail = { ...target };
  let moved = false;
  const move = (e) => {
    target.x = e.clientX;
    target.y = e.clientY;
    moved = true;
  };
  addEventListener("pointermove", move);
  addEventListener("pointerdown", move);

  function hole(radius, t) {
    const dx = tail.x - head.x;
    const dy = tail.y - head.y;
    const angle = Math.atan2(dy, dx);
    const stretch = Math.min(Math.hypot(dx, dy), radius);
    const wobble = still ? 0 : Math.min(radius, 260);
    let d = "";
    for (let k = 0; k < 90; k++) {
      const a = (k / 90) * Math.PI * 2;
      const r =
        radius +
        wobble * (0.09 * Math.sin(3 * a + t * 3) + 0.06 * Math.sin(5 * a - t * 4)) +
        stretch * Math.max(0, Math.cos(a - angle)) ** 4;
      d += `${k ? "L" : "M"}${head.x + Math.cos(a) * r} ${head.y + Math.sin(a) * r}`;
    }
    return d + "Z";
  }

  function frame(now) {
    start ??= now;
    head.x += (target.x - head.x) * 0.14;
    head.y += (target.y - head.y) * 0.14;
    tail.x += (head.x - tail.x) * 0.08;
    tail.y += (head.y - tail.y) * 0.08;

    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const n = Math.max(1, Math.min(Math.round(eased * 100), loaded ? 100 : 99));
    count.textContent = n;
    bar.style.scale = `${n / 100} 1`;
    if (n === 100) doneAt ??= now + 200;

    let radius = moved ? Math.max(70, Math.min(innerWidth * 0.1, innerHeight * 0.2)) : 0;
    const open = doneAt ? Math.max(0, (now - doneAt) / opening) : 0;
    if (open > 0) {
      loader.classList.add("done");
      const full = Math.hypot(innerWidth, innerHeight) * 1.2;
      radius += (full - radius) * Math.min(open, 1) ** 3;
    }
    if (open >= 1) return loader.remove();

    if (radius) {
      const box = `M0 0H${innerWidth}V${innerHeight}H0Z`;
      loader.style.clipPath = `path(evenodd, "${box}${hole(radius, now / 1000)}")`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
