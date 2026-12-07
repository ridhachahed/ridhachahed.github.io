/* Click a post image to open it full screen; arrows, swipe or keys move between images. */
(function () {
  var imgs = Array.prototype.slice.call(document.querySelectorAll(".post img"));
  if (!imgs.length) return;

  var box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML =
    '<button class="lb-btn lb-close" aria-label="Close">×</button>' +
    '<button class="lb-btn lb-prev" aria-label="Previous image">‹</button>' +
    '<img class="lb-img" alt="">' +
    '<button class="lb-btn lb-next" aria-label="Next image">›</button>' +
    '<div class="lb-caption"></div>';
  document.body.appendChild(box);

  var big = box.querySelector(".lb-img");
  var caption = box.querySelector(".lb-caption");
  var index = 0;
  var lastFocus = null;

  function show(i) {
    index = (i + imgs.length) % imgs.length;
    var src = imgs[index];
    big.src = src.currentSrc || src.src;
    big.alt = src.alt || "";
    big.style.transform = "";
    caption.textContent = (src.alt ? src.alt + " · " : "") + (index + 1) + " / " + imgs.length;
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.classList.add("open");
    document.documentElement.style.overflow = "hidden";
    box.querySelector(".lb-close").focus();
  }
  function close() {
    box.classList.remove("open");
    document.documentElement.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  imgs.forEach(function (img, i) {
    img.classList.add("zoomable");
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.addEventListener("click", function () { open(i); });
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
    });
  });

  if (imgs.length < 2) box.classList.add("single");

  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", function (e) { e.stopPropagation(); show(index - 1); });
  box.querySelector(".lb-next").addEventListener("click", function (e) { e.stopPropagation(); show(index + 1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });

  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
  });

  /* Swipe: follow the finger, then switch image or close on release. */
  var startX = 0, startY = 0, dx = 0, dy = 0, tracking = false;
  box.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { tracking = false; return; }
    tracking = true;
    startX = e.touches[0].clientX; startY = e.touches[0].clientY; dx = dy = 0;
  }, { passive: true });
  box.addEventListener("touchmove", function (e) {
    if (!tracking) return;
    dx = e.touches[0].clientX - startX;
    dy = e.touches[0].clientY - startY;
    if (Math.abs(dx) > Math.abs(dy)) big.style.transform = "translateX(" + dx + "px)";
  }, { passive: true });
  box.addEventListener("touchend", function () {
    if (!tracking) return;
    tracking = false;
    big.style.transform = "";
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
  });
})();
