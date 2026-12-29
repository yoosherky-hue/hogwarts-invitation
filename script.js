window.onerror = (m, s, l) => { document.body.innerHTML = "<pre style='color:#fff;padding:80px 16px;white-space:pre-wrap;font-size:15px'>Line " + l + ": " + m + "</pre>"; };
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
    const list = notes || Array.of(587, 880);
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
      Array.of(196, 293.66, 392).forEach((f) => {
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
    if (on) chime(Array.of(523, 659, 784));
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
    const towers = Array.of(
      Array.of(-120, -120, 34, 28),
      Array.of(-76, -155, 42, 42),
      Array.of(-24, -185, 50, 50),
      Array.of(34, -148, 52, 36),
      Array.of(96, -158, 38, 42)
    );
    towers.forEach((tw) => {
      const bx = tw.at(0), by = tw.at(1), bw = tw.at(2), sp = tw.at(3);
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
    Array.of(0, 60, 120, 180, 240, 300)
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

  const Q = Array.of(
    { q: "How old was Harry Potter during the Triwizard Tournament?", o: Array.of("13", "14", "15", "16"), r: 1, n: "Harry was 14 during Goblet of Fire." },
    { q: "Which Hogwarts house did Cedric Diggory belong to?", o: Array.of("Gryffindor", "Ravenclaw", "Hufflepuff", "Slytherin"), r: 2, n: "Cedric was a proud Hufflepuff champion." },
    { q: "What is the name of Harry's owl?", o: Array.of("Errol", "Pigwidgeon", "Hedwig", "Hermes"), r: 2, n: "Hedwig was Hagrid's snowy owl gift." },
    { q: "What is the name of the magical sport played on flying broomsticks?", o: Array.of("Quidditch", "Gobstones", "Exploding Snap", "Wizard Chess"), r: 0, n: "Quidditch uses the Quaffle, Bludgers, and Golden Snitch." },
    { q: "What position does Harry play in Quidditch?", o: Array.of("Keeper", "Beater", "Chaser", "Seeker"), r: 3, n: "Harry was the youngest Seeker in a century." },
    { q: "What is the name of Harry's best friend who has red hair?", o: Array.of("Neville Longbottom", "Ron Weasley", "Seamus Finnigan", "Dean Thomas"), r: 1, n: "Ron met Harry on the Hogwarts Express." },
    { q: "Which magical school did Cedric Diggory attend?", o: Array.of("Beauxbatons", "Durmstrang", "Hogwarts", "Ilvermorny"), r: 2, n: "Cedric represented Hogwarts alongside Harry." },
    { q: "What is the name of the tournament involving three magical schools?", o: Array.of("The House Cup", "The Triwizard Tournament", "The Goblet Games", "The Order Trials"), r: 1, n: "Hogwarts, Beauxbatons, and Durmstrang compete." },
    { q: "Which spell is commonly used to disarm an opponent?", o: Array.of("Lumos", "Expelliarmus", "Alohomora", "Wingardium Leviosa"), r: 1, n: "Expelliarmus became Harry's signature spell." },
    { q: "What is the name of the prison guarded by Dementors?", o: Array.of("Nurmengard", "Azkaban", "Little Hangleton", "Gringotts"), r: 1, n: "Azkaban sits on an island in the North Sea." },
    { q: "Who is the headmaster of Hogwarts during most of Harry's school years?", o: Array.of("Albus Dumbledore", "Severus Snape", "Minerva McGonagall", "Horace Slughorn"), r: 0, n: "Dumbledore led Hogwarts for most of Harry's years." },
    { q: "What magical object allows Harry to become invisible?", o: Array.of("The Time-Turner", "The Invisibility Cloak", "The Deluminator", "The Pensieve"), r: 1, n: "It once belonged to his father, James Potter." },
    { q: "What creature does Harry encounter during the first Triwizard Tournament task?", o: Array.of("A Basilisk", "A Hungarian Horntail dragon", "A Hippogriff", "An Acromantula"), r: 1, n: "Harry summoned his Firebolt to outfly it." },
    { q: "What is the name of the magical map that reveals people's locations inside Hogwarts?", o: Array.of("The Marauder's Map", "The Founder's Atlas", "The Prefect's Chart", "The Castle Ledger"), r: 0, n: "Hidden again with 'Mischief managed.'" },
    { q: "What is the name of the tournament's winning trophy?", o: Array.of("The Golden Chalice", "The Triwizard Cup", "The Goblet of Fire", "The Founder's Cup"), r: 1, n: "Harry and Cedric agreed to touch it together." }
  );

  const labels = Array.of(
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
  );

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
    pill.textContent = labels.at(n);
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
        mk("h1", "display-title", "LOUISE'S WIZARDING WORLD TRIVIA"),
        mk("p", "subtitle", "Fifteen questions. One magical adventure. How much do you really know about Harry Potter?"),
        btn("Begin the Challenge", "magic-btn", () => {
          qi = 0;
          sc = 0;
          go(4);
        })
      );
    } else if (n === 4) {
      const item = Q.at(qi);
      lock = false;
      const card = mk("div", "parchment");
      const meta = mk("div", "quiz-meta");
      meta.append(mk("span", "", "Question " + (qi + 1) + " of 15"), mk("span", "", "Score: " + sc));
      const tr = mk("div", "progress-track");
      const fl = mk("div", "progress-fill");
      fl.style.width = Math.round((qi / 15) * 100) + "%";
      tr.append(fl);
      const list = mk("div", "options-list");
      const ex = mk("div");
      const letters = "ABCD";
      item.o.forEach((optText, i) => {
        const ob = btn("", "option-btn", () => {
          if (lock) return;
          lock = true;
          if (i === item.r) {
            sc++;
            ob.classList.add("correct");
            chime(Array.of(587, 784, 1046));
          } else {
            ob.classList.add("wrong");
            list.children.item(item.r).classList.add("correct");
            chime(Array.of(330, 294));
          }
          Array.from(list.children).forEach((b) => { b.disabled = true; });
          fl.style.width = Math.round(((qi + 1) / 15) * 100) + "%";
          ex.append(
            mk("div", "explanation-box", item.n),
            btn(qi === 14 ? "Continue Journey" : "Next Question", "magic-btn", () => {
              if (qi === 14) go(5);
              else { qi++; show(4); }
            })
          );
        });
        ob.append(mk("span", "opt-key", letters.charAt(i)), mk("span", "", optText));
        list.append(ob);
      });
      card.append(meta, tr, mk("div", "quiz-question", item.q), list, ex);
      w.append(card);
    } else if (n === 5) {
      const grid = mk("div", "houses-grid");
      const houses = Array.of(
        { k: "gryffindor", nm: "Gryffindor", tr: "Crimson & Gold" },
        { k: "slytherin", nm: "Slytherin", tr: "Emerald & Silver" },
        { k: "ravenclaw", nm: "Ravenclaw", tr: "Midnight Blue & Bronze" },
        { k: "hufflepuff", nm: "Hufflepuff", tr: "Golden Yellow & Black" }
      );
      houses.forEach((h) => {
        const hc = btn("", "house-card", () => {
          Array.from(grid.children).forEach((e) => e.classList.remove("active"));
          hc.classList.add("active");
          chime(Array.of(523, 659));
        });
        hc.dataset.house = h.k;
        hc.append(mk("span", "house-name", h.nm), mk("span", "house-trait", h.tr));
        grid.append(hc);
      });
      w.append(
        mk("p", "subtitle", "Every witch and wizard has a little magic of their own."),
        grid,
        mk("p", "subtitle", "Perhaps the most interesting thing about Hogwarts isn't the magic. It's the people who make the journey memorable."),
        btn("Step Into the Night Garden", "magic-btn", () => go(6))
      );
    } else if (n === 6) {
      w.append(
        flowers(Array.of(lily, orchid, lily)),
        mk("p", "subtitle", "Even in a world full of magic, the smallest details can be the most beautiful."),
        flowers(Array.of(orchid, lily, orchid)),
        btn("Continue", "magic-btn", () => go(7))
      );
    } else if (n === 7) {
      const card = mk("div", "parchment");
      card.style.textAlign = "center";
      card.append(
        mk("div", "wax-seal", "H"),
        mk("div", "cert-title", "Your Hogwarts Adventure Is Complete!"),
        mk("div", "cert-name", "LOUISE"),
        mk("div", "score-badge", sc + " out of 15 correct answers"),
        mk("p", "", "Certificate of Magical Knowledge — Thank you for taking this little adventure.")
      );
      w.append(card, btn("✉ One Last Surprise", "golden-envelope-btn", () => go(8)));
    } else if (n === 8) {
      const card = mk("div", "parchment");
      card.style.textAlign = "center";
      const s2 = mk("p", "", "Not every magical story is written in a book.\n\nSome begin with a simple question.");
      s2.style.cssText = "white-space:pre-line;opacity:0;transition:opacity 1s;margin-top:14px;";
      const ob = btn("Open the Letter", "magic-btn", () => go(9));
      ob.style.cssText = "opacity:0;pointer-events:none;transition:opacity 0.9s;";
      card.append(mk("div", "wax-seal", "L"), mk("p", "handwritten", "Before you go, there's something else..."), s2, ob);
      w.append(flowers(Array.of(lily, orchid)), card);
      setTimeout(() => {
        s2.style.opacity = "1";
        setTimeout(() => {
          ob.style.opacity = "1";
          ob.style.pointerEvents = "auto";
        }, 1100);
      }, 2800);
    } else if (n === 9) {
      const card = mk("div", "parchment");
      const tgt = mk("div", "letter-lines handwritten");
      const fq = mk("div", "question-centerpiece");
      fq.append(mk("div", "big-q", "MAY I COURT YOU?"));
      const sg = mk("div", "letter-sign handwritten", "— Sheikh");
      const cr = mk("div", "choice-row");
      cr.append(
        btn("I'd love to.", "magic-btn", () => { ans = "yes"; go(10); }),
        btn("I'd like some time.", "magic-btn ghost", () => { ans = "time"; go(10); })
      );
      card.append(tgt, fq, sg, cr);
      w.append(flowers(Array.of(lily, orchid, lily)), card, flowers(Array.of(orchid, lily, orchid)));
      const txt = "Dear Louise,\n\nI hope this little adventure brought you a smile.\n\nIt started with your idea about Harry Potter trivia, and I thought it would be nice to turn that little suggestion into something a bit more special.\n\nI wanted to create something that included a little of the magical world you enjoy, along with some of the beautiful details you like.\n\nAnd now, before this little adventure comes to an end, there's something I've been wanting to ask.\n\nI've genuinely enjoyed getting to know you, and I'd like to know if you'd be comfortable with taking things a little further.\n\nSo, Louise...";
      let i = 0;
      const iv = setInterval(() => {
        if (ch !== 9) return clearInterval(iv);
        tgt.textContent += txt.charAt(i);
        i++;
        if (i >= txt.length) {
          clearInterval(iv);
          setTimeout(() => {
            fq.classList.add("show");
            setTimeout(() => sg.classList.add("show"), 650);
            setTimeout(() => cr.classList.add("show"), 1150);
          }, 950);
        }
      }, 26);
    } else {
      const card = mk("div", "parchment");
      card.style.textAlign = "center";
      card.append(
        mk(
          "p",
          "handwritten",
          ans === "yes"
            ? "Perhaps this is the beginning of a lovely new chapter.\n\nThank you for giving me a chance to know you more."
            : "Of course, Louise.\n\nThere's no rush. Take all the time you need. I respect your feelings, and I'm glad you were honest with me."
        )
      );
      w.append(
        flowers(Array.of(lily, orchid, lily)),
        card,
        flowers(Array.of(orchid, lily, orchid)),
        btn("Replay from Chapter I", "magic-btn ghost", () => go(1))
      );
    }
    stage.append(w);
  }
  show(1);
})();
