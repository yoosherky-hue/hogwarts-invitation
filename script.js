(() => {
  const c = document.getElementById("sceneCanvas");
  const x = c.getContext("2d", { alpha: false });
  const stage = document.getElementById("stage");
  const pill = document.getElementById("chapterPill");
  const sBtn = document.getElementById("soundBtn");
  let W = 0, H = 0, ch = 1, t = 0, qi = 0, sc = 0, lock = false, ans = "";

  const fit = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    c.width = W;
    c.height = H;
  };
  window.addEventListener("resize", fit);
  fit();

  const stars = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.72,
    s: 1 + Math.random() * 1.6,
    p: Math.random() * 6
  }));
  const candles = Array.from({ length: 14 }, () => ({
    x: Math.random(),
    y: 0.1 + Math.random() * 0.48,
    p: Math.random() * 6
  }));
  const petals = Array.from({ length: 14 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    v: 0.014 + Math.random() * 0.015,
    k: i % 2
  }));

  let ac = null, dg = null, on = false;
  function chime(notes) {
    if (!on || !ac) return;
    const list = notes ||;
    list.forEach((f, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      const now = ac.currentTime + i * 0.09;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      o.connect(g);
      g.connect(ac.destination);
      o.start(now);
      o.stop(now + 0.58);
    });
  }

  sBtn.onclick = () => {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ac = new A();
      dg = ac.createGain();
      dg.gain.value = 0.03;
      dg.connect(ac.destination);
      [196, 293.66, 392].forEach((f) => {
        const o = ac.createOscillator();
        o.frequency.value = f;
        o.connect(dg);
        o.start();
      });
    }
    if (ac.state === "suspended") ac.resume();
    on = !on;
    dg.gain.setTargetAtTime(on ? 0.03 : 0, ac.currentTime, 0.3);
    sBtn.textContent = on ? "♪ Sound: On" : "♪ Sound: Off";
    if (on) chime([523, 659, 784]);
  };

  function castle() {
    x.save();
    x.translate(W / 2, H * 0.76);
    const k = Math.min(W / 540, 1);
    x.scale(k, k);
    x.fillStyle = "#060913";
    x.beginPath();
    x.moveTo(-320, 120);
    x.lineTo(-140, -18);
    x.lineTo(140, -18);
    x.lineTo(320, 120);
    x.fill();
    const towers = [
      [-120, -120, 34, 28],
      [-76, -155, 42, 42],
      [-24, -185, 50, 50],
      [34, -148, 52, 36],
      [96, -158, 38, 42]
    ];
    towers.forEach(([bx, by, bw, sp]) => {
      x.fillStyle = "#0a1020";
      x.fillRect(bx, by, bw, -by + 12);
      x.beginPath();
      x.moveTo(bx - 4, by);
      x.lineTo(bx + bw / 2, by - sp);
      x.lineTo(bx + bw + 4, by);
      x.fill();
      x.fillStyle = "#f4cb72";
      for (let wy = by + 18; wy < -16; wy += 24) {
        x.fillRect(bx + bw * 0.35, wy, 4, 8);
      }
    });
    x.restore();
  }

  function tick() {
    t += 0.016;
    const g = ch === 6 || ch >= 8;
    x.fillStyle = g ? "#13162e" : (ch >= 3 && ch <= 5 ? "#100e1f" : "#070c1a");
    x.fillRect(0, 0, W, H);
    stars.forEach((s) => {
      const a = (0.35 + 0.55 * Math.sin(t * 1.4 + s.p)).toFixed(2);
      x.fillStyle = "rgba(255,248,224," + a + ")";
      x.fillRect(s.x * W, s.y * H, s.s, s.s);
    });
    x.fillStyle = g ? "#f6f2ff" : "#fbf2db";
    x.beginPath();
    x.arc(g ? W / 2 : W * 0.78, H * 0.18, g ? 36 : 22, 0, 6.29);
    x.fill();
    if (ch <= 2 || ch === 7) castle();
    if (g) {
      petals.forEach((p) => {
        p.x = (p.x + p.v * 0.45) % 1;
        p.y = (p.y + p.v * 0.6) % 1;
        x.fillStyle = p.k ? "rgba(252,250,245,0.75)" : "rgba(204,166,242,0.7)";
        x.fillRect(p.x * W, p.y * H, 8, 4);
      });
    } else {
      candles.forEach((d) => {
        const cx = d.x * W + Math.sin(t + d.p) * 5;
        const cy = d.y * H + Math.cos(t * 1.2 + d.p) * 4;
        x.fillStyle = "#faf0d6";
        x.fillRect(cx - 1.5, cy, 3, 12);
        x.fillStyle = "#ffd97d";
        x.fillRect(cx - 2.5, cy - 5, 5, 5);
      });
    }
    requestAnimationFrame(tick);
  }
  tick();

  const lily = '<svg class="bloom-lily" viewBox="0 0 100 100"><g transform="translate(50,50)">' +
    [0, 60, 120, 180, 240, 300]
      .map((a) => '<path d="M0,-42 C11,-24 11,-6 0,0 C-11,-6 -11,-24 0,-42Z" fill="#fcfaf5" stroke="#e0d5c0" transform="rotate(' + a + ')"/>')
      .join("") +
    '<circle r="5" fill="#e6be5c"/></g></svg>';

  const orchid = '<svg class="sway-orchid" viewBox="0 0 100 100"><g transform="translate(50,50)">' +
    '<ellipse cx="0" cy="-24" rx="13" ry="19" fill="#efe6fa"/>' +
    '<ellipse cx="-24" cy="-2" rx="19" ry="13" fill="#e5d5f8"/>' +
    '<ellipse cx="24" cy="-2" rx="19" ry="13" fill="#e5d5f8"/>' +
    '<ellipse cx="-14" cy="22" rx="12" ry="16" fill="#d6bdf2"/>' +
    '<ellipse cx="14" cy="22" rx="12" ry="16" fill="#d6bdf2"/>' +
    '<circle cy="4" r="6" fill="#9c59d1"/></g></svg>';

  const Q = [
    ["How old was Harry Potter during the Triwizard Tournament?", ["13", "14", "15", "16"], 1, "Harry was 14 during Goblet of Fire."],
    ["Which Hogwarts house did Cedric Diggory belong to?", ["Gryffindor", "Ravenclaw", "Hufflepuff", "Slytherin"], 2, "Cedric was a proud Hufflepuff champion."],
    ["What is the name of Harry's owl?", ["Errol", "Pigwidgeon", "Hedwig", "Hermes"], 2, "Hedwig was Hagrid's snowy owl gift."],
    ["What is the name of the magical sport played on flying broomsticks?", ["Quidditch", "Gobstones", "Exploding Snap", "Wizard Chess"], 0, "Quidditch uses the Quaffle, Bludgers, and Golden Snitch."],
    ["What position does Harry play in Quidditch?", ["Keeper", "Beater", "Chaser", "Seeker"], 3, "Harry was the youngest Seeker in a century."],
    ["What is the name of Harry's best friend who has red hair?", ["Neville Longbottom", "Ron Weasley", "Seamus Finnigan", "Dean Thomas"], 1, "Ron met Harry on the Hogwarts Express."],
    ["Which magical school did Cedric Diggory attend?", ["Beauxbatons", "Durmstrang", "Hogwarts", "Ilvermorny"], 2, "Cedric represented Hogwarts alongside Harry."],
    ["What is the name of the tournament involving three magical schools?", ["The House Cup", "The Triwizard Tournament", "The Goblet Games", "The Order Trials"], 1, "Hogwarts, Beauxbatons, and Durmstrang compete."],
    ["Which spell is commonly used to disarm an opponent?", ["Lumos", "Expelliarmus", "Alohomora", "Wingardium Leviosa"], 1, "Expelliarmus became Harry's signature spell."],
    ["What is the name of the prison guarded by Dementors?", ["Nurmengard", "Azkaban", "Little Hangleton", "Gringotts"], 1, "Azkaban sits on an island in the North Sea."],
    ["Who is the headmaster of Hogwarts during most of Harry's school years?", ["Albus Dumbledore", "Severus Snape", "Minerva McGonagall", "Horace Slughorn"], 0, "Dumbledore led Hogwarts for most of Harry's years."],
    ["What magical object allows Harry to become invisible?", ["The Time-Turner", "The Invisibility Cloak", "The Deluminator", "The Pensieve"], 1, "It once belonged to his father, James Potter."],
    ["What creature does Harry encounter during the first Triwizard Tournament task?", ["A Basilisk", "A Hungarian Horntail dragon", "A Hippogriff", "An Acromantula"], 1, "Harry summoned his Firebolt to outfly it."],
    ["What is the name of the magical map that reveals people's locations inside Hogwarts?", ["The Marauder's Map", "The Founder's Atlas", "The Prefect's Chart", "The Castle Ledger"], 0, "Hidden again with 'Mischief managed.'"],
    ["What is the name of the tournament's winning trophy?", ["The Golden Chalice", "The Triwizard Cup", "The Goblet of Fire", "The Founder's Cup"], 1, "Harry and Cedric agreed to touch it together."]
  ];

  const labels = [
    "",
    "Chapter I · The Invitation",
    "Chapter II · Arrival",
    "Chapter III · Great Hall",
    "Chapter IV · Trivia",
    "Chapter V · Houses",
    "Chapter VI · Night Garden",
    "Chapter VII · Results",
    "Chapter VIII · Surprise",
    "Chapter IX · The Letter",
    "Chapter X · Her Answer"
  ];

  function mk(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }

  function btn(txt, cls, fn) {
    const b = mk("button", cls, txt);
    b.type = "button";
    b.onclick = fn;
    return b;
  }

  function flowers(arr) {
    const r = mk("div", "floral-row");
    r.style.width = "100%";
    r.innerHTML = arr.join("");
    return r;
  }

  function go(n) {
    chime();
    ch = n;
    pill.textContent = labels[n];
    stage.scrollTop = 0;
    show(n);
  }

  function show(n) {
    stage.innerHTML = "";
    const w = mk("section", "chapter-view");
    if (n === 1) {
      const env = mk("div", "envelope-3d");
      env.append(
        mk("div", "wax-seal", "H"),
        mk("div", "invite-lead handwritten", "An unexpected adventure awaits..."),
        mk("div", "invite-body", "Dear Louise,\n\nA little magic has found its way to you.\n\nBeyond these pages lies a journey through Hogwarts, filled with questions, memories, and a little mystery.\n\nYour adventure begins here."),
        btn("Accept the Invitation", "magic-btn", () => go(2))
      );
      const s = mk("div", "envelope-stage");
      s.append(env);
      w.append(s);
    } else if (n === 2) {
      w.append(
        mk("h1", "display-title", "WELCOME TO HOGWARTS, LOUISE."),
        mk("p", "subtitle", "Every great adventure begins with a little curiosity."),
        mk("p", "subtitle", "Tonight, your knowledge of the Wizarding World will be put to the test."),
        btn("Enter the Wizarding World", "magic-btn", () => go(3))
      );
    } else if (n === 3) {
      w.append(
        mk("p", "subtitle", "Knowledge is its own kind of magic."),
