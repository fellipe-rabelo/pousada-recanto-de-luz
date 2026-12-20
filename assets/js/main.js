(() => {
  "use strict";
  const CFG = window.RECANTO || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- WhatsApp ---------- */
  const phone = String(CFG.whatsapp || "").replace(/\D/g, "");
  const hasPhone = /^[1-9]\d{9,14}$/.test(phone);
  const waLink = (msg) => `https://wa.me/${phone}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;

  $("#ano").textContent = new Date().getFullYear();

  /* ---------- cabeçalho ---------- */
  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- menu móvel ---------- */
  const menu = $("#menu");
  const toggle = $(".menu-toggle");
  const openMenu = () => {
    menu.inert = false;
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    $(".menu-close", menu).focus();
  };
  const closeMenu = (refocus = true) => {
    menu.classList.remove("is-open");
    menu.inert = true;
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (refocus) toggle.focus();
  };
  toggle.addEventListener("click", openMenu);
  $(".menu-close", menu).addEventListener("click", () => closeMenu());
  $$("a", menu).forEach((a) => a.addEventListener("click", () => closeMenu(false)));
  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") return closeMenu();
    if (e.key !== "Tab") return;
    const f = $$("a, button", menu);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  matchMedia("(min-width: 60.01em)").addEventListener("change", (m) => { if (m.matches && menu.classList.contains("is-open")) closeMenu(false); });

  /* ---------- seção ativa no menu ---------- */
  const navLinks = $$(".nav a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => {
          if (a.getAttribute("href") === "#" + en.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- revelação ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduced.matches) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else revealEls.forEach((el) => el.classList.add("is-in"));

  /* ---------- vídeo de abertura ---------- */
  const hv = $("#hero-video");
  const hvBtn = $("#hero-toggle");
  const saveDataHero = navigator.connection && navigator.connection.saveData;
  if (hv && !reduced.matches && !saveDataHero) {
    const mobile = matchMedia("(max-width: 40em), (orientation: portrait) and (max-width: 64em)").matches;
    hv.src = mobile ? hv.dataset.srcMobile : hv.dataset.srcDesktop;
    let heroPaused = false;
    const setHeroBtn = (playing) => {
      hvBtn.setAttribute("aria-pressed", String(!playing));
      $("use", hvBtn).setAttribute("href", playing ? "#i-pause" : "#i-play");
      $(".sr-only", hvBtn).textContent = playing ? "Pausar o vídeo de abertura" : "Reproduzir o vídeo de abertura";
    };
    hv.addEventListener("playing", () => { hv.classList.add("is-playing"); hvBtn.hidden = false; setHeroBtn(true); });
    hv.addEventListener("pause", () => setHeroBtn(false));
    hvBtn.addEventListener("click", () => {
      if (hv.paused) { heroPaused = false; hv.play().catch(() => {}); } else { heroPaused = true; hv.pause(); }
    });
    const startHero = () => hv.play().catch(() => {});
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting && !heroPaused) startHero();
        else if (!en.isIntersecting && !hv.paused) hv.pause();
      }, { threshold: 0.2 }).observe(hv.closest(".hero"));
    } else startHero();
  }

  /* ---------- vídeos de ambiente (carregam perto da tela, pausam fora dela) ---------- */
  const ambient = $$("video[data-src]");
  if (ambient.length && !reduced.matches && !saveDataHero && "IntersectionObserver" in window) {
    const aio = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.addEventListener("playing", () => v.classList.add("is-playing"), { once: true }); }
        v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    }), { rootMargin: "200px 0px", threshold: 0.05 });
    ambient.forEach((v) => aio.observe(v));
  }

  /* ---------- vídeo ---------- */
  const film = $("#film");
  const filmBtn = $("#film-toggle");
  const bar = $("#film-progress");
  const icon = $("#film-icon");
  let userPaused = false;
  const setBtn = (playing) => {
    filmBtn.setAttribute("aria-pressed", String(playing));
    $("span", filmBtn).textContent = playing ? "Pausar o voo" : "Reproduzir o voo";
    icon.setAttribute("d", playing ? "M4 2.5h3v11H4zM9 2.5h3v11H9z" : "M4 2.5v11l9-5.5z");
  };
  const play = () => film.play().catch(() => setBtn(false));
  film.addEventListener("play", () => setBtn(true));
  film.addEventListener("pause", () => setBtn(false));
  film.addEventListener("timeupdate", () => {
    if (film.duration) bar.style.width = (film.currentTime / film.duration) * 100 + "%";
  });
  filmBtn.addEventListener("click", () => {
    if (film.paused) { userPaused = false; play(); } else { userPaused = true; film.pause(); }
  });
  const saveData = navigator.connection && navigator.connection.saveData;
  if ("IntersectionObserver" in window && !reduced.matches && !saveData) {
    new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting && !userPaused) play();
      else if (!en.isIntersecting && !film.paused) film.pause();
    }), { threshold: 0.45 }).observe(film);
  }

  /* ---------- galeria ---------- */
  const track = $("#track");
  const items = $$("figure", track);
  const [btnPrev, btnNext] = $$(".gallery-ctrl button");
  const padLeft = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const currentIndex = () => {
    const x = track.scrollLeft;
    let best = 0, d = Infinity;
    items.forEach((el, i) => { const k = Math.abs(el.offsetLeft - padLeft() - x); if (k < d) { d = k; best = i; } });
    return best;
  };
  const goTo = (i) => {
    i = Math.max(0, Math.min(items.length - 1, i));
    track.scrollTo({ left: items[i].offsetLeft - padLeft(), behavior: reduced.matches ? "auto" : "smooth" });
  };
  const dots = $("#dots"), count = $("#count");
  dots.innerHTML = items.map(() => "<i></i>").join("");
  const dotEls = $$("i", dots);
  const pad2 = (n) => String(n).padStart(2, "0");
  const updateDots = () => {
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
    const i = atEnd ? items.length - 1 : currentIndex();
    dotEls.forEach((d, k) => d.classList.toggle("on", k === i));
    count.textContent = `${pad2(i + 1)} / ${pad2(items.length)}`;
  };
  let dotRaf = 0;
  track.addEventListener("scroll", () => { cancelAnimationFrame(dotRaf); dotRaf = requestAnimationFrame(updateDots); }, { passive: true });
  updateDots();
  const updateCtrl = () => {
    btnPrev.disabled = track.scrollLeft <= 4;
    btnNext.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
  };
  [btnPrev, btnNext].forEach((b) => b.addEventListener("click", () => goTo(currentIndex() + Number(b.dataset.dir))));
  track.addEventListener("scroll", updateCtrl, { passive: true });
  addEventListener("resize", updateCtrl);
  updateCtrl();
  track.addEventListener("keydown", (e) => {
    if (e.target !== track) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(currentIndex() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(currentIndex() - 1); }
  });

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbCap = $("#lb-cap");
  const links = $$("a[data-lb]", track);
  let lbIndex = 0, opener = null;
  const showPhoto = (i) => {
    lbIndex = (i + links.length) % links.length;
    const a = links[lbIndex];
    lbImg.src = a.getAttribute("href");
    lbImg.alt = $("img", a).alt;
    lbCap.textContent = `${$("figcaption", a.parentElement).textContent} (${lbIndex + 1} de ${links.length})`;
  };
  if (typeof lb.showModal === "function") {
    links.forEach((a, i) => {
      a.setAttribute("aria-label", "Ampliar foto: " + $("img", a).alt);
      a.addEventListener("click", (e) => {
        e.preventDefault();
        opener = a;
        showPhoto(i);
        lb.showModal();
        $("[data-lb-close]", lb).focus();
      });
    });
    $("[data-lb-close]", lb).addEventListener("click", () => lb.close());
    $$("[data-lb-step]", lb).forEach((b) => b.addEventListener("click", () => showPhoto(lbIndex + Number(b.dataset.lbStep))));
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") showPhoto(lbIndex + 1);
      if (e.key === "ArrowLeft") showPhoto(lbIndex - 1);
    });
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "FIGURE") lb.close(); });
    lb.addEventListener("close", () => { lbImg.removeAttribute("src"); opener && opener.focus(); });
  }

  /* ---------- contatos ---------- */
  const contatos = $("#contatos");
  if (CFG.endereco || hasPhone) contatos.textContent = "";
  const addContact = (label, href) => {
    const li = document.createElement("li");
    const el = document.createElement(href ? "a" : "span");
    el.textContent = label;
    if (href) { el.href = href; if (/^https?:/.test(href)) { el.target = "_blank"; el.rel = "noopener"; } }
    li.appendChild(el);
    contatos.appendChild(li);
  };
  if (CFG.endereco) addContact(CFG.endereco);
  if (/^https:\/\//.test(CFG.mapa || "")) addContact("Como chegar", CFG.mapa);
  if (hasPhone) addContact("WhatsApp " + (CFG.whatsappExibicao || ""), waLink("Olá! Vim pelo site da Pousada Recanto de Luz."));
  if (/^https:\/\//.test(CFG.instagram || "")) addContact("Instagram", CFG.instagram);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CFG.email || "")) addContact(CFG.email, "mailto:" + CFG.email);

  const hdrWa = $("#hdr-wa");
  if (hasPhone) { hdrWa.href = waLink("Olá! Vim pelo site da Pousada Recanto de Luz."); hdrWa.target = "_blank"; hdrWa.rel = "noopener"; }
  else hdrWa.remove();
  const waFloat = $("#wa-float");
  if (hasPhone) {
    waFloat.hidden = false;
    waFloat.href = waLink("Olá! Vim pelo site da Pousada Recanto de Luz.");
    const hero = $(".hero");
    const form = $("#consulta");
    let pastHero = false, atForm = false;
    const sync = () => waFloat.classList.toggle("is-visible", pastHero && !atForm);
    new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting; sync(); }).observe(hero);
    const hideAt = new Set();
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.isIntersecting ? hideAt.add(en.target) : hideAt.delete(en.target));
      atForm = hideAt.size > 0; sync();
    }, { threshold: 0.1 });
    io2.observe(form); io2.observe($(".site-footer"));
  }

  /* ---------- consulta de disponibilidade ---------- */
  const form = $("#consulta-form");
  const fEnt = $("#entrada"), fSai = $("#saida"), fHos = $("#hospedes");
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parse = (s) => { if (!s) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const br = (d) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  fEnt.min = iso(today());
  fSai.min = iso(new Date(today().getTime() + 864e5));
  fEnt.addEventListener("change", () => {
    const d = parse(fEnt.value);
    if (!d) return;
    const next = new Date(d); next.setDate(next.getDate() + 1);
    fSai.min = iso(next);
    const s = parse(fSai.value);
    if (!s || s <= d) fSai.value = "";
  });
  const setError = (input, msg) => {
    $("#" + input.id + "-erro").textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  };
  [fEnt, fSai, fHos].forEach((i) => i.addEventListener("input", () => setError(i, "")));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const a = parse(fEnt.value), b = parse(fSai.value);
    const hv = fHos.value.trim(), h = Number(hv);
    [fEnt, fSai, fHos].forEach((i) => setError(i, ""));
    if (!a) setError(fEnt, "Informe a data de entrada.");
    else if (a < today()) setError(fEnt, "A entrada não pode ser antes de hoje.");
    if (!b) setError(fSai, "Informe a data de saída.");
    else if (a && b <= a) setError(fSai, "A saída precisa ser depois da entrada.");
    if (!/^\d+$/.test(hv) || h < 1) setError(fHos, "Informe ao menos 1 hóspede.");
    else if (h > 30) setError(fHos, "Para grupos acima de 30 pessoas, fale conosco.");
    const invalid = $("[aria-invalid='true']", form);
    if (invalid) { $("#resultado").hidden = true; invalid.focus(); return; }

    const noites = Math.round((b - a) / 864e5);
    let msg = `Olá! Gostaria de consultar a disponibilidade para o período de ${br(a)} a ${br(b)} (${noites} ${noites === 1 ? "noite" : "noites"}), para ${h} ${h === 1 ? "hóspede" : "hóspedes"}.`;
    const obs = $("#obs").value.trim();
    if (obs) msg += ` Observações: ${obs}`;

    $("#mensagem").textContent = msg;
    $("#resultado").hidden = false;
    const send = $("#enviar-wa");
    if (hasPhone) {
      send.href = waLink(msg);
      send.hidden = false;
      $("#status").textContent = "Revise a mensagem e toque em Enviar pelo WhatsApp. Nada é enviado automaticamente.";
    } else {
      send.hidden = true;
      $("#status").textContent = "Copie a mensagem e envie pelo canal de contato da pousada.";
    }
  });

  $("#copiar").addEventListener("click", async () => {
    const text = $("#mensagem").textContent;
    try {
      await navigator.clipboard.writeText(text);
      $("#status").textContent = "Mensagem copiada.";
    } catch {
      const r = document.createRange();
      r.selectNodeContents($("#mensagem"));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      $("#status").textContent = "Selecionamos a mensagem. Use Copiar no seu dispositivo.";
    }
  });
})();
