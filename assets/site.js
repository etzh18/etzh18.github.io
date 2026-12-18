// Ethan Zhao — small interactions: photo slider, chat-to-Cal.com, Cal.com embed loader.
(function () {
  var CAL_LINK = "ethan-zhao-crjsj7/let-s-chat";
  var CAL_URL = "https://cal.com/" + CAL_LINK;

  // ---- Cal.com embed (official loader snippet) ----
  (function (C, A, L) {
    var p = function (a, ar) { a.q.push(ar); };
    var d = C.document;
    C.Cal = C.Cal || function () {
      var cal = C.Cal, ar = arguments;
      if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
      if (ar[0] === L) {
        var api = function () { p(api, arguments); };
        var namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); }
        else p(cal, ar);
        return;
      }
      p(cal, ar);
    };
  })(window, "https://app.cal.com/embed/embed.js", "init");
  Cal("init", "chat", { origin: "https://cal.com" });
  Cal.ns.chat("ui", { hideEventTypeDetails: false, layout: "month_view", styles: { branding: { brandColor: "#000000" } } });

  // inline calendar, if a page has one
  var inline = document.getElementById("cal-inline");
  if (inline) {
    Cal.ns.chat("inline", { elementOrSelector: "#cal-inline", calLink: CAL_LINK, config: { layout: "month_view" } });
  }

  // Buttons are plain links to cal.com; when the embed has loaded, it opens the booking popup instead.
  document.querySelectorAll("[data-cal-link]").forEach(function (el) {
    el.setAttribute("data-cal-namespace", "chat");
    el.setAttribute("data-cal-config", '{"layout":"month_view"}');
    el.addEventListener("click", function (e) {
      if (window.customElements && customElements.get("cal-modal-box")) e.preventDefault();
    });
  });

  // ---- photo slider ----
  document.querySelectorAll(".photos").forEach(function (box) {
    var imgs = box.querySelectorAll(".slides img");
    var count = box.querySelector(".count");
    var i = 0, timer;
    function show(n) {
      imgs[i].classList.remove("on");
      i = (n + imgs.length) % imgs.length;
      var img = imgs[i];
      if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute("data-src"); }
      img.classList.add("on");
      if (count) count.textContent = (i + 1) + " / " + imgs.length;
      var next = imgs[(i + 1) % imgs.length];
      if (next.dataset.src) { next.src = next.dataset.src; next.removeAttribute("data-src"); }
    }
    function auto() { clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 4000); }
    box.querySelector(".prev").addEventListener("click", function () { show(i - 1); auto(); });
    box.querySelector(".next").addEventListener("click", function () { show(i + 1); auto(); });
    box.addEventListener("mouseenter", function () { clearInterval(timer); });
    box.addEventListener("mouseleave", auto);
    show(0); auto();
  });

  // ---- chat tile ----
  document.querySelectorAll(".chat").forEach(function (chat) {
    var thread = chat.querySelector(".thread");
    var replies = chat.querySelector(".reply-row");
    function add(cls, text) {
      var b = document.createElement("div");
      b.className = "bubble " + cls;
      b.textContent = text;
      thread.appendChild(b);
      thread.scrollTop = thread.scrollHeight;
      return b;
    }
    chat.querySelectorAll(".reply").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var kind = btn.dataset.kind;
        add("me", btn.textContent);
        replies.style.display = "none";
        setTimeout(function () {
          if (kind === "email") {
            add("them", "even better. my inbox is open 📬");
          } else {
            add("them", "bet. pick any time that works 📅");
          }
          setTimeout(function () {
            add("them", "talk soon ✨");
            replies.style.display = "";
          }, 900);
        }, 600);
      });
    });
  });
})();
