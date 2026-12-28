/* Camada visual das fichas. BBUI.enhance(elemento .window-content) após cada render. */
const BBUI = (() => {
  const ATTR = {forca:"Força",destreza:"Destreza",vitalidade:"Vitalidade",tenacidade:"Tenacidade",conhecimento:"Conhecimento",instinto:"Instinto"};
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const add = (p, ...c) => { p.append(...c.filter(Boolean)); return p; };
  const find = (r, n) => r.querySelector(`[name="${n}"]`);
  const val = (r, n) => find(r, n)?.value ?? "";
  const mod = v => { const n = Number(v); if (!(n >= 6 && n <= 20)) return "—"; const m = Math.floor((n - 10) / 2); return m > 0 ? "+" + m : String(m); };
  const mirror = (r, n, label) => {
    const s = find(r, n); if (!s) return el("span", "", "—");
    const c = s.cloneNode(true); c.removeAttribute("name"); c.removeAttribute("id");
    c.dataset.mirror = n; c.value = s.value; c.setAttribute("aria-label", label); return c;
  };
  const panel = (title, ...c) => add(el("div", "bb-panel"), title && el("h3", "", title), ...c);
  const line = (label, control) => add(el("label", "bb-line"), el("span", "", label), control);

  function refresh(r) {
    for (const a in ATTR) {
      const n = `system.atributos.${a}.valor`, s = find(r, n); if (!s) continue;
      const big = s.closest(".bb-attr")?.querySelector(".bb-mod"); if (big) big.textContent = mod(s.value);
      r.querySelectorAll(`[data-mod="${n}"]`).forEach(e => e.textContent = mod(s.value));
    }
    for (const k of ["pv", "pe"]) {
      const max = Number(val(r, `system.${k}.max`));
      const pct = max > 0 ? Math.max(0, Math.min(100, Number(val(r, `system.${k}.value`)) / max * 100)) : 0;
      r.querySelectorAll(`.bb-meter.${k} i`).forEach(i => i.style.width = pct + "%");
    }
    r.querySelectorAll(".bb-vitals li").forEach(li => {
      const k = li.firstElementChild.textContent, b = li.querySelector("b");
      if ((k === "PV" || k === "PE") && find(r, `system.${k.toLowerCase()}.max`)) b.textContent = val(r, `system.${k.toLowerCase()}.value`) + "/" + val(r, `system.${k.toLowerCase()}.max`);
      else if (k === "Defesa" && find(r, "system.defesa")) b.textContent = val(r, "system.defesa");
      else if (k === "Ecos de Sangue" && find(r, "system.ecos")) b.textContent = val(r, "system.ecos");
    });
    r.querySelectorAll('[data-tab="recursos"] output').forEach(o => {
      const label = o.previousElementSibling?.textContent, n = label === "Grau" ? "system.grau" : "system.experiencia";
      if (find(r, n)) o.textContent = val(r, n);
    });
  }

  function listen(r) {
    if (r.dataset.bbui) return; r.dataset.bbui = "1";
    const sync = e => {
      const i = e.target, n = i.dataset?.mirror || i.name; if (!n) return;
      const src = find(r, n); if (!src) return;
      if (i !== src) src.value = i.value;
      r.querySelectorAll(`[data-mirror="${n}"]`).forEach(m => { if (m !== i) m.value = src.value; });
      refresh(r);
      // o change sai sempre do campo real, para o submitOnChange do Foundry
      if (e.type === "change" && i !== src) { e.stopPropagation(); src.dispatchEvent(new Event("change", {bubbles: true})); }
    };
    r.addEventListener("input", sync); r.addEventListener("change", sync);
  }

  function dashboard(r) {
    const tab = r.querySelector('.tab[data-tab="identidade"]');
    if (!tab || !find(r, "system.atributos.forca.valor") || tab.querySelector(".bb-dash")) return;
    const header = r.querySelector(".bb-header");
    if (!find(r, "system.movimento")) {
      const f = add(el("label", "bb-field"), el("span", "", "Movimento"), el("input"));
      Object.assign(f.lastChild, {type: "text", name: "system.movimento", value: "6 m", disabled: find(r, "system.defesa")?.disabled});
      find(r, "system.defesa").closest(".bb-grid").append(f);
    }
    const left = el("div", "bb-col"), id = panel("");
    add(id, header.querySelector(".bb-portrait"), header.querySelector(".bb-name"));
    for (const k of ["classe", "linhagem", "origem", "idade"]) {
      const i = find(r, "system.identidade." + k); if (!i) continue;
      const old = i.closest(".bb-field"), label = old.querySelector("span").textContent;
      id.append(line(label, i)); old.remove();
    }
    add(left, id, panel("", line("Grau", mirror(r, "system.grau", "Grau")), line("Experiência", mirror(r, "system.experiencia", "Experiência")), line("Ecos de Sangue", mirror(r, "system.ecos", "Ecos de Sangue"))));

    const pool = (k, title) => add(el("div"), el("div", "", title),
      add(el("div", "bb-pool"), mirror(r, `system.${k}.value`, title + " atuais"), el("span", "", "/"), mirror(r, `system.${k}.max`, title + " máximos")),
      add(el("div", "bb-meter " + k), el("i")));
    const stats = Object.entries(ATTR).map(([a, name]) => {
      const n = `system.atributos.${a}.valor`, m = el("b"); m.dataset.mod = n;
      return add(el("div", "bb-stat"), el("span", "bb-sigil", "◈"), el("span", "", name), mirror(r, n, name), m);
    });
    const center = add(el("div", "bb-col"),
      panel("Status do caçador", add(el("div", "bb-pair"), pool("pv", "Pontos de Vida"), pool("pe", "Pontos de Energia"))),
      panel("Atributos", ...stats),
      panel("", add(el("div", "bb-pair"), add(el("label"), el("div", "", "Defesa"), mirror(r, "system.defesa", "Defesa")), add(el("label"), el("div", "", "Movimento"), mirror(r, "system.movimento", "Movimento")))));

    const skills = [...r.querySelectorAll('.tab[data-tab="pericias"] tbody tr')].map(tr => {
      const name = tr.querySelector("th").textContent, [t, b] = tr.querySelectorAll("input");
      return add(el("div", "bb-skill"), el("span", "bb-sigil", "◇"), el("span", "", name), mirror(r, t.name, name + ": treino"), mirror(r, b.name, name + ": bônus"));
    });
    const right = panel("Perícias", add(el("div", "bb-skill"), el("span"), el("span"), el("small", "", "Treino"), el("small", "", "Bônus")), ...skills);

    const group = (title, pre, keys) => panel(title, ...keys.map(([k, l]) => line(l, mirror(r, pre + k, l))));
    const items = [...r.querySelectorAll(".bb-item-row")].map(row => {
      const s = el("div", "bb-slot"); s.title = row.querySelector(".bb-item-name").textContent;
      return add(s, row.querySelector("img")?.cloneNode(), el("span", "", s.title), el("small", "", row.querySelector(".bb-item-qty")?.textContent));
    });
    while (items.length < 5) items.push(el("div", "bb-slot"));
    const bottom = add(el("div", "bb-bottom"),
      group("Personalidade", "system.personalidade.", [["arquetipo","Arquétipo"],["virtude","Virtude"],["defeito","Defeito"],["motivacao","Motivação"],["medo","Medo"],["conviccao","Convicção"],["segredo","Segredo"]]),
      group("Sobrenatural", "system.sobrenatural.", [["percepcaoProibida","Percepção Proibida"],["perturbacao","Perturbação"],["contaminacao","Contaminação Sanguínea"]]),
      panel("Equipamentos", add(el("div", "bb-slots"), ...items)));

    tab.querySelector(".bb-grid")?.remove();
    tab.prepend(add(el("div", "bb-dash"), left, center, right, bottom));
    const brand = el("div", "bb-brand", "Bloodborne"); brand.append(el("small", "", "RPG"));
    header.querySelector(".bb-heading .bb-kind")?.remove();
    header.prepend(brand);
  }

  return { enhance(r) { dashboard(r); listen(r); refresh(r); } };
})();
