(() => {
  "use strict";
  const WA = "https://wa.me/5517997684918?text=";
  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const limita = (v) => Math.min(1, Math.max(0, v));

  /* ---------- barra sólida depois da abertura ---------- */
  const bar = $(".bar");
  /* ---------- voo 3D no scroll ---------- */
  const abre = $(".abre"), voo = $(".voo"), vooT = $(".voo-t"), campo = $(".voo-campo");
  const capitulos = $(".capitulos");
  const voaAbre = matchMedia("(min-width: 60rem) and (hover: hover)");
  let pedido = false, altAbre = 0, pAntes = -1;
  const medir = () => { altAbre = abre ? abre.offsetHeight : 0; };
  // primeiro as leituras, depois as escritas: misturar as duas trava a rolagem no celular
  function quadro() {
    pedido = false;
    const y = scrollY, h = innerHeight, r = voo && doc.classList.contains("voa") ? voo.getBoundingClientRect() : null;
    bar.classList.toggle("solida", y > 40);
    if (capitulos) capitulos.classList.toggle("visivel", y > altAbre - h * 0.5);
    if (!r) return;
    if (abre && voaAbre.matches) {
      const p = limita(y / Math.max(1, altAbre - h));
      if (p !== pAntes) { pAntes = p; abre.style.setProperty("--p", p.toFixed(4)); }
    }
    if (r.bottom > 0 && r.top < h) {
      const p = limita(-r.top / Math.max(1, r.height - h));
      campo.style.setProperty("--voo", (p * 5600).toFixed(1));
      vooT.style.setProperty("--q", limita((p - 0.15) / 0.35).toFixed(3));
    }
  }
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", () => { medir(); pedir(); });
  medir(); pedir();

  /* ---------- índice de capítulos ---------- */
  if (capitulos && "IntersectionObserver" in window) {
    const links = $$("a", capitulos);
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + e.target.id)));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((a) => { const s = $(a.getAttribute("href")); if (s) io.observe(s); });
  }

  /* ---------- corpo 3D ---------- */
  const REG = {
    ombro: { n: "Ombro", c: "Tendinite, bursite, luxação", f: "dor no ombro" },
    coluna: { n: "Coluna e pescoço", c: "Dor lombar, hérnia de disco, dor no pescoço", f: "dor na coluna", costas: true },
    quadril: { n: "Quadril", c: "Bursite, pubalgia, artrose", f: "dor no quadril" },
    joelho: { n: "Joelho", c: "LCA, menisco, condromalácia", f: "dor no joelho" },
    "tornozelo-pe": { n: "Tornozelo e pé", c: "Entorse, fascite plantar, tendinite de Aquiles", f: "dor no tornozelo ou no pé" },
    "cotovelo-mao": { n: "Cotovelo, punho e mão", c: "Epicondilite, túnel do carpo, tendinites", f: "dor no cotovelo, punho ou mão" },
    musculo: { n: "Lesão muscular", c: "Estiramento, contratura, dor pós-treino", f: "uma lesão muscular" }
  };
  const mapa = $(".mapa"), palco = $(".palco3d"), area = $(".palco-area"), leg = $(".leg"), pino = $(".pino"), virar = $(".virar"), sexos = $$(".sexo button");
  const botoesReg = $$(".regioes button");
  let api = null, costas = false, corpo = "masculino";

  function mostrar(info) {
    botoesReg.forEach((b) => b.setAttribute("aria-pressed", String(!!info && b.dataset.r === info.regiao)));
    if (!info) { leg.hidden = true; pino.classList.remove("ativo"); return; }
    const r = REG[info.regiao];
    $(".leg-m", leg).textContent = info.musculo || "Região";
    $(".leg-n", leg).textContent = r.n;
    $(".leg-c", leg).textContent = r.c;
    const assunto = info.musculo && info.regiao === "musculo" ? `uma lesão muscular (${info.musculo.toLowerCase()})` : r.f;
    const z = $(".leg-zap", leg);
    z.href = WA + encodeURIComponent(`Olá, Heitor! Estou com ${assunto} e quero agendar uma avaliação.`);
    z.dataset.lead = "mapa-" + info.regiao;
    $(".leg-zap-t", leg).textContent = info.regiao === "musculo" ? "Falar sobre minha lesão" : `Falar sobre ${r.f}`;
    leg.classList.toggle("topo", info.y != null && info.y > palco.clientHeight * 0.5);
    leg.hidden = false;
    if (info.x != null) {
      pino.style.transform = `translate(${info.x}px, ${info.y}px)`;
      pino.classList.add("ativo");
    } else pino.classList.remove("ativo");
  }
  function definirCostas(v) {
    costas = v;
    virar.setAttribute("aria-pressed", String(v));
    $("span", virar).textContent = v ? "Ver frente" : "Ver costas";
    if (api) api.virar(v);
  }
  if (virar) virar.addEventListener("click", () => { definirCostas(!costas); pino.classList.remove("ativo"); });
  sexos.forEach((b) => b.addEventListener("click", () => {
    corpo = b.dataset.corpo;
    sexos.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    pino.classList.remove("ativo");
    if (api) { api.trocarCorpo(corpo); return; }
    const arq = corpo === "feminino" ? "corpo-feminino-480" : "corpo-frente-480";
    $(".palco-poster source").srcset = `assets/img/${arq}.avif`;
    $(".palco-poster img").src = `assets/img/${arq}.webp`;
  }));
  if (leg) $(".leg-x", leg).addEventListener("click", () => { mostrar(null); if (api) api.limpar(); });
  botoesReg.forEach((b) => b.addEventListener("click", () => {
    const r = b.dataset.r;
    if (api) { if (!!REG[r].costas !== costas) definirCostas(!!REG[r].costas); api.destacarRegiao(r); }
    mostrar({ regiao: r });
  }));

  function webgl() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
  }
  async function carregar3d() {
    if (!webgl()) { mapa.classList.add("sem3d"); return; }
    palco.dataset.estado = "carregando";
    try {
      const m = await import("./assets/js/corpo3d.js?v=10");
      api = await m.montar(area, { base: "assets/3d/", versao: "10", corpo, onPick: mostrar });
      if (api.corpo !== corpo) api.trocarCorpo(corpo);
      if (costas) api.virar(true);
      palco.dataset.estado = "pronto"; palco.corpo = api;
    } catch (e) {
      mapa.classList.add("sem3d");
      palco.dataset.estado = "poster";
    }
  }
  // montar o modelo ocupa o aparelho por um instante, então espera a pessoa parar de rolar;
  // até lá fica a imagem do boneco, no mesmo lugar
  function quandoParar(fn) {
    let t = 0, dedo = false;
    const armar = () => { clearTimeout(t); if (!dedo) t = setTimeout(pronto, 220); };
    const toque = (e) => { dedo = e.touches.length > 0; armar(); };
    const pronto = () => {
      removeEventListener("scroll", armar);
      ["touchstart", "touchend", "touchcancel"].forEach((n) => removeEventListener(n, toque));
      fn();
    };
    addEventListener("scroll", armar, { passive: true });
    ["touchstart", "touchend", "touchcancel"].forEach((n) => addEventListener(n, toque, { passive: true }));
    armar();
  }
  if (palco) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { io.disconnect(); quandoParar(carregar3d); }
      }, { rootMargin: "250px 0px" });
      io.observe(palco);
    } else carregar3d();
  }

  /* ---------- botão flutuante ---------- */
  const flutua = $(".flutua");
  const alvos = [$(".abre-cta"), $(".caso"), $(".fecha"), leg].filter(Boolean);
  if (flutua && "IntersectionObserver" in window) {
    const vistos = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
      flutua.classList.toggle("fora", vistos.size > 0);
    }, { threshold: 0.15 });
    alvos.forEach((a) => io.observe(a));
  }

  /* ---------- Google Analytics: cliques de agendamento ---------- */
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-lead]");
    if (link && typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", { method: "whatsapp", lead_origem: link.dataset.lead });
    }
  });

  const calmo = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- pilha de fotos (efeito Stack do React Bits, sem React) ---------- */
  const pilha = $(".pilha");
  if (pilha) {
    const ordem = $$(".pilha-foto", pilha), total = ordem.length, todas = [...ordem];
    const ctrl = $(".pilha-ctrl"), conta = $("p", ctrl);
    let puxa = null, voando = false;
    const arrumar = () => ordem.forEach((f, i) => {
      f.style.setProperty("--i", i);
      f.classList.toggle("frente", i === 0);
      f.setAttribute("aria-hidden", String(i > 0));
    });
    const mover = (f, x, y) => {
      f.style.setProperty("--dx", x + "px"); f.style.setProperty("--dy", y + "px");
      const lim = (v) => Math.max(-1, Math.min(1, v / 260)) * 24;
      f.style.setProperty("--ty", lim(x) + "deg"); f.style.setProperty("--tx", lim(-y) + "deg");
    };
    const contar = () => { conta.textContent = `Foto ${todas.indexOf(ordem[0]) + 1} de ${total}`; };
    const passar = (x = 1, y = -0.3) => {
      if (voando) return;
      const f = ordem.shift(), fim = () => { f.classList.remove("saindo"); mover(f, 0, 0); arrumar(); voando = false; };
      ordem.push(f);
      if (calmo.matches) { fim(); contar(); return; }
      voando = true;
      const d = (pilha.clientWidth * 0.8) / (Math.hypot(x, y) || 1);
      f.classList.add("saindo");
      mover(f, x * d, y * d);
      ordem.slice(0, -1).forEach((o, i) => { o.style.setProperty("--i", i); });
      contar();
      setTimeout(fim, 280);
    };
    pilha.classList.add("viva");
    ctrl.hidden = false;
    arrumar(); contar();
    $(".pilha-prox", ctrl).addEventListener("click", () => passar());
    pilha.addEventListener("pointerdown", (e) => {
      const f = e.target.closest(".pilha-foto");
      if (e.button || voando || puxa || f !== ordem[0]) return;
      puxa = { f, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, dy: 0, moveu: false };
    });
    addEventListener("pointermove", (e) => {
      if (!puxa || e.pointerId !== puxa.id) return;
      puxa.dx = e.clientX - puxa.x; puxa.dy = e.clientY - puxa.y;
      if (!puxa.moveu && Math.hypot(puxa.dx, puxa.dy) < 6) return;
      puxa.moveu = true;
      puxa.f.classList.add("puxando");
      mover(puxa.f, puxa.dx, puxa.dy);
    }, { passive: true });
    const soltar = (e) => {
      if (!puxa || e.pointerId !== puxa.id) return;
      const { f, dx, dy, t, moveu } = puxa, dist = Math.hypot(dx, dy);
      puxa = null;
      f.classList.remove("puxando");
      const rapido = dist > 30 && dist / Math.max(1, e.timeStamp - t) > 0.5;
      if (e.type === "pointerup" && (!moveu || dist > 90 || rapido)) moveu ? passar(dx, dy) : passar();
      else mover(f, 0, 0);
    };
    addEventListener("pointerup", soltar);
    addEventListener("pointercancel", soltar);
  }

  /* ---------- conteúdo animado (efeito AnimatedContent do React Bits) ---------- */
  // some ao sair por baixo da tela e entra de novo a cada descida; subindo, o conteúdo já está visível
  if (!calmo.matches && "IntersectionObserver" in window && Element.prototype.animate) {
    const itens = $$("[data-voo], .caso-sub, .placas > li, .caso-out, .mapa-sub, .palco3d, .faixa-txt > h2, .faixa-lead, .lista > li, .faixa-link, .trilha > li, .fotos, .sobre-txt > *:not(dl), .ficha > div, .tecnica, .onde-lead, .onde-item, .duvidas h2, .acordeao > details, .fecha-txt > p, .fecha-txt > a, .contatos > li, .rodape-grid > *");
    const trilha = $(".trilha"), emLinha = matchMedia("(min-width: 60rem)");
    const passo = (li, liga) => {
      const antes = li.previousElementSibling;
      if (liga) {
        // no desktop os quatro chegam juntos, então cada trecho espera o anterior
        const i = emLinha.matches ? [...trilha.children].indexOf(li) : antes ? 1 : 0;
        li.style.setProperty("--acende", i * 0.6 + "s");
        if (antes) antes.style.setProperty("--atraso", Math.max(0, i - 1) * 0.6 + "s");
      }
      li.classList.toggle("ligado", liga);
      if (antes) antes.classList.toggle("tracou", liga);
    };
    const esconder = (el) => { el.classList.add("espera"); if (el.parentNode === trilha) passo(el, false); };
    const mostrarItem = (el, n) => {
      el.classList.remove("espera");
      if (el.parentNode === trilha) passo(el, true);
      if (n < 0) return;
      const longe = innerWidth < 640 ? 56 : 90;
      const de = el.hasAttribute("data-voo") ? "perspective(900px) translate3d(0, 60px, -320px)" : `translateY(${longe}px)`;
      const ate = el.hasAttribute("data-voo") ? "perspective(900px) translate3d(0, 0, 0)" : "none";
      const a = el.animate([{ opacity: 0, transform: de }, { opacity: 1, transform: ate }],
        { duration: 800, delay: Math.min(n, 6) * 80, easing: "cubic-bezier(.215, .61, .355, 1)", fill: "backwards" });
      a.onfinish = () => { if (el.getBoundingClientRect().top >= innerHeight) esconder(el); };
    };
    const entrar = (es) => {
      const vez = new Map();
      es.forEach((e) => {
        const el = e.target;
        if (!el.classList.contains("espera")) return;
        if (e.isIntersecting) {
          const n = vez.get(el.parentNode) || 0;
          vez.set(el.parentNode, n + 1);
          mostrarItem(el, n);
        } else if (e.boundingClientRect.bottom < 0) mostrarItem(el, -1);
      });
    };
    const entrada = new IntersectionObserver(entrar, { rootMargin: "0px 0px -10% 0px" });
    // no rodapé não há mais página para rolar até a margem de baixo
    const entradaFim = new IntersectionObserver(entrar);
    const saida = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target;
      if (e.isIntersecting || el.classList.contains("espera") || e.boundingClientRect.top < innerHeight) return;
      if (!el.getAnimations().some((a) => a.playState === "running")) esconder(el);
    }));
    const tops = itens.map((el) => el.getBoundingClientRect().top);
    if (trilha) trilha.classList.add("viva");
    itens.forEach((el, i) => {
      if (tops[i] >= innerHeight) esconder(el); else if (el.parentNode === trilha) passo(el, true);
      (el.closest(".rodape") ? entradaFim : entrada).observe(el);
      saida.observe(el);
    });
  }

  /* ---------- ímã nos botões (efeito Magnet do React Bits), só com mouse ---------- */
  if (!calmo.matches && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const RAIO = 80, FORCA = 4, MAX = 16;
    const imas = $$(".botao, .bar-zap, .faixa-link, .virar, .flutua").map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0 }));
    let mouse = null, vivo = false, antes = 0;
    const mirar = () => {
      let dono = null, perto = Infinity;
      for (const m of imas) {
        m.ax = m.ay = 0;
        if (!mouse) continue;
        const r = m.el.getBoundingClientRect();
        if (!r.width) continue;
        const dx = mouse.x - (r.left - m.x + r.width / 2), dy = mouse.y - (r.top - m.y + r.height / 2);
        const fora = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
        if (fora <= RAIO && fora < perto) { perto = fora; dono = { m, dx, dy, fora }; }
      }
      if (!dono) return;
      const f = Math.min(1, (RAIO - dono.fora) / (RAIO / 2)) / FORCA;
      const x = dono.dx * f, y = dono.dy * f, k = Math.min(1, MAX / (Math.hypot(x, y) || 1));
      dono.m.ax = x * k; dono.m.ay = y * k;
    };
    const mola = (t) => {
      const dt = Math.min(1 / 30, antes ? (t - antes) / 1000 : 1 / 60) / 2;
      antes = t; vivo = false;
      mirar();
      for (const m of imas) {
        if (!m.x && !m.y && !m.ax && !m.ay) continue;
        for (let i = 0; i < 2; i++) {
          m.vx += (170 * (m.ax - m.x) - 16 * m.vx) * dt; m.vy += (170 * (m.ay - m.y) - 16 * m.vy) * dt;
          m.x += m.vx * dt; m.y += m.vy * dt;
        }
        if (Math.hypot(m.ax - m.x, m.ay - m.y) < 0.05 && Math.hypot(m.vx, m.vy) < 0.5) { m.x = m.ax; m.y = m.ay; m.vx = m.vy = 0; }
        else vivo = true;
        m.el.style.translate = m.x || m.y ? `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px` : "";
      }
      if (vivo) requestAnimationFrame(mola); else antes = 0;
    };
    const acordar = () => { if (!vivo) { vivo = true; requestAnimationFrame(mola); } };
    addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; mouse = { x: e.clientX, y: e.clientY }; acordar(); }, { passive: true });
    addEventListener("scroll", () => { if (mouse) acordar(); }, { passive: true });
    doc.addEventListener("pointerleave", () => { mouse = null; acordar(); });
  }

  const ano = $("#ano");
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
