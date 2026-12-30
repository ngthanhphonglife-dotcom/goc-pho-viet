/* Nhật, Hàn, Pháp, Đức: thay chữ trong phần tiếng Anh theo window.GPV_T (tệp dich-<mã>.js). Khoá là câu tiếng Anh, thẻ HTML đổi thành {0}, {1}…
   Thiếu câu nào thì giữ tiếng Anh. Bản gốc được nhớ lại để đổi qua đổi lại. */
(function () {
  var BLOCK = "p,li,h1,h2,h3,h4,summary,td,th,dt,dd,figcaption,button,label,div,ul,ol,table,details,section,article,figure,main,nav,header", kept = [];
  function leaf(e, D) {
    if (!e.textContent.trim()) return;
    if (!e.classList.contains("en") && e.querySelector(".en")) { Array.prototype.forEach.call(e.querySelectorAll(".en"), function (c) { leaf(c, D); }); return; }
    if (e.querySelector(BLOCK)) { Array.prototype.forEach.call(e.children, function (c) { leaf(c, D); }); return; }
    var src = e.innerHTML.replace(/\s+/g, " ").trim(), tags = src.match(/<[^>]+>/g) || [], n = 0, k = src.replace(/<[^>]+>/g, function () { return "{" + n++ + "}"; }), v = D[k], num;
    if (v === undefined && (num = k.replace(/\{\d+\}/g, "").match(/\d[\d.]*/g))) { v = D[k.replace(/\{\d+\}|\d[\d.]*/g, function (x) { return x[0] === "{" ? x : "#"; })]; if (v !== undefined) v = v.replace(/#/g, function () { return num.shift(); }); }
    if (v === undefined) { if (window.GPV_MISS) window.GPV_MISS.push(k); return; }
    kept.push([e, e.innerHTML]); e.innerHTML = v.replace(/\{(\d+)\}/g, function (_, i) { return tags[+i] || ""; });
  }
  window.gpvT = function (s) { var D = window.GPV_T, l = document.documentElement.lang; return l !== "vi" && l !== "en" && D && D[s] || s; };
  window.gpvDich = function (l) {
    kept.forEach(function (x) { x[0].innerHTML = x[1]; }); kept = [];
    if (l === "vi" || l === "en" || !window.GPV_T) return;
    Array.prototype.forEach.call(document.querySelectorAll(".en"), function (e) { if (!e.parentElement.closest(".en")) leaf(e, window.GPV_T); });
  };
})();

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
        [["2.5%", "34px", ".1s"], ["47%", "50px", ".6s"], ["90%", "46px", ".3s"], ["96%", "30px", ".9s"]].forEach(function (p, i) {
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
    if (w && a && w.scrollWidth > w.clientWidth + 1) w.scrollLeft = 0;
  });

  // nút lên đầu trang (góc dưới phải), hiện khi đã cuộn xuống
  ready(function () {
    var vi = (document.documentElement.getAttribute("data-lang") || "vi") !== "en";
    var b = document.createElement("button");
    b.type = "button"; b.className = "totop"; b.hidden = true;
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V6M6 11.5 12 5.5l6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function label() { var en = document.documentElement.getAttribute("data-lang") === "en"; b.setAttribute("aria-label", en ? gpvT("Back to top") : "Lên đầu trang"); b.title = en ? gpvT("Back to top") : "Lên đầu trang"; }
    label();
    try { new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang", "lang", "class"] }); } catch (e) {}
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

/* ---------- Bố cục 29/12/2026: phim ngắn, xem ảnh lớn, chương hướng dẫn, bản cập nhật cũ ---------- */
(function () {
  function each(q, fn, r) { Array.prototype.forEach.call((r || document).querySelectorAll(q), fn); }
  function en() { return document.documentElement.getAttribute("data-lang") === "en"; }
  function two(vi, e) { return '<span class="vi">' + vi + '</span><span class="en">' + e + "</span>"; }
  function init() {
    // nút "Khác" trên menu
    each(".more", function (m) {
      var b = m.querySelector(".morebtn"); function set(o) { m.classList.toggle("open", o); b.setAttribute("aria-expanded", o ? "true" : "false"); }
      b.addEventListener("click", function () { set(!m.classList.contains("open")); });
      document.addEventListener("click", function (e) { if (!m.contains(e.target)) set(false); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    });

    // danh sách ngôn ngữ
    each(".langs", function (m) {
      var b = m.querySelector(".langbtn"); function set(o) { m.classList.toggle("open", o); b.setAttribute("aria-expanded", o ? "true" : "false"); }
      document.addEventListener("click", function (e) { if (b.contains(e.target)) set(!m.classList.contains("open")); else set(false); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    });

    // phim ngắn trong game: chỉ tải và chạy khi nhìn thấy; người xem chọn giảm chuyển động hoặc tiết kiệm dữ liệu thì chỉ hiện ảnh
    var still = false; try { still = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData); } catch (e) {}
    if (!still && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (l) { l.forEach(function (x) { var v = x.target; if (x.isIntersecting) { if (!v.src) v.src = v.getAttribute("data-src"); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (v.src) v.pause(); }); }, { rootMargin: "120px 0px", threshold: .15 });
      each("video[data-src]", function (v) { io.observe(v); });
    }

    // xem ảnh lớn: phím mũi tên, vuốt ngang, bấm ra ngoài để đóng
    var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
    if (shots.length && window.HTMLDialogElement) {
      var d = document.createElement("dialog"), at = 0, x0 = null; d.className = "lb";
      d.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="p">‹</button><button type="button" class="n">›</button><button type="button" class="x">×</button>';
      document.body.appendChild(d); var im = d.querySelector("img"), cp = d.querySelector("figcaption"), B = d.querySelectorAll("button");
      var go = function (i) { at = (i + shots.length) % shots.length; var s = shots[at]; im.src = s.getAttribute("data-full"); cp.innerHTML = s.parentNode.querySelector("figcaption").innerHTML; im.alt = cp.textContent; };
      var open = function (i) { B[0].setAttribute("aria-label", en() ? gpvT("Previous") : "Ảnh trước"); B[1].setAttribute("aria-label", en() ? gpvT("Next") : "Ảnh sau"); B[2].setAttribute("aria-label", en() ? gpvT("Close") : "Đóng"); go(i); d.showModal(); };
      shots.forEach(function (s, i) { s.addEventListener("click", function () { open(i); }); });
      B[0].onclick = function () { go(at - 1); }; B[1].onclick = function () { go(at + 1); }; B[2].onclick = function () { d.close(); };
      d.addEventListener("click", function (e) { if (e.target === d || e.target.tagName === "FIGURE") d.close(); });
      d.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") go(at - 1); if (e.key === "ArrowRight") go(at + 1); });
      d.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
      d.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 48) go(at + (dx < 0 ? 1 : -1)); });
    }

    // hướng dẫn: trên điện thoại mỗi chương gập lại; mục lục sáng ở chương đang đọc
    each("main.guide", function (g) {
      var secs = Array.prototype.slice.call(g.children).filter(function (s) { return s.tagName === "SECTION" && s.id; });
      function openSec(s, o) { s.classList.toggle("open", o); s.querySelector("h2").setAttribute("aria-expanded", o ? "true" : "false"); }
      secs.forEach(function (s, i) {
        var h = s.querySelector("h2"); s.classList.add("fold"); h.tabIndex = 0; openSec(s, i === 0);
        var tog = function () { if (matchMedia("(max-width: 699px)").matches) openSec(s, !s.classList.contains("open")); };
        h.addEventListener("click", tog); h.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } });
      });
      function openHash(id) { var s = id && document.getElementById(id); while (s && s.parentNode !== g) s = s.parentNode; if (s && s.classList.contains("fold")) openSec(s, true); }
      document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) openHash(a.getAttribute("href").slice(1)); }, true);
      if (location.hash) { openHash(decodeURIComponent(location.hash.slice(1))); }
      var links = {}; each('li a[href^="#"]', function (a) { links[a.getAttribute("href").slice(1)] = a; }, g.children[0]);
      if ("IntersectionObserver" in window) { var o = new IntersectionObserver(function (l) { l.forEach(function (x) { var a = links[x.target.id]; if (!x.isIntersecting || !a) return; Object.keys(links).forEach(function (k) { links[k].classList.toggle("on", links[k] === a); }); var ul = a.closest("ul"); if (ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.offsetLeft - ul.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" }); }); }, { rootMargin: "-20% 0px -70% 0px" }); secs.forEach(function (s) { o.observe(s); });
        window.addEventListener("scroll", function () { if (window.pageYOffset > 120) return; Object.keys(links).forEach(function (k, i) { links[k].classList.toggle("on", i === 0); }); var ul = g.children[0].querySelector("ul"); if (ul) ul.scrollLeft = 0; }, { passive: true }); }
    });

    // nhật ký: đánh dấu bản đang có, gập các bản cũ (giữ 3 bản đã phát hành gần nhất)
    each("#cap-nhat, #cap-nhat-en", function (s) {
      var rel = Array.prototype.filter.call(s.querySelectorAll(".ver"), function (v) { return !v.classList.contains("soon"); });
      if (rel[0]) rel[0].classList.add("now");
      if (rel.length < 5) return;
      var box = document.createElement("div"), b = document.createElement("button"); box.className = "older"; b.type = "button"; b.className = "btn alt oldbtn"; b.innerHTML = two("Xem " + (rel.length - 3) + " bản cũ hơn", "Show " + (rel.length - 3) + " older versions");
      s.appendChild(box); box.appendChild(b); rel.slice(3).forEach(function (v) { box.appendChild(v); }); b.addEventListener("click", function () { box.classList.add("open"); });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
