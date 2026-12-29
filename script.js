(() => {
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const stage = document.getElementById("stage");
  const chapterPill = document.getElementById("chapterPill");
  const soundBtn = document.getElementById("soundBtn");

  let W = 0, H = 0, DPR = 1;
  let currentChapter = 1;
  let sceneTime = 0;
  let pointerX = 0, pointerY = 0;

  const glowSprite = document.createElement("canvas");
  glowSprite.width = 48;
  glowSprite.height = 48;
  const gctx = glowSprite.getContext("2d");
  const gg = gctx.createRadialGradient(24, 24, 1, 24, 24, 24);
  gg.addColorStop(0, "rgba(255, 242, 185, 0.95)");
  gg.addColorStop(0.4, "rgba(228, 175, 78, 0.32)");
  gg.addColorStop(1, "rgba(228, 165, 65, 0)");
  gctx.fillStyle = gg;
  gctx.fillRect(0, 0, 48, 48);

  const stars = [];
  const candles = [];
  const motes = [];
  const bursts = [];
  const petals = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.25);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  window.addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / Math.max(W, 1) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(H, 1) - 0.5) * 2;
  }, { passive: true });

  for (let i = 0; i < 75; i++) {
    stars.push({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.7 + Math.random() * 1.2,
      tw: Math.random() * Math.PI * 2,
      sp: 0.6 + Math.random() * 1.2
    });
  }

  for (let i = 0; i < 14; i++) {
    candles.push({
      x: Math.random(),
      y: 0.1 + Math.random() * 0.5,
      z: 0.55 + Math.random() * 0.65,
      ph: Math.random() * Math.PI * 2
    });
  }

  for (let i = 0; i < 20; i++) {
    motes.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.008 - Math.random() * 0.012,
      r: 1.1 + Math.random() * 1.6,
      a: 0.3 + Math.random() * 0.5
    });
  }

  for (let i = 0; i < 12; i++) {
    petals.push({
      x: Math.random(),
      y: Math.random(),
      vx: 0.012 + Math.random() * 0.012,
      vy: 0.012 + Math.random() * 0.014,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 1.1,
      size: 5 + Math.random() * 5,
      kind: i % 2 === 0 ? "lily" : "orchid"
    });
  }

  function spawnBurst(cx, cy, color = "#f4d78d", count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count;
      const spd = 50 + Math.random() * 120;
      bursts.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 16,
        life: 1,
        decay: 0.9 + Math.random() * 0.5,
        r: 1.6 + Math.random() * 2,
        color
      });
    }
  }

  const Sound = {
    ctx: null,
    enabled: false,
    droneGain: null,
    toggle() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        const master = this.ctx.createGain();
        master.gain.value = 0.04;
        master.connect(this.ctx.destination);
        this.droneGain = master;

        [196.0, 293.66, 392.0].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = idx === 1 ? "triangle" : "sine";
          osc.frequency.value = freq;
          osc.connect(master);
          osc.start();
        });
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.enabled = !this.enabled;
      this.droneGain.gain.setTargetAtTime(this.enabled ? 0.04 : 0.0, this.ctx.currentTime, 0.35);
      soundBtn.textContent = this.enabled ? "♪ Sound: On" : "♪ Sound: Off";
      if (this.enabled) this.chime([523.25, 659.25, 783.99]);
    },
    chime(notes = [587.33, 880]) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      notes.forEach((n, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n, now + i * 0.09);
        g.gain.setValueAtTime(0.0001, now + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.09 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.65);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.68);
      });
    }
  };
  soundBtn.addEventListener("click", () => Sound.toggle());
  function drawCastle(baseY, scale, alpha, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W * 0.5 + px * 12, baseY);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#080c18";
    ctx.beginPath();
    ctx.moveTo(-440, 120);
    ctx.lineTo(-220, -10);
    ctx.lineTo(-90, -28);
    ctx.lineTo(95, -24);
    ctx.lineTo(245, -4);
    ctx.lineTo(440, 120);
    ctx.closePath();
    ctx.fill();

    const towers = [
      [-155, -26, 36, 86, 32],
      [-110, -22, 46, 118, 44],
      [-56, -24, 58, 152, 52],
      [8, -22, 68, 122, 40],
      [82, -20, 44, 134, 46],
      [134, -18, 34, 78, 28]
    ];
    ctx.fillStyle = "#0c1222";
    towers.forEach(([x, y, w, h, spire]) => {
      ctx.fillRect(x, y - h, w, h + 18);
      ctx.beginPath();
      ctx.moveTo(x - 5, y - h);
      ctx.lineTo(x + w / 2, y - h - spire);
      ctx.lineTo(x + w + 5, y - h);
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = "#f4cb72";
    towers.forEach(([x, y, w, h]) => {
      for (let wy = y - h + 20; wy < y - 8; wy += 26) {
        ctx.fillRect(x + w * 0.28, wy, 4, 8);
        if (w > 42) ctx.fillRect(x + w * 0.62, wy + 5, 4, 8);
      }
    });

    ctx.fillStyle = "rgba(244, 203, 114, 0.14)";
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(-130 + i * 24, 24 + (i % 3) * 12, 10, 2);
    }

    ctx.restore();
  }

  function renderBackdrop(dt) {
    sceneTime += dt;
    const isGarden = currentChapter === 6 || currentChapter >= 8;
    const isHall = currentChapter === 3 || currentChapter === 4 || currentChapter === 5;
    const introFade = currentChapter === 1 ? Math.min(1, sceneTime / 2.0) : 1;

    ctx.fillStyle = isGarden ? "#12152b" : isHall ? "#0f0d1c" : "#070b18";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = introFade;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(sceneTime * s.sp + s.tw));
      ctx.fillStyle = `rgba(255,248,224,${a.toFixed(2)})`;
      ctx.fillRect(s.x * W - pointerX * 5, s.y * H - pointerY * 3, s.r * 1.5, s.r * 1.5);
    }

    const moonX = isGarden ? W * 0.5 : W * 0.78;
    const moonY = isGarden ? H * 0.2 : H * 0.17;
    const moonR = isGarden ? (currentChapter >= 8 ? 40 : 32) : 22;
    ctx.drawImage(glowSprite, moonX - moonR * 3, moonY - moonR * 3, moonR * 6, moonR * 6);
    ctx.fillStyle = isGarden ? "#f6f2ff" : "#fbf2db";
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    if (currentChapter === 1 || currentChapter === 2 || currentChapter === 7) {
      drawCastle(H * 0.72, Math.min(W / 680, 1.12), introFade * 0.92, pointerX);
    }

    if (isGarden) {
      ctx.fillStyle = "rgba(186, 174, 240, 0.14)";
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.78, W * 0.32, H * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (let i = 0; i < candles.length; i++) {
        const c = candles[i];
        const cx = c.x * W + Math.sin(sceneTime * 0.7 + c.ph) * 6;
        const cy = c.y * H + Math.cos(sceneTime * 0.9 + c.ph) * 5;
        ctx.fillStyle = "rgba(250, 240, 214, 0.82)";
        ctx.fillRect(cx - 1.5, cy, 3, 12 * c.z);
        ctx.drawImage(glowSprite, cx - 12 * c.z, cy - 14 * c.z, 24 * c.z, 24 * c.z);
      }
    }

    ctx.fillStyle = isGarden ? "rgba(218, 198, 255, 0.55)" : "rgba(238, 204, 128, 0.58)";
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
      ctx.fillRect(m.x * W, m.y * H, m.r * 1.4, m.r * 1.4);
    }

    if (isGarden) {
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.x > 1.06) p.x = -0.06;
        if (p.y > 1.06) p.y = -0.06;
        ctx.save();
        ctx.translate(p.x * W, p.y * H);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.kind === "lily" ? "rgba(252, 250, 245, 0.72)" : "rgba(204, 166, 242, 0.68)";
        ctx.fillRect(-p.size * 0.6, -p.size * 0.25, p.size * 1.2, p.size * 0.5);
        ctx.restore();
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 36 * dt;
      b.life -= b.decay * dt;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.r * 1.6, b.r * 1.6);
    }
    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    renderBackdrop(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  function drawCastle(baseY, scale, alpha, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W * 0.5 + px * 12, baseY);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#080c18";
    ctx.beginPath();
    ctx.moveTo(-440, 120);
    ctx.lineTo(-220, -10);
    ctx.lineTo(-90, -28);
    ctx.lineTo(95, -24);
    ctx.lineTo(245, -4);
    ctx.lineTo(440, 120);
    ctx.closePath();
    ctx.fill();

    const towers = [
      [-155, -26, 36, 86, 32],
      [-110, -22, 46, 118, 44],
      [-56, -24, 58, 152, 52],
      [8, -22, 68, 122, 40],
      [82, -20, 44, 134, 46],
      [134, -18, 34, 78, 28]
    ];
    ctx.fillStyle = "#0c1222";
    towers.forEach(([x, y, w, h, spire]) => {
      ctx.fillRect(x, y - h, w, h + 18);
      ctx.beginPath();
      ctx.moveTo(x - 5, y - h);
      ctx.lineTo(x + w / 2, y - h - spire);
      ctx.lineTo(x + w + 5, y - h);
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = "#f4cb72";
    towers.forEach(([x, y, w, h]) => {
      for (let wy = y - h + 20; wy < y - 8; wy += 26) {
        ctx.fillRect(x + w * 0.28, wy, 4, 8);
        if (w > 42) ctx.fillRect(x + w * 0.62, wy + 5, 4, 8);
      }
    });

    ctx.fillStyle = "rgba(244, 203, 114, 0.14)";
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(-130 + i * 24, 24 + (i % 3) * 12, 10, 2);
    }

    ctx.restore();
  }

  function renderBackdrop(dt) {
    sceneTime += dt;
    const isGarden = currentChapter === 6 || currentChapter >= 8;
    const isHall = currentChapter === 3 || currentChapter === 4 || currentChapter === 5;
    const introFade = currentChapter === 1 ? Math.min(1, sceneTime / 2.0) : 1;

    ctx.fillStyle = isGarden ? "#12152b" : isHall ? "#0f0d1c" : "#070b18";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = introFade;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(sceneTime * s.sp + s.tw));
      ctx.fillStyle = `rgba(255,248,224,${a.toFixed(2)})`;
      ctx.fillRect(s.x * W - pointerX * 5, s.y * H - pointerY * 3, s.r * 1.5, s.r * 1.5);
    }

    const moonX = isGarden ? W * 0.5 : W * 0.78;
    const moonY = isGarden ? H * 0.2 : H * 0.17;
    const moonR = isGarden ? (currentChapter >= 8 ? 40 : 32) : 22;
    ctx.drawImage(glowSprite, moonX - moonR * 3, moonY - moonR * 3, moonR * 6, moonR * 6);
    ctx.fillStyle = isGarden ? "#f6f2ff" : "#fbf2db";
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    if (currentChapter === 1 || currentChapter === 2 || currentChapter === 7) {
      drawCastle(H * 0.72, Math.min(W / 680, 1.12), introFade * 0.92, pointerX);
    }

    if (isGarden) {
      ctx.fillStyle = "rgba(186, 174, 240, 0.14)";
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.78, W * 0.32, H * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (let i = 0; i < candles.length; i++) {
        const c = candles[i];
        const cx = c.x * W + Math.sin(sceneTime * 0.7 + c.ph) * 6;
        const cy = c.y * H + Math.cos(sceneTime * 0.9 + c.ph) * 5;
        ctx.fillStyle = "rgba(250, 240, 214, 0.82)";
        ctx.fillRect(cx - 1.5, cy, 3, 12 * c.z);
        ctx.drawImage(glowSprite, cx - 12 * c.z, cy - 14 * c.z, 24 * c.z, 24 * c.z);
      }
    }

    ctx.fillStyle = isGarden ? "rgba(218, 198, 255, 0.55)" : "rgba(238, 204, 128, 0.58)";
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
      ctx.fillRect(m.x * W, m.y * H, m.r * 1.4, m.r * 1.4);
    }

    if (isGarden) {
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.x > 1.06) p.x = -0.06;
        if (p.y > 1.06) p.y = -0.06;
        ctx.save();
        ctx.translate(p.x * W, p.y * H);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.kind === "lily" ? "rgba(252, 250, 245, 0.72)" : "rgba(204, 166, 242, 0.68)";
        ctx.fillRect(-p.size * 0.6, -p.size * 0.25, p.size * 1.2, p.size * 0.5);
        ctx.restore();
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 36 * dt;
      b.life -= b.decay * dt;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.r * 1.6, b.r * 1.6);
    }
    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    renderBackdrop(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
      const meta = el("div", "quiz-meta");
      meta.append(
        el("span", "", "Question " + (quizIndex + 1) + " of " + QUESTIONS.length),
        el("span", "", "Score: " + score)
      );
      const track = el("div", "progress-track");
      const fill = el("div", "progress-fill");
      fill.style.width = Math.round((quizIndex / QUESTIONS.length) * 100) + "%";
      track.appendChild(fill);

      const optsBox = el("div", "options-list");
      const explainSlot = el("div");

      item.opts.forEach((opt, idx) => {
        const btn = el("button", "option-btn");
        btn.type = "button";
        btn.dataset.idx = String(idx);
        btn.append(el("span", "opt-key", keys[idx]), el("span", "", opt));
        btn.addEventListener("click", (e) => {
          if (answered) return;
          answered = true;
          if (idx === item.ans) {
            score++;
            btn.classList.add("correct");
            Sound.chime([587.33, 783.99, 1046.5]);
            spawnBurst(e.clientX || W * 0.5, e.clientY || H * 0.5, "#98e2b2", 16);
          } else {
            btn.classList.add("wrong");
            const rightBtn = optsBox.querySelector('[data-idx="' + item.ans + '"]');
            if (rightBtn) rightBtn.classList.add("correct");
            Sound.chime([330, 293.66]);
          }
          optsBox.querySelectorAll(".option-btn").forEach((b) => { b.disabled = true; });
          fill.style.width = Math.round(((quizIndex + 1) / QUESTIONS.length) * 100) + "%";

          const isLast = quizIndex === QUESTIONS.length - 1;
          const nextWrap = el("div");
          nextWrap.style.textAlign = "center";
          const nextBtn = el("button", "magic-btn", isLast ? "Continue Journey" : "Next Question");
          nextBtn.type = "button";
          nextBtn.addEventListener("click", () => {
            if (isLast) goToChapter(5, "#f4d78d");
            else { quizIndex++; renderChapter(4); }
          });
          nextWrap.appendChild(nextBtn);
          explainSlot.append(el("div", "explanation-box", item.note), nextWrap);
        });
        optsBox.appendChild(btn);
      });

      card.append(meta, track, el("div", "quiz-question", item.q), optsBox, explainSlot);
      wrap.appendChild(card);
    } else if (num === 5) {
      const note = el("p", "subtitle", "Perhaps the most interesting thing about Hogwarts isn't the magic. It's the people who make the journey memorable.");
      note.style.marginTop = "10px";
      const btn = el("button", "magic-btn", "Step Into the Night Garden");
      btn.type = "button";
      btn.addEventListener("click", () => goToChapter(6, "#d7c2f4"));
      wrap.append(
        el("p", "subtitle", "Every witch and wizard has a little magic of their own."),
        makeHouses(true),
        note,
        btn
      );
    } else if (num === 6) {
      const frame = el("div", "floral-frame");
      const mid = el("p", "subtitle", "Even in a world full of magic, the smallest details can be the most beautiful.");
      mid.style.margin = "22px auto";
      mid.style.color = "#f6f1ff";
      frame.append(
        makeFlowerRow([lilySVG, orchidSVG, lilySVG]),
        mid,
        makeFlowerRow([orchidSVG, lilySVG, orchidSVG])
      );
      const btn = el("button", "magic-btn", "Continue");
      btn.type = "button";
      btn.addEventListener("click", () => goToChapter(7, "#f4d78d"));
      wrap.append(frame, btn);
    } else if (num === 7) {
      const praise =
        score >= 13
          ? "Extraordinary work—you know the Wizarding World down to its finest spells and secrets."
          : score >= 9
          ? "A wonderful showing—curiosity and sharp memory carried you right through the castle."
          : "Every great witch or wizard begins with curiosity, and you made it all the way to the end.";

      const card = el("div", "parchment");
      card.style.textAlign = "center";
      const sub = el("div", "", "Certificate of Magical Knowledge");
      sub.style.fontSize = "0.9rem";
      sub.style.letterSpacing = "0.12em";
      sub.style.color = "#6b4e23";
      sub.style.textTransform = "uppercase";
      const p1 = el("p", "", praise);
      p1.style.color = "#463421";
      p1.style.lineHeight = "1.6";
      p1.style.margin = "0 auto 10px";
      const p2 = el("p", "", "Thank you for taking this little adventure.");
      p2.style.color = "#634a2d";
      p2.style.fontSize = "0.92rem";
      card.append(
        el("div", "wax-seal", "H"),
        el("div", "cert-title", "Your Hogwarts Adventure Is Complete!"),
        sub,
        el("div", "cert-name", "LOUISE"),
        el("div", "score-badge", score + " out of " + QUESTIONS.length + " correct answers"),
        p1,
        p2
      );
      const btn = el("button", "golden-envelope-btn", "✉ One Last Surprise");
      btn.type = "button";
      btn.addEventListener("click", () => goToChapter(8, "#f0d494"));
      wrap.append(card, btn);
    } else if (num === 8) {
      const card = el("div", "parchment");
      card.style.maxWidth = "460px";
      card.style.textAlign = "center";
      const p1 = el("p", "handwritten", "Before you go, there's something else...");
      p1.style.fontSize = "1.35rem";
      p1.style.color = "#3d2b18";
      const second = el("div", "", "Not every magical story is written in a book.\n\nSome begin with a simple question.");
      second.style.whiteSpace = "pre-line";
      second.style.opacity = "0";
      second.style.transition = "opacity 1.2s ease";
      second.style.marginTop = "14px";
      second.style.color = "#4f3922";
      second.style.lineHeight = "1.65";
      const btn = el("button", "magic-btn", "Open the Letter");
      btn.type = "button";
      btn.style.opacity = "0";
      btn.style.pointerEvents = "none";
      btn.style.transition = "opacity 0.9s ease";
      btn.addEventListener("click", () => goToChapter(9, "#e9d5ff"));
      card.append(el("div", "wax-seal", "L"), p1, second, btn);
      wrap.append(makeFlowerRow([lilySVG, orchidSVG]), card);
      setTimeout(() => {
        second.style.opacity = "1";
        setTimeout(() => {
          btn.style.opacity = "1";
          btn.style.pointerEvents = "auto";
        }, 1200);
      }, 3000);
    } else if (num === 9) {
      const card = el("div", "parchment");
      const target = el("div", "letter-lines handwritten");
      const fq = el("div", "question-centerpiece");
      fq.appendChild(el("div", "big-q", "MAY I COURT YOU?"));
      const sg = el("div", "letter-sign handwritten", "— Sheikh");
      const cr = el("div", "choice-row");
      const yesBtn = el("button", "magic-btn", "I'd love to.");
      yesBtn.type = "button";
      yesBtn.addEventListener("click", () => {
        window.__louiseAnswer = "yes";
        goToChapter(10, "#e6d2ff");
      });
      const timeBtn = el("button", "magic-btn ghost", "I'd like some time.");
      timeBtn.type = "button";
      timeBtn.addEventListener("click", () => {
        window.__louiseAnswer = "time";
        goToChapter(10, "#e6d2ff");
      });
      cr.append(yesBtn, timeBtn);
      card.append(target, fq, sg, cr);
      wrap.append(
        makeFlowerRow([lilySVG, orchidSVG, lilySVG]),
        card,
        makeFlowerRow([orchidSVG, lilySVG, orchidSVG])
      );

      const letterText =
        "Dear Louise,\n\n" +
        "I hope this little adventure brought you a smile.\n\n" +
        "It started with your idea about Harry Potter trivia, and I thought it would be nice to turn that little suggestion into something a bit more special.\n\n" +
        "I wanted to create something that included a little of the magical world you enjoy, along with some of the beautiful details you like.\n\n" +
        "And now, before this little adventure comes to an end, there's something I've been wanting to ask.\n\n" +
        "I've genuinely enjoyed getting to know you, and I'd like to know if you'd be comfortable with taking things a little further.\n\n" +
        "So, Louise...";

      let i = 0;
      const timer = setInterval(() => {
        if (currentChapter !== 9) {
          clearInterval(timer);
          return;
        }
        target.textContent += letterText[i++];
        if (i >= letterText.length) {
          clearInterval(timer);
          setTimeout(() => {
            fq.classList.add("show");
            setTimeout(() => sg.classList.add("show"), 700);
            setTimeout(() => cr.classList.add("show"), 1250);
          }, 1100);
        }
      }, 28);
    } else if (num === 10) {
      const pickedYes = window.__louiseAnswer === "yes";
      const message = pickedYes
        ? "Perhaps this is the beginning of a lovely new chapter.\n\nThank you for giving me a chance to know you more."
        : "Of course, Louise.\n\nThere's no rush. Take all the time you need. I respect your feelings, and I'm glad you were honest with me.";
      const card = el("div", "parchment");
      card.style.maxWidth = "520px";
      card.style.textAlign = "center";
      const p = el("p", "handwritten", message);
      p.style.fontSize = "clamp(1.22rem, 3.8vw, 1.48rem)";
      p.style.lineHeight = "1.7";
      p.style.color = "#2d2014";
      p.style.whiteSpace = "pre-line";
      card.appendChild(p);
      const replay = el("button", "magic-btn ghost", "Replay from Chapter I");
      replay.type = "button";
      replay.addEventListener("click", () => goToChapter(1, "#f4d78d"));
      wrap.append(
        makeFlowerRow([lilySVG, orchidSVG, lilySVG]),
        card,
        makeFlowerRow([orchidSVG, lilySVG, orchidSVG]),
        replay
      );
    }

    stage.appendChild(wrap);
  }

  renderChapter(1);
})();
