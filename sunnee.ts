// ============================================================
// Sunnee - beachwear sostenibile in plastica riciclata
// ============================================================
// Tutto il codice è dentro una funzione che parte subito: così i nomi non vanno
// in conflitto con altri file e la pagina funziona anche con un doppio clic.
(() => {
  // ---------- Tipi di supporto ----------

  type TipoProdotto = "costume da bagno" | "pareo" | "cappello";
  type StatoProdotto = "disponibile" | "esaurito" | "ordinato";
  type Esito = "ok" | "errore" | "info";

  // ---------- Notifiche (console + pagina) ----------

  function log(messaggio: string, esito: Esito = "info"): void {
    console.log(messaggio);
    if (typeof document === "undefined") return;

    const lista = document.getElementById("attivita");
    if (lista) {
      const voce = document.createElement("li");
      voce.className = esito;
      const ora = new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
      voce.textContent = `${ora} · ${messaggio}`;
      lista.prepend(voce);
    }

    const toast = document.getElementById("toast");
    if (toast) {
      toast.textContent = messaggio;
      toast.className = `toast show ${esito}`;
      window.setTimeout(() => toast.classList.remove("show"), 2800);
    }
  }

  // ---------- Interfacce ----------

  interface IProdotto {
    tipo: TipoProdotto;
    id: string;
    taglia: string;
    colore: string;
    stato: StatoProdotto;
    assegnaCliente(cliente: ICliente): void;
  }

  interface ICliente {
    nome: string;
    cognome: string;
    email: string;
    metodoPagamentoPreferito: string;
    ordinaProdotto(prodotto: IProdotto): void;
  }

  interface IProcessoProduzione {
    nome: string;
    descrizione: string;
    prodottiInProduzione: IProdotto[];
    aggiungiProdotto(prodotto: IProdotto): void;
  }

  // ---------- Classi ----------

  class Prodotto implements IProdotto {
    clienteAssegnato?: ICliente;

    constructor(
      public tipo: TipoProdotto,
      public id: string,
      public taglia: string,
      public colore: string,
      public stato: StatoProdotto = "disponibile"
    ) {}

    assegnaCliente(cliente: ICliente): void {
      if (this.stato !== "disponibile") {
        log(`Il prodotto ${this.id} non è disponibile (stato: ${this.stato}).`, "errore");
        return;
      }
      this.clienteAssegnato = cliente;
      this.stato = "ordinato";
      log(`${this.tipo} ${this.id} assegnato a ${cliente.nome} ${cliente.cognome}.`, "ok");
    }
  }

  class Cliente implements ICliente {
    ordini: IProdotto[] = [];

    constructor(
      public nome: string,
      public cognome: string,
      public email: string,
      public metodoPagamentoPreferito: string
    ) {}

    ordinaProdotto(prodotto: IProdotto): void {
      if (prodotto.stato !== "disponibile") {
        log(`${this.nome} non può ordinare ${prodotto.id}: stato "${prodotto.stato}".`, "errore");
        return;
      }
      log(`${this.nome} ordina ${prodotto.id} (pagamento: ${this.metodoPagamentoPreferito}).`, "info");
      prodotto.assegnaCliente(this);
      // assegnaCliente può aver cambiato lo stato: lo rileggo come tipo generico
      const leggiStato = (p: IProdotto): StatoProdotto => p.stato;
      if (leggiStato(prodotto) === "ordinato") this.ordini.push(prodotto);
    }
  }

  class ProcessoProduzione implements IProcessoProduzione {
    prodottiInProduzione: IProdotto[] = [];

    constructor(public nome: string, public descrizione: string) {}

    aggiungiProdotto(prodotto: IProdotto): void {
      if (this.prodottiInProduzione.some((p) => p.id === prodotto.id)) {
        log(`Il prodotto ${prodotto.id} è già nel processo "${this.nome}".`, "errore");
        return;
      }
      this.prodottiInProduzione.push(prodotto);
      log(`${prodotto.tipo} ${prodotto.id} aggiunto al processo "${this.nome}".`, "ok");
    }
  }

  // ---------- Dati iniziali ----------

  function creaProcesso(): ProcessoProduzione {
    const processo = new ProcessoProduzione(
      "Rigenerazione reti da pesca",
      "Le reti da pesca dismesse vengono recuperate, rigenerate e trasformate nel filato brevettato Sunnee."
    );
    processo.aggiungiProdotto(new Prodotto("costume da bagno", "P-001", "M", "blu oceano"));
    processo.aggiungiProdotto(new Prodotto("pareo", "P-002", "U", "sabbia"));
    processo.aggiungiProdotto(new Prodotto("cappello", "P-003", "L", "verde alga", "esaurito"));
    processo.aggiungiProdotto(new Prodotto("costume da bagno", "P-004", "S", "corallo"));
    processo.aggiungiProdotto(new Prodotto("pareo", "P-005", "U", "blu oceano"));
    processo.aggiungiProdotto(new Prodotto("cappello", "P-006", "M", "sabbia"));
    return processo;
  }

  function creaClienti(): Cliente[] {
    return [
      new Cliente("Giulia", "Rossi", "giulia.rossi@email.it", "carta di credito"),
      new Cliente("Marco", "Bianchi", "marco.bianchi@email.it", "PayPal"),
    ];
  }

  // ---------- Versione senza pagina (es. Node): solo test in console ----------

  function eseguiTest(): void {
    const processo = creaProcesso();
    const [giulia, marco] = creaClienti();
    const prodotti = processo.prodottiInProduzione;

    log("--- Test ordini ---");
    giulia.ordinaProdotto(prodotti[0]); // OK
    marco.ordinaProdotto(prodotti[0]); // già ordinato
    marco.ordinaProdotto(prodotti[2]); // esaurito
    marco.ordinaProdotto(prodotti[1]); // OK

    log("--- Test aggiunta prodotti ---");
    const nuovo = new Prodotto("costume da bagno", "P-007", "L", "corallo");
    processo.aggiungiProdotto(nuovo); // OK
    processo.aggiungiProdotto(nuovo); // duplicato
  }

  // ---------- Interfaccia nel browser ----------

  const COLORI: Record<string, string> = {
    "blu oceano": "#1d70b8",
    sabbia: "#d9c39a",
    "verde alga": "#3b8a5a",
    corallo: "#ff7a59",
    "bianco spuma": "#e9eef0",
    "nero scoglio": "#2b3238",
  };

  const ICONE: Record<TipoProdotto, string> = {
    "costume da bagno": "🩱",
    pareo: "👘",
    cappello: "👒",
  };

  // Plastica marina recuperata per ogni articolo (valori illustrativi, in grammi)
  const PLASTICA_G: Record<TipoProdotto, number> = {
    "costume da bagno": 320,
    pareo: 240,
    cappello: 120,
  };

  function formattaPlastica(grammi: number): string {
    return grammi >= 1000 ? `${(grammi / 1000).toFixed(2).replace(".", ",")} kg` : `${grammi} g`;
  }

  type Tema = "giorno" | "tramonto" | "notte";

  function applicaTema(tema: Tema): void {
    document.documentElement.dataset.theme = tema;
    document.querySelectorAll<HTMLButtonElement>(".tema").forEach((b) => {
      const attivo = b.dataset.tema === tema;
      b.classList.toggle("attivo", attivo);
      b.setAttribute("aria-pressed", String(attivo));
    });
    try {
      localStorage.setItem("sunnee-tema", tema);
    } catch {
      /* la memoria del browser può non essere disponibile: nessun problema */
    }
  }

  function temaSalvato(): Tema {
    try {
      const t = localStorage.getItem("sunnee-tema");
      if (t === "giorno" || t === "tramonto" || t === "notte") return t;
    } catch {
      /* ignora */
    }
    return "giorno";
  }

  // Bolle che salgono nell'header
  function creaBolle(): void {
    const contenitore = document.getElementById("bolle");
    if (!contenitore) return;
    for (let i = 0; i < 16; i++) {
      const b = document.createElement("span");
      b.className = "bolla";
      b.style.setProperty("--x", `${Math.random() * 100}%`);
      b.style.setProperty("--s", `${6 + Math.random() * 16}px`);
      b.style.setProperty("--d", `${7 + Math.random() * 8}s`);
      b.style.setProperty("--r", `${-Math.random() * 10}s`);
      contenitore.appendChild(b);
    }
  }

  // Schizzo d'acqua nel punto del clic
  function schizzo(x: number, y: number): void {
    for (let i = 0; i < 10; i++) {
      const g = document.createElement("span");
      g.className = "goccia";
      const angolo = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
      const forza = 30 + Math.random() * 40;
      g.style.left = `${x}px`;
      g.style.top = `${y}px`;
      g.style.setProperty("--dx", `${Math.cos(angolo) * forza}px`);
      g.style.setProperty("--dy", `${Math.sin(angolo) * forza - 20}px`);
      document.body.appendChild(g);
      window.setTimeout(() => g.remove(), 800);
    }
  }

  function el<T extends HTMLElement>(id: string): T {
    const e = document.getElementById(id);
    if (!e) throw new Error(`Elemento #${id} non trovato nella pagina`);
    return e as T;
  }

  function avviaInterfaccia(): void {
    let processo = creaProcesso();
    let clienti = creaClienti();
    let clienteAttivo = clienti[0];
    let filtroTipo: TipoProdotto | "tutti" = "tutti";
    let filtroStato: StatoProdotto | "tutti" = "tutti";
    let contatore = processo.prodottiInProduzione.length;

    const selCliente = el<HTMLSelectElement>("selCliente");
    const infoCliente = el<HTMLDivElement>("infoCliente");
    const catalogo = el<HTMLDivElement>("catalogo");
    const stats = el<HTMLDivElement>("stats");
    const infoProcesso = el<HTMLDivElement>("processo");
    const selStato = el<HTMLSelectElement>("filtroStato");
    const chips = el<HTMLDivElement>("filtroTipo");
    const form = el<HTMLFormElement>("formProdotto");

    function mostraStats(): void {
      const p = processo.prodottiInProduzione;
      const conta = (s: StatoProdotto) => p.filter((x) => x.stato === s).length;
      const grammi = p
        .filter((x) => x.stato === "ordinato")
        .reduce((somma, x) => somma + PLASTICA_G[x.tipo], 0);
      const voci: [string, string | number][] = [
        ["Totale", p.length],
        ["Disponibili", conta("disponibile")],
        ["Ordinati", conta("ordinato")],
        ["Esauriti", conta("esaurito")],
        ["🌊 Plastica salvata", formattaPlastica(grammi)],
      ];
      stats.innerHTML = voci
        .map(([etichetta, n]) => `<div class="stat"><strong>${n}</strong><span>${etichetta}</span></div>`)
        .join("");
    }

    function mostraCliente(): void {
      const ordini = clienteAttivo.ordini.length
        ? clienteAttivo.ordini.map((o) => `<li>${ICONE[o.tipo]} ${o.tipo} · ${o.id} · ${o.colore}</li>`).join("")
        : `<li class="vuoto">Nessun ordine ancora</li>`;
      infoCliente.innerHTML = `
        <p>${clienteAttivo.email}</p>
        <p>Pagamento: <strong>${clienteAttivo.metodoPagamentoPreferito}</strong></p>
        <h3>Ordini di ${clienteAttivo.nome}</h3>
        <ul class="ordini">${ordini}</ul>`;
    }

    function mostraProcesso(): void {
      infoProcesso.innerHTML = `<h3>${processo.nome}</h3><p>${processo.descrizione}</p>`;
    }

    function mostraCatalogo(): void {
      const visibili = processo.prodottiInProduzione.filter(
        (p) =>
          (filtroTipo === "tutti" || p.tipo === filtroTipo) &&
          (filtroStato === "tutti" || p.stato === filtroStato)
      );

      if (visibili.length === 0) {
        catalogo.innerHTML = `<p class="vuoto">Nessun prodotto con questi filtri.</p>`;
        return;
      }

      catalogo.innerHTML = visibili
        .map((p) => {
          const assegnato =
            p instanceof Prodotto && p.clienteAssegnato
              ? `<p class="nota">Ordinato da ${p.clienteAssegnato.nome}</p>`
              : "";
          const pulsante =
            p.stato === "disponibile"
              ? `<button class="btn" data-ordina="${p.id}">Ordina come ${clienteAttivo.nome}</button>`
              : `<button class="btn" disabled>${p.stato === "ordinato" ? "Già ordinato" : "Esaurito"}</button>`;
          return `
          <article class="product ${p.stato}" style="--swatch:${COLORI[p.colore] ?? "#0e6e8c"}">
            <div class="icona">${ICONE[p.tipo]}</div>
            <h3>${p.tipo}</h3>
            <p>${p.id} · Taglia ${p.taglia}</p>
            <p>${p.colore}</p>
            <span class="badge ${p.stato}">${p.stato}</span>
            ${assegnato}
            ${pulsante}
          </article>`;
        })
        .join("");
    }

    function aggiorna(): void {
      mostraStats();
      mostraCliente();
      mostraProcesso();
      mostraCatalogo();
    }

    // Scelta del cliente
    selCliente.innerHTML = clienti
      .map((c, i) => `<option value="${i}">${c.nome} ${c.cognome}</option>`)
      .join("");
    selCliente.addEventListener("change", () => {
      clienteAttivo = clienti[Number(selCliente.value)];
      aggiorna();
    });

    // Filtri
    chips.addEventListener("click", (e) => {
      const bottone = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-tipo]");
      if (!bottone) return;
      filtroTipo = bottone.dataset.tipo as TipoProdotto | "tutti";
      chips.querySelectorAll("button").forEach((b) => b.classList.toggle("attivo", b === bottone));
      mostraCatalogo();
    });
    selStato.addEventListener("change", () => {
      filtroStato = selStato.value as StatoProdotto | "tutti";
      mostraCatalogo();
    });

    // Ordinare un prodotto
    catalogo.addEventListener("click", (e) => {
      const bottone = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-ordina]");
      if (!bottone) return;
      const prodotto = processo.prodottiInProduzione.find((p) => p.id === bottone.dataset.ordina);
      if (prodotto) {
        const rect = bottone.getBoundingClientRect();
        const prima = prodotto.stato;
        clienteAttivo.ordinaProdotto(prodotto);
        if (prima === "disponibile") schizzo(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
      aggiorna();
    });

    // Aggiungere un prodotto al processo di produzione
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const dati = new FormData(form);
      contatore += 1;
      const id = `P-${String(contatore).padStart(3, "0")}`;
      const nuovo = new Prodotto(
        dati.get("tipo") as TipoProdotto,
        id,
        String(dati.get("taglia")),
        String(dati.get("colore")),
        dati.get("stato") as StatoProdotto
      );
      processo.aggiungiProdotto(nuovo);
      aggiorna();
    });

    // Reimposta: torna a cliente e filtri iniziali (gli ordini restano)
    function reimpostaFiltri(): void {
      clienteAttivo = clienti[0];
      filtroTipo = "tutti";
      filtroStato = "tutti";
      selCliente.value = "0";
      selStato.value = "tutti";
      chips
        .querySelectorAll<HTMLButtonElement>("button")
        .forEach((b) => b.classList.toggle("attivo", b.dataset.tipo === "tutti"));
      form.reset();
      applicaTema("giorno");
      aggiorna();
    }

    // Momento della giornata: giorno, tramonto, notte
    document.querySelectorAll<HTMLButtonElement>(".tema").forEach((b) => {
      b.addEventListener("click", () => applicaTema(b.dataset.tema as Tema));
    });
    applicaTema(temaSalvato());
    creaBolle();

    // Ripristina dati demo: cancella ordini e prodotti aggiunti
    function ripristinaDati(): void {
      if (!window.confirm("Vuoi cancellare ordini e prodotti aggiunti e ripartire dai dati iniziali?")) return;
      el<HTMLUListElement>("attivita").innerHTML = "";
      processo = creaProcesso();
      clienti = creaClienti();
      contatore = processo.prodottiInProduzione.length;
      reimpostaFiltri();
      log("Dati demo ripristinati.", "info");
    }

    el<HTMLButtonElement>("btnReset").addEventListener("click", () => {
      reimpostaFiltri();
      log("Cliente e filtri reimpostati.", "info");
    });
    el<HTMLButtonElement>("btnRipristina").addEventListener("click", ripristinaDati);

    aggiorna();
    log("Benvenuto in Sunnee! Scegli un cliente e prova a ordinare.", "info");
  }

  // ---------- Avvio ----------

  if (typeof document === "undefined") {
    eseguiTest();
  } else {
    avviaInterfaccia();
  }
})();