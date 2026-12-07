/* Мануал: навігація, зміст сторінки, тема, копіювання коду, чек-листи, прогрес. Без зовнішніх бібліотек. */
(function () {
  "use strict";

  var PAGES = [
    { file: "index.html",              num: "",   title: "Головна", group: "Старт" },
    { file: "claude.html",             num: "AI", title: "Claude — твій напарник", group: "Старт" },
    { file: "00-spawn.html",           num: "0",  title: "Спавн: підготовка", group: "Рівні" },
    { file: "01-commands.html",        num: "1",  title: "Чат-маг: команди", group: "Рівні" },
    { file: "02-command-blocks.html",  num: "2",  title: "Інженер: командні блоки", group: "Рівні" },
    { file: "03-datapack.html",        num: "3",  title: "Пакувальник: перший датапак", group: "Рівні" },
    { file: "04-arena.html",           num: "4",  title: "Арена: міні-гра «Хвилі»", group: "Рівні" },
    { file: "05-recipes.html",         num: "5",  title: "Алхімік: рецепти й досягнення", group: "Рівні" },
    { file: "06-mod.html",             num: "6",  title: "Модер: мод на Fabric", group: "Рівні" },
    { file: "07-release.html",         num: "7",  title: "Реліз: твоя річ у чужих світах", group: "Рівні" },
    { file: "stuck.html",              num: "?",  title: "Якщо застряг", group: "Довідка" },
    { file: "achievements.html",       num: "★",  title: "Журнал досягнень", group: "Довідка" },
    { file: "bedrock.html",            num: "B",  title: "Якщо граєш у Bedrock", group: "Довідка" },
    { file: "glossary.html",           num: "Aa", title: "Словник", group: "Довідка" }
  ];

  function store(key, val) {
    try {
      if (val === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) { return null; }
    return null;
  }

  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var idx = 0;
  PAGES.forEach(function (p, i) { if (p.file === here) idx = i; });

  // ---------- тема ----------
  var savedTheme = store("theme");
  if (savedTheme === "light" || savedTheme === "dark") document.documentElement.setAttribute("data-theme", savedTheme);
  function currentTheme() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  document.addEventListener("DOMContentLoaded", function () {
    // ---------- бокове меню ----------
    var side = document.getElementById("sidebar");
    if (side) {
      var html = '<a class="brand" href="index.html"><span class="brand-mark">' +
        '<svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="8" fill="#8a5a35"/>' +
        '<rect width="36" height="12" rx="4" fill="#4f9a3a"/><rect y="8" width="36" height="5" fill="#4f9a3a"/>' +
        '<rect x="6" y="18" width="5" height="5" fill="#6d4426"/><rect x="22" y="24" width="5" height="5" fill="#6d4426"/>' +
        '<rect x="14" y="13" width="5" height="4" fill="#4f9a3a"/></svg></span>' +
        '<span class="brand-text">Від гравця до моддера<small>Minecraft · датапаки · Fabric · Claude</small></span></a>';
      var group = "";
      html += '<nav class="nav" aria-label="Розділи">';
      PAGES.forEach(function (p, i) {
        if (p.group !== group) { group = p.group; html += '<div class="nav-group">' + group + "</div>"; }
        html += '<a href="' + p.file + '"' + (i === idx ? ' class="active" aria-current="page"' : "") + '>' +
          '<span class="num">' + p.num + "</span><span>" + p.title + "</span></a>";
        if (i === idx) html += '<ul class="toc" id="page-toc"></ul>';
      });
      html += "</nav>";
      html += '<div class="sidebar-tools"><button class="btn" id="theme-btn" type="button"></button>' +
        '<button class="btn" type="button" onclick="window.print()">Друк / PDF</button></div>';
      side.innerHTML = html;

      // зміст поточної сторінки з h2
      var toc = document.getElementById("page-toc");
      var heads = document.querySelectorAll(".main h2[id]");
      if (toc && heads.length) {
        heads.forEach(function (h) {
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = "#" + h.id;
          a.textContent = h.getAttribute("data-short") || h.textContent;
          a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
          li.appendChild(a); toc.appendChild(li);
        });
      } else if (toc) { toc.remove(); }
    }

    var themeBtn = document.getElementById("theme-btn");
    function paintThemeBtn() { if (themeBtn) themeBtn.textContent = currentTheme() === "dark" ? "☀ Світла тема" : "☾ Темна тема"; }
    if (themeBtn) {
      paintThemeBtn();
      themeBtn.addEventListener("click", function () {
        var next = currentTheme() === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        store("theme", next);
        paintThemeBtn();
      });
    }

    // ---------- мобільне меню ----------
    var menuBtn = document.querySelector(".menu-btn");
    if (menuBtn) menuBtn.addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
    document.addEventListener("click", function (e) {
      if (!document.body.classList.contains("nav-open")) return;
      if (side && !side.contains(e.target) && e.target !== menuBtn) document.body.classList.remove("nav-open");
    });

    // ---------- пейджер ----------
    var pager = document.getElementById("pager");
    if (pager) {
      var prev = PAGES[idx - 1], next = PAGES[idx + 1], ph = "";
      ph += prev ? '<a class="prev" href="' + prev.file + '"><small>← Попередній</small>' + prev.title + "</a>" : "<span></span>";
      ph += next ? '<a class="next" href="' + next.file + '"><small>Наступний →</small>' + next.title + "</a>" : "<span></span>";
      pager.innerHTML = ph;
    }

    // ---------- кнопка «Копіювати» ----------
    document.querySelectorAll("pre").forEach(function (pre) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "copy-btn"; b.textContent = "Копіювати";
      b.addEventListener("click", function () {
        var text = (pre.querySelector("code") || pre).innerText;
        var done = function () { b.textContent = "Скопійовано ✓"; setTimeout(function () { b.textContent = "Копіювати"; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
        } else { fallback(text); done(); }
      });
      pre.appendChild(b);
    });
    function fallback(text) {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) { /* ignore */ }
      ta.remove();
    }

    // ---------- чек-листи зі збереженням стану ----------
    document.querySelectorAll(".checklist input[type=checkbox][data-key], .ach input[type=checkbox][data-key]").forEach(function (cb) {
      var key = "chk:" + here + ":" + cb.getAttribute("data-key");
      if (store(key) === "1") cb.checked = true;
      cb.addEventListener("change", function () { store(key, cb.checked ? "1" : "0"); });
    });
    // ---------- прогрес рівнів (сторінка досягнень і головна) ----------
    document.querySelectorAll("[data-progress]").forEach(function (row) {
      var page = row.getAttribute("data-progress"), total = parseInt(row.getAttribute("data-total"), 10) || 1, done = 0;
      try {
        for (var i = 0; i < window.localStorage.length; i++) {
          var k = window.localStorage.key(i);
          if (k.indexOf("chk:" + page + ":") === 0 && window.localStorage.getItem(k) === "1") done++;
        }
      } catch (e) { /* сховище недоступне */ }
      var bar = row.querySelector(".progress > i"), num = row.querySelector(".pnum");
      if (bar) bar.style.width = Math.min(100, Math.round(done / total * 100)) + "%";
      if (num) num.textContent = Math.min(done, total) + "/" + total;
    });
  });
})();
