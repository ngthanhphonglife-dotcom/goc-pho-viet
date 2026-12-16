/* Giao diện trang giới thiệu đổi theo mùa và ngày lễ (theo ngày của người xem). Không gọi mạng.
   Xem thử: thêm ?theme=tet | trungthu | noel | newyear | quockhanh | 30-4  hoặc ?season=xuan | ha | thu | dong vào địa chỉ trang. */
(function () {
  var doc = document.documentElement, q = {};
  try { location.search.slice(1).split("&").forEach(function (p) { var a = p.split("="); q[a[0]] = decodeURIComponent(a[1] || ""); }); } catch (e) {}
  var now = new Date(), m = now.getMonth() + 1, d = now.getDate();
  // Âm lịch (ước lượng bằng lịch âm của trình duyệt; có thể lệch 1 ngày ở vài năm hiếm gặp)
  function lunar() {
    try {
      var parts = new Intl.DateTimeFormat("en-u-ca-chinese", { month: "numeric", day: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).formatToParts(now), o = {};
      parts.forEach(function (p) { o[p.type] = parseInt(p.value, 10); });
      return o.month && o.day ? { m: o.month, d: o.day } : null;
    } catch (e) { return null; }
  }
  var season = m >= 2 && m <= 4 ? "xuan" : m >= 5 && m <= 7 ? "ha" : m >= 8 && m <= 10 ? "thu" : "dong";
  var holiday = "";
  var L = lunar();
  if (L && ((L.m === 12 && L.d >= 20) || (L.m === 1 && L.d <= 10))) holiday = "tet";
  else if ((m === 12 && d >= 20 && d <= 26)) holiday = "noel";
  else if ((m === 12 && d >= 30) || (m === 1 && d <= 2)) holiday = "newyear";
  else if (L && L.m === 8 && L.d >= 10 && L.d <= 16) holiday = "trungthu";
  else if ((m === 8 && d >= 29) || (m === 9 && d <= 3)) holiday = "quockhanh";
  else if ((m === 4 && d >= 28) || (m === 5 && d <= 2)) holiday = "30-4";
  if (q.season && /^(xuan|ha|thu|dong)$/.test(q.season)) season = q.season;
  if (q.theme !== undefined) holiday = /^(tet|trungthu|noel|newyear|quockhanh|30-4)$/.test(q.theme) ? q.theme : "";
  doc.setAttribute("data-season", season);
  if (holiday) doc.setAttribute("data-holiday", holiday);

  var GREET = {
    tet: ["🏮 Chúc mừng năm mới! Tết Nguyên Đán an khang, thịnh vượng.", "🏮 Happy Lunar New Year! Wishing you health and prosperity."],
    trungthu: ["🥮 Vui Tết Trung Thu! Trăng rằm sáng, phố vui đèn lồng.", "🥮 Happy Mid-Autumn Festival! Bright moon, lantern-lit streets."],
    noel: ["🎄 Giáng sinh an lành!", "🎄 Merry Christmas!"],
    newyear: ["🎆 Chúc mừng năm mới! Một năm nhiều niềm vui.", "🎆 Happy New Year! Wishing you a joyful year."],
    quockhanh: ["⭐ Mừng Quốc khánh 2/9!", "⭐ Happy National Day (September 2)!"],
    "30-4": ["⭐ Mừng ngày 30/4 và 1/5!", "⭐ Happy April 30 and May 1 holidays!"]
  };
  var SEASON_PARTS = { xuan: ["petal", 16], ha: ["petal", 10], thu: ["leaf", 14], dong: ["snow", 18] };
  var HOL_PARTS = { tet: ["petal", 22], trungthu: ["spark", 22], noel: ["snow", 40], newyear: ["conf", 34], quockhanh: ["conf", 24], "30-4": ["conf", 24] };

  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var nav = document.querySelector(".nav"), heroes = document.querySelectorAll(".hero");
    if (holiday && nav && GREET[holiday]) {
      var s = document.createElement("div"); s.className = "holiday-strip";
      s.innerHTML = '<span class="vi">' + GREET[holiday][0] + '</span><span class="en">' + GREET[holiday][1] + "</span>";
      nav.parentNode.insertBefore(s, nav.nextSibling);
    }
    if (heroes.length && (holiday === "tet" || holiday === "trungthu")) {
      Array.prototype.forEach.call(heroes, function (hero) {
        [["7%", "34px", ".1s"], ["19%", "54px", ".6s"], ["81%", "50px", ".3s"], ["93%", "32px", ".9s"]].forEach(function (p, i) {
          var l = document.createElement("div"); l.className = "lantern " + (holiday === "tet" ? "lt-red" : i % 2 ? "lt-star" : "lt-gold");
          l.style.left = p[0]; l.style.setProperty("--len", p[1]); l.style.animationDelay = p[2]; l.setAttribute("aria-hidden", "true");
          l.innerHTML = "<i></i><b></b>"; hero.appendChild(l);
        });
      });
    }
    if (holiday === "trungthu" || holiday === "newyear") Array.prototype.forEach.call(heroes, function (hero) { var st = document.createElement("div"); st.className = "stars"; st.setAttribute("aria-hidden", "true"); hero.appendChild(st); });
    var reduce = false; try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce) return;
    var cfg = HOL_PARTS[holiday] || SEASON_PARTS[season], fx = document.createElement("div"), few = window.innerWidth < 600 ? 0.55 : 1;
    fx.className = "fx"; fx.setAttribute("aria-hidden", "true");
    for (var i = 0; i < Math.round(cfg[1] * few); i++) {
      var e = document.createElement("span"), t = cfg[0];
      e.className = "pt " + t + " c" + (i % 4);
      e.style.left = Math.round(Math.random() * 100) + "%";
      e.style.setProperty("--dur", (9 + Math.random() * 9).toFixed(1) + "s");
      e.style.setProperty("--dx", Math.round((Math.random() - .5) * 140) + "px");
      e.style.setProperty("--sz", (0.7 + Math.random() * 0.9).toFixed(2));
      e.style.animationDelay = "-" + (Math.random() * 16).toFixed(1) + "s";
      fx.appendChild(e);
    }
    if (season === "ha" && !holiday) for (var r = 0; r < 12; r++) {
      var w = document.createElement("span"); w.className = "pt rain"; w.style.left = Math.round(Math.random() * 100) + "%";
      w.style.setProperty("--dur", (1.1 + Math.random() * .9).toFixed(2) + "s"); w.style.animationDelay = "-" + (Math.random() * 2).toFixed(1) + "s"; fx.appendChild(w);
    }
    document.body.appendChild(fx);
  });

  // điện thoại: đưa mục đang xem vào giữa thanh menu cuộn ngang
  ready(function () {
    var w = document.querySelector(".nav .wrap"), a = w && w.querySelector("a.l.on");
    if (w && a && w.scrollWidth > w.clientWidth + 1) w.scrollLeft = Math.max(0, a.offsetLeft - (w.clientWidth - a.offsetWidth) / 2);
  });

  // nút lên đầu trang (góc dưới phải), hiện khi đã cuộn xuống
  ready(function () {
    var vi = (document.documentElement.getAttribute("data-lang") || "vi") !== "en";
    var b = document.createElement("button");
    b.type = "button"; b.className = "totop"; b.hidden = true;
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V6M6 11.5 12 5.5l6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function label() { var en = document.documentElement.getAttribute("data-lang") === "en"; b.setAttribute("aria-label", en ? "Back to top" : "Lên đầu trang"); b.title = en ? "Back to top" : "Lên đầu trang"; }
    label();
    try { new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] }); } catch (e) {}
    var shown = false, tick = false;
    function upd() { tick = false; var on = (window.pageYOffset || document.documentElement.scrollTop) > 600; if (on !== shown) { shown = on; if (on) b.hidden = false; requestAnimationFrame(function () { b.classList.toggle("on", on); }); if (!on) setTimeout(function () { if (!shown) b.hidden = true; }, 250); } }
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    b.addEventListener("click", function () {
      var reduce = false; try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    document.body.appendChild(b); upd();
  });
})();

/* Menu điện thoại: nút Menu mở / đóng danh sách trang (không kéo ngang). */
(function () {
  function init() {
    var nav = document.querySelector(".nav"), btn = nav && nav.querySelector(".navbtn");
    if (!btn) return;
    function set(open) { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
    btn.addEventListener("click", function () { set(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    document.addEventListener("click", function (e) { if (!nav.contains(e.target)) set(false); });
    nav.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
