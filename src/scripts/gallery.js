(() => {
  const grid = document.querySelector(".bento");
  const shade = document.createElement("div");
  shade.className = "shade";
  grid.append(shade);

  let mouse;
  function update() {
    if (!mouse) return;
    const box = grid.getBoundingClientRect();
    shade.style.setProperty("--x", mouse.x - box.left + "px");
    shade.style.setProperty("--y", mouse.y - box.top + "px");
  }

  grid.addEventListener("pointermove", (e) => {
    mouse = { x: e.clientX, y: e.clientY };
    update();
  });
  // keep the circle under the cursor while scrolling
  addEventListener("scroll", update, { passive: true });
})();
