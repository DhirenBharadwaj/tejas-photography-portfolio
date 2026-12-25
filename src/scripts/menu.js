const follower = document.querySelector(".follower");
const wipe = document.querySelector(".wipe");
const target = { x: 0, y: 0 };
const blob = { x: 0, y: 0 };
let movedAt = -1e9;

addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  // start under the cursor if the blob had faded out
  if (!follower.classList.contains("on")) {
    blob.x = e.clientX;
    blob.y = e.clientY;
  }
  target.x = e.clientX;
  target.y = e.clientY;
  movedAt = performance.now();
});

function follow() {
  // lower number = more delay
  blob.x += (target.x - blob.x) * 0.09;
  blob.y += (target.y - blob.y) * 0.09;
  follower.style.translate = `${blob.x - 27}px ${blob.y - 27}px`;
  const open = document.body.classList.contains("open");
  follower.classList.toggle("on", open && performance.now() - movedAt < 600);
  requestAnimationFrame(follow);
}
follow();

document.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", (e) => {
    // links to a section on this page: close the menu and scroll there
    const hash = link.getAttribute("href");
    if (hash.startsWith("#")) {
      e.preventDefault();
      set(false);
      document.querySelector(hash).scrollIntoView({ behavior: still ? "auto" : "smooth" });
      return;
    }
    if (e.ctrlKey || e.metaKey || e.shiftKey || still) return;
    e.preventDefault();
    // grow out of the blob; fall back to the click or link if it's hidden
    const box = link.getBoundingClientRect();
    const visible = follower.classList.contains("on");
    const x = visible ? blob.x : e.detail ? e.clientX : box.left + box.width / 2;
    const y = visible ? blob.y : e.detail ? e.clientY : box.top + box.height / 2;
    follower.style.visibility = "hidden";
    wipe.classList.add("go");
    wipe
      .animate(
        [
          { clipPath: `circle(27px at ${x}px ${y}px)` },
          { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` },
        ],
        { duration: 800, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "forwards" },
      )
      .finished.then(() => (location.href = link.href));
  });
});

// reset if the browser's Back button restores this page
addEventListener("pageshow", () => {
  wipe.getAnimations().forEach((a) => a.cancel());
  wipe.classList.remove("go");
  follower.style.visibility = "";
});

// the BACK button on other pages returns to the open menu
if (location.hash === "#menu") set(true);
