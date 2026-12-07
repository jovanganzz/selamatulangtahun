document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     0. AUTO-HIDE STUDIO BUTTON IF LINK HAS ?for=ara
  ========================================================= */
  const params = new URLSearchParams(window.location.search);
  if (params.get('for')?.toLowerCase() === 'ara') {
    const studioBtn = document.getElementById('btn-open-studio');
    if (studioBtn) studioBtn.classList.add('hidden');
  }

  /* =========================================================
     1. FLOATING PINK PETALS & SPARKLES CANVAS
  ========================================================= */
  const petalCanvas = document.getElementById('petals-canvas');
  const pCtx = petalCanvas.getContext('2d');
  let particles = [];

  function resizePetals() {
    petalCanvas.width = window.innerWidth;
    petalCanvas.height = window.innerHeight;
    particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * petalCanvas.width,
      y: Math.random() * petalCanvas.height,
      size: Math.random() * 5 + 2.5,
      speedY: Math.random() * 0.75 + 0.25,
      speedX: (Math.random() - 0.5) * 0.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      isPetal: Math.random() > 0.45
    }));
  }
  resizePetals();
  window.addEventListener('resize', resizePetals);

  function renderPetals() {
    pCtx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
    for (const p of particles) {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.angle) * 0.35;
      p.angle += p.spin;
      if (p.y > petalCanvas.height + 10) {
        p.y = -10;
        p.x = Math.random() * petalCanvas.width;
      }

      pCtx.save();
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.angle);
      if (p.isPetal) {
        pCtx.fillStyle = 'rgba(255, 183, 197, 0.42)';
        pCtx.beginPath();
        pCtx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        pCtx.fill();
      } else {
        pCtx.fillStyle = 'rgba(255, 240, 245, 0.65)';
        pCtx.beginPath();
        pCtx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2);
        pCtx.fill();
      }
      pCtx.restore();
    }
    requestAnimationFrame(renderPetals);
  }
  renderPetals();

  /* =========================================================
     2. SCROLL REVEAL OBSERVER
  ========================================================= */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll('.reveal-section').forEach((sec) => observer.observe(sec));

  /* =========================================================
     3. CHAPTER 1: RECAP VIDEO PLAYER + AUTO ASPECT RATIO
  ========================================================= */
  const recapFrame = document.getElementById('recap-frame');
  const recapVideo = document.getElementById('recap-video');
  const recapFallback = document.getElementById('recap-fallback-canvas');
  const playOverlay = document.getElementById('btn-play-recap-overlay');
  const btnMainPlayVideo = document.getElementById('btn-main-play-video');
  let hasRealVideo = true;

  // Sesuaikan bingkai otomatis jika video berbentuk vertikal (9:16)
  recapVideo.addEventListener('loadedmetadata', () => {
    if (recapVideo.videoHeight > recapVideo.videoWidth) {
      recapFrame.classList.add('portrait-mode');
    } else {
      recapFrame.classList.remove('portrait-mode');
    }
  });

  // Fallback preview jika file assets/recap.mp4 belum dimasukkan
  const sourceEl = recapVideo.querySelector('source');
  sourceEl.addEventListener('error', () => {
    hasRealVideo = false;
    recapVideo.classList.add('hidden');
    recapFallback.classList.remove('hidden');
    renderFallbackTeaser();
  });

  function renderFallbackTeaser() {
    if (hasRealVideo) return;
    const fctx = recapFallback.getContext('2d');
    const t = performance.now();
    fctx.fillStyle = '#240f1d';
    fctx.fillRect(0, 0, recapFallback.width, recapFallback.height);

    for (let i = 0; i < 3; i++) {
      const r = 68 + i * 36 + Math.sin(t * 0.003 + i) * 8;
      fctx.strokeStyle = `rgba(255, 143, 171, ${0.32 - i * 0.08})`;
      fctx.lineWidth = 2.5;
      fctx.beginPath();
      fctx.arc(270, 155, r, 0, Math.PI * 2);
      fctx.stroke();
    }

    fctx.fillStyle = '#ffd1dc';
    fctx.font = 'bold 25px Georgia, serif';
    fctx.textAlign = 'center';
    fctx.fillText("Ara's Birthday Recap Reel", 270, 255);

    fctx.fillStyle = '#d8b8c4';
    fctx.font = '13px sans-serif';
    fctx.fillText('Simpan video editanmu di assets/recap.mp4 atau pilih lewat ⚙️ Studio', 270, 285);
    requestAnimationFrame(renderFallbackTeaser);
  }

  function toggleRecapPlayback() {
    if (!hasRealVideo) {
      toggleStudio(true);
      return;
    }
    if (recapVideo.paused) {
      stopMusic();
      playOverlay.classList.add('hidden');
      recapVideo.play().catch(() => {
        playOverlay.classList.remove('hidden');
      });
    } else {
      recapVideo.pause();
    }
  }

  playOverlay.addEventListener('click', toggleRecapPlayback);
  btnMainPlayVideo.addEventListener('click', toggleRecapPlayback);

  recapVideo.addEventListener('play', () => {
    stopMusic();
    playOverlay.classList.add('hidden');
    btnMainPlayVideo.innerHTML = '<span>⏸ Pause Video Recap</span>';
  });

  recapVideo.addEventListener('pause', () => {
    btnMainPlayVideo.innerHTML = '<span>▶ Lanjut Play Video</span>';
    if (recapVideo.currentTime === 0 || recapVideo.ended) {
      playOverlay.classList.remove('hidden');
    }
  });

  recapVideo.addEventListener('ended', () => {
    playOverlay.classList.remove('hidden');
    btnMainPlayVideo.innerHTML = '<span>🔁 Putar Ulang Video</span>';
    launchConfetti(85);
    startMusic();
    document.getElementById('chapter-orbs').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('btn-top-video').addEventListener('click', () => {
    document.getElementById('chapter-video').scrollIntoView({ behavior: 'smooth' });
    if (hasRealVideo && recapVideo.paused) {
      toggleRecapPlayback();
    }
  });

  document.getElementById('btn-skip-chapter').addEventListener('click', () => {
    if (!recapVideo.paused) recapVideo.pause();
    startMusic();
    document.getElementById('chapter-orbs').scrollIntoView({ behavior: 'smooth' });
  });

  /* =========================================================
     4. WEB AUDIO MUSIC-BOX BGM (CHAPTER 2 - 5)
  ========================================================= */
  let audioCtx = null;
  let isPlaying = false;
  let melodyTimer = null;
  let customAudioEl = null;

  const btnAudioToggle = document.getElementById('btn-audio-toggle');
  const audioIcon = document.getElementById('audio-icon');
  const audioLabel = document.getElementById('audio-label');

  const birthdayNotes = [
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.00, 1], [349.23, 2],
    [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.00, 1], [349.23, 1], [329.63, 1], [293.66, 2],
    [466.16, 0.75], [466.16, 0.25], [440.00, 1], [349.23, 1], [392.00, 1], [349.23, 2.2]
  ];

  function playChime(freq, durSec = 0.45) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durSec + 0.5);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + durSec + 0.55);
  }

  let noteIdx = 0;
  function loopMelody() {
    if (!isPlaying || customAudioEl) return;
    const [freq, beats] = birthdayNotes[noteIdx % birthdayNotes.length];
    const ms = beats * 420;
    playChime(freq, ms / 1000);
    noteIdx++;
    melodyTimer = setTimeout(loopMelody, ms);
  }

  function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    audioIcon.textContent = '🎶';
    audioLabel.textContent = 'Pause';
    if (customAudioEl) customAudioEl.play().catch(() => {});
    else loopMelody();
  }

  function stopMusic() {
    isPlaying = false;
    audioIcon.textContent = '🔇';
    audioLabel.textContent = 'BGM';
    clearTimeout(melodyTimer);
    if (customAudioEl) customAudioEl.pause();
  }

  btnAudioToggle.addEventListener('click', () => {
    if (isPlaying) {
      stopMusic();
    } else {
      if (!recapVideo.paused) recapVideo.pause();
      startMusic();
    }
  });

  /* =========================================================
     5. FLOATING WISH ORBS
  ========================================================= */
  const orbNotes = [
    {
      title: 'Bubble #1 — Vibenya Nyaman 🎀',
      msg: 'Kamu tuh punya cara bikin obrolan santai kerasa nyaman banget tanpa perlu effort, dan kalo kamu udah ngerasa nyaman sama obrolanku, pasti kamu jadi manja gitu AKUU SUKAAA >.<'
    },
    {
      title: 'Bubble #2 — Selera Humor Pas Asikkk >.< 🍓',
      msg: 'Always ada celetukan spontan darimu yang berhasil bikin suasana langsung cair.'
    },
    {
      title: 'Bubble #3 — Effort Diem-diem ✨',
      msg: 'Banyak hal yang kamu kerjain dengan rapi dan perfect tanpa perlu pamer dan itu keren bangett.'
    },
    {
      title: 'Bubble #4 — Vibe Positif 🌷',
      msg: 'Kehadiranmu bikin hidup aku berubah lebih baik, banyak hal dari kamu yang kamu ga sadar tapi merubah aku jadi lebih positif dan semangat lagi buat ngelakuin hal-hal yang aku suka.'
    },
    {
      title: 'Bubble #5 — Perfect Face! 🧸',
      msg: 'Kamu punya wajah yang perfect! wajah kamu itu selalu punya paras yang cantikk, kulitnya bersih, putih, '
    }
  ];

  const poppedSet = new Set();
  const orbBtns = document.querySelectorAll('.wish-orb');
  const orbChimes = [523.25, 587.33, 659.25, 783.99, 1046.5];

  orbBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.orb);
      poppedSet.add(idx);
      btn.classList.add('popped');
      playChime(orbChimes[idx], 0.4);

      document.getElementById('orb-progress').textContent = `${poppedSet.size} / 5 Bubble Kebuka`;
      document.getElementById('orb-title').textContent = orbNotes[idx].title;
      document.getElementById('orb-message').textContent = orbNotes[idx].msg;

      if (poppedSet.size === 5) launchConfetti(75);
    });
  });

  /* =========================================================
     6. COQUETTE BIRTHDAY CAKE (MIC BLOW + THUMB HOLD)
  ========================================================= */
  const flameCanvas = document.getElementById('flame-canvas');
  const fCtx = flameCanvas.getContext('2d');
  const blowFill = document.getElementById('blow-meter-fill');
  const btnMic = document.getElementById('btn-mic-blow');
  const btnHold = document.getElementById('btn-hold-blow');
  const btnRelight = document.getElementById('btn-relight');
  const cakeStatus = document.getElementById('cake-status');

  let candleLit = true;
  let blowPower = 0;
  let isHolding = false;
  let smokeList = [];
  let micStream = null;

  function renderFlame() {
    fCtx.clearRect(0, 0, flameCanvas.width, flameCanvas.height);
    const cx = flameCanvas.width / 2;
    const baseY = 124;

    if (candleLit) {
      if (isHolding) blowPower = Math.min(100, blowPower + 2.6);
      else if (!micStream) blowPower = Math.max(0, blowPower - 1.5);
      blowFill.style.width = `${blowPower}%`;

      if (blowPower >= 100) {
        candleLit = false;
        cakeStatus.textContent = '✨ Yeay! Lilinnya padam—semoga semua wish kamu tahun ini terkabul!';
        btnRelight.classList.remove('hidden');
        for (let i = 0; i < 22; i++) {
          smokeList.push({
            x: cx + (Math.random() - 0.5) * 8,
            y: 118 - i * 2,
            r: Math.random() * 4 + 3,
            vy: Math.random() * 0.9 + 0.6,
            alpha: 0.7
          });
        }
        playChime(783.99, 0.55);
        launchConfetti(130);
      } else {
        const flicker = Math.sin(Date.now() * 0.025) * 4 + blowPower * 0.26;
        const tilt = blowPower * 0.34;

        const grad = fCtx.createRadialGradient(cx + tilt, baseY - 25, 4, cx + tilt, baseY - 25, 44);
        grad.addColorStop(0, 'rgba(255, 235, 240, 0.92)');
        grad.addColorStop(0.5, 'rgba(255, 143, 171, 0.38)');
        grad.addColorStop(1, 'rgba(255, 143, 171, 0)');
        fCtx.fillStyle = grad;
        fCtx.beginPath();
        fCtx.arc(cx + tilt, baseY - 25, 44, 0, Math.PI * 2);
        fCtx.fill();

        fCtx.beginPath();
        fCtx.moveTo(cx, baseY);
        fCtx.quadraticCurveTo(cx - 15 + tilt * 0.5, baseY - 25, cx + tilt + flicker * 0.4, baseY - 55);
        fCtx.quadraticCurveTo(cx + 15 + tilt * 0.5, baseY - 25, cx, baseY);
        fCtx.fillStyle = '#ffbe55';
        fCtx.fill();

        fCtx.beginPath();
        fCtx.ellipse(cx + tilt * 0.25, baseY - 13, 5, 12, 0, 0, Math.PI * 2);
        fCtx.fillStyle = '#fff9fb';
        fCtx.fill();
      }
    } else {
      for (const s of smokeList) {
        s.y -= s.vy;
        s.x += Math.sin(s.y * 0.06) * 0.8;
        s.alpha -= 0.008;
        s.r += 0.14;
        if (s.alpha > 0) {
          fCtx.beginPath();
          fCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          fCtx.fillStyle = `rgba(255, 225, 235, ${s.alpha})`;
          fCtx.fill();
        }
      }
      smokeList = smokeList.filter((s) => s.alpha > 0);
    }
    requestAnimationFrame(renderFlame);
  }
  renderFlame();

  btnHold.addEventListener('pointerdown', () => { isHolding = true; });
  window.addEventListener('pointerup', () => { isHolding = false; });

  btnRelight.addEventListener('click', () => {
    candleLit = true;
    blowPower = 0;
    blowFill.style.width = '0%';
    btnRelight.classList.add('hidden');
    cakeStatus.textContent = 'Lilin nyala lagi — siap ditiup ulang!';
  });

  btnMic.addEventListener('click', async () => {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = mCtx.createMediaStreamSource(micStream);
      const analyser = mCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      btnMic.textContent = '🎙️ Mic Aktif (Tiup!)';
      cakeStatus.textContent = 'Tiup ke arah mic HP kamu sekarang...';

      function checkMic() {
        if (!candleLit || !micStream) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        blowPower = avg > 40 ? Math.min(100, blowPower + (avg - 34) * 0.48) : Math.max(0, blowPower - 1);
        requestAnimationFrame(checkMic);
      }
      checkMic();
    } catch {
      cakeStatus.textContent = 'Mic diblokir browser — pakai tombol "Tahan Jempol Buat Tiup" aja ya!';
    }
  });

  /* =========================================================
     7. PINK CONFETTI ENGINE
  ========================================================= */
  const confCanvas = document.getElementById('confetti-canvas');
  const cCtx = confCanvas.getContext('2d');
  let confettiList = [];

  function resizeConf() {
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
  }
  resizeConf();
  window.addEventListener('resize', resizeConf);

  function launchConfetti(count = 90) {
    const colors = ['#ffd1dc', '#ff8fab', '#fb6f92', '#ffffff', '#ffc2d1'];
    for (let i = 0; i < count; i++) {
      confettiList.push({
        x: confCanvas.width * 0.5 + (Math.random() - 0.5) * 200,
        y: confCanvas.height * 0.42,
        vx: (Math.random() - 0.5) * 11,
        vy: Math.random() * -10 - 3,
        size: Math.random() * 7 + 4,
        color: colors[i % colors.length],
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12
      });
    }
  }

  function renderConfetti() {
    cCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    for (const c of confettiList) {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.27;
      c.rot += c.vRot;
      cCtx.save();
      cCtx.translate(c.x, c.y);
      cCtx.rotate((c.rot * Math.PI) / 180);
      cCtx.fillStyle = c.color;
      cCtx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.6);
      cCtx.restore();
    }
    confettiList = confettiList.filter((c) => c.y < confCanvas.height + 30);
    requestAnimationFrame(renderConfetti);
  }
  renderConfetti();

  /* =========================================================
     8. 3D TILT POLAROID (TOUCH + MOUSE) & CUTE ILLUSTRATIONS
  ========================================================= */
  const polaroidCards = document.querySelectorAll('.polaroid-card');
  polaroidCards.forEach((card) => {
    const glare = card.querySelector('.polaroid-glare');
    const handleTilt = (clientX, clientY) => {
      const rect = card.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 18;
      const rotX = (0.5 - y) * 18;
      card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
      glare.style.opacity = '1';
      glare.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.45), transparent 65%)`;
    };

    card.addEventListener('mousemove', (e) => handleTilt(e.clientX, e.clientY));
    card.addEventListener('touchmove', (e) => handleTilt(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; glare.style.opacity = '0'; });
    card.addEventListener('touchend', () => { card.style.transform = ''; glare.style.opacity = '0'; });
  });

  function drawCoquetteCat(ctx, w, h, t) {
    ctx.fillStyle = '#2d1424';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 183, 197, 0.16)';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + 8, 92, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.sin(t * 0.004) * 4;
    ctx.fillStyle = '#fff5f7';
    ctx.beginPath();
    ctx.moveTo(100, 155 + bob); ctx.lineTo(112, 95 + bob); ctx.lineTo(148, 132 + bob); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(220, 155 + bob); ctx.lineTo(208, 95 + bob); ctx.lineTo(172, 132 + bob); ctx.fill();

    ctx.fillStyle = '#fb6f92';
    ctx.beginPath();
    ctx.ellipse(196, 114 + bob, 14, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(216, 124 + bob, 14, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff9fb';
    ctx.beginPath();
    ctx.ellipse(160, 175 + bob, 68, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    const blink = Math.sin(t * 0.003) > 0.96;
    ctx.fillStyle = '#291220';
    if (blink) {
      ctx.fillRect(128, 170 + bob, 16, 3);
      ctx.fillRect(176, 170 + bob, 16, 3);
    } else {
      ctx.beginPath();
      ctx.arc(136, 170 + bob, 7, 0, Math.PI * 2);
      ctx.arc(184, 170 + bob, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 143, 171, 0.55)';
    ctx.beginPath();
    ctx.ellipse(122, 184 + bob, 11, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(198, 184 + bob, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fb6f92';
    ctx.beginPath();
    ctx.arc(160, 182 + bob, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const artCanvases = document.querySelectorAll('.polaroid-art');
  function animatePolaroids(t) {
    artCanvases.forEach((cvs) => {
      if (cvs.classList.contains('hidden')) return;
      const ctx = cvs.getContext('2d');
      const idx = Number(cvs.dataset.art);
      const w = cvs.width;
      const h = cvs.height;

      if (idx === 0) {
        drawCoquetteCat(ctx, w, h, t);
      } else if (idx === 1) {
        ctx.fillStyle = '#291522';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fff5f7';
        ctx.beginPath();
        ctx.roundRect(108, 130, 104, 115, [10, 10, 32, 32]);
        ctx.fill();
        ctx.fillStyle = '#ff8fab';
        ctx.fillRect(114, 195, 92, 42);
        ctx.fillStyle = '#95d5b2';
        ctx.fillRect(114, 145, 92, 50);
      } else if (idx === 2) {
        ctx.fillStyle = '#210e1b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffd1dc';
        ctx.beginPath();
        ctx.arc(160, 155, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#210e1b';
        ctx.beginPath();
        ctx.arc(182 + Math.sin(t * 0.002) * 3, 142, 52, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#291220';
        ctx.fillRect(0, 0, w, h);
        const sway = Math.sin(t * 0.003) * 8;
        ctx.strokeStyle = '#95d5b2';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(160, 250);
        ctx.quadraticCurveTo(160 + sway, 185, 160 + sway * 1.2, 125);
        ctx.stroke();

        ctx.fillStyle = '#ff8fab';
        ctx.beginPath();
        ctx.arc(160 + sway * 1.2, 112, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    requestAnimationFrame(animatePolaroids);
  }
  requestAnimationFrame(animatePolaroids);

  /* =========================================================
     9. ENVELOPE, PINK GACHAPON & BIRTHDAY RECEIPT
  ========================================================= */
  const envelopeBox = document.getElementById('envelope-box');
  envelopeBox.addEventListener('click', () => {
    const opening = !envelopeBox.classList.contains('open');
    envelopeBox.classList.toggle('open');
    if (opening) playChime(659.25, 0.4);
  });

  const gachaPrizes = [
    { title: '1x Strawberry Matcha / Coffee Pass', desc: 'Bebas minta dibeliin minuman favorit kapan aja lagi butuh mood booster!' },
    { title: '1x Traktiran Makan Anti-Wacana', desc: 'Kamu yang pilih tempat atau menunya, anti jawab "terserah" sesukanya kamuu.' },
    { title: '1x Movie / Playlist Control Card', desc: 'Kamu pegang kendali penuh buat pilih tontonan bioskop dan setel lagu favorit kamu.' },
    { title: '1x Spontaneous Barang Lucu Voucher', desc: 'Waktu kita ketemu, kamu bebas mau liat barang lucu yang kamu lihat dan aku beliin waktu itu juga.' },
    { title: '1x Golden "No Questions Asked" Card', desc: 'Bisa dipakai buat minta bantuan apapun pas hari lagi sibuk.' }
  ];

  const gachaDome = document.querySelector('.gacha-dome');
  const gachaCrank = document.getElementById('gacha-crank');
  function spinGacha() {
    gachaCrank.classList.toggle('spun');
    gachaDome.classList.add('shaking');
    playChime(587.33, 0.25);
    setTimeout(() => {
      gachaDome.classList.remove('shaking');
      const pick = gachaPrizes[Math.floor(Math.random() * gachaPrizes.length)];
      document.getElementById('gacha-prize-title').textContent = pick.title;
      document.getElementById('gacha-prize-desc').textContent = pick.desc;
      playChime(880, 0.45);
      launchConfetti(60);
    }, 600);
  }
  gachaCrank.addEventListener('click', spinGacha);
  document.getElementById('btn-spin-gacha').addEventListener('click', spinGacha);

  function downloadReceiptPng() {
    const c = document.createElement('canvas');
    c.width = 680;
    c.height = 920;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fff9fb';
    ctx.fillRect(0, 0, 680, 920);
    ctx.strokeStyle = '#ff8fab';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 632, 872);

    ctx.fillStyle = '#2b1220';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px monospace';
    ctx.fillText("ARA'S UNIVERSE MART", 340, 110);
    ctx.fillStyle = '#9e2a53';
    ctx.font = '22px monospace';
    ctx.fillText('SPECIAL BIRTHDAY RECEIPT', 340, 150);

    ctx.fillText('------------------------------------', 340, 200);

    const items = [
      ['01. LEVEL UP AGE', '+1 YR'],
      ['02. MAIN CHARACTER VIBE', '100%'],
      ['03. PRETTY & CUTE', 'UNLIMITED'],
      ['04. OVERTHINKING TAX', '-Rp 0'],
      ['05. SWEET TREATS PASS', 'FREE']
    ];
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2b1220';
    ctx.font = '24px monospace';
    items.forEach(([label, val], i) => {
      const y = 265 + i * 65;
      ctx.fillText(label, 65, y);
      ctx.textAlign = 'right';
      ctx.fillText(val, 615, y);
      ctx.textAlign = 'left';
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9e2a53';
    ctx.fillText('------------------------------------', 340, 610);
    ctx.font = 'bold 28px monospace';
    ctx.fillText('TOTAL HAPPINESS : INFINITE', 340, 670);
    ctx.fillStyle = '#2b1220';
    ctx.font = '32px monospace';
    ctx.fillText('|||| || ||| |||| | ||| |||| ||', 340, 755);
    ctx.font = '22px monospace';
    ctx.fillText('THANK YOU FOR EXISTING', 340, 810);

    c.toBlob((blob) => triggerDownload(blob, 'Struk-Ulang-Tahun-Ara.png'), 'image/png');
  }

  document.getElementById('btn-save-receipt').addEventListener('click', downloadReceiptPng);

  /* =========================================================
     10. STUDIO & ASSETS DRAWER
  ========================================================= */
  const studioDrawer = document.getElementById('studio-drawer');
  const studioBackdrop = document.getElementById('studio-backdrop');
  function toggleStudio(open) {
    studioDrawer.classList.toggle('hidden', !open);
    studioBackdrop.classList.toggle('hidden', !open);
  }

  document.getElementById('btn-open-studio')?.addEventListener('click', () => toggleStudio(true));
  document.getElementById('btn-close-studio').addEventListener('click', () => toggleStudio(false));
  studioBackdrop.addEventListener('click', () => toggleStudio(false));

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.querySelector(`.tab-panel[data-panel="${btn.dataset.tab}"]`).classList.add('active');
    });
  });

  // Upload Main Recap Video (.mp4)
  document.getElementById('upload-recap-video').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    hasRealVideo = true;
    recapFallback.classList.add('hidden');
    recapVideo.classList.remove('hidden');
    recapVideo.src = URL.createObjectURL(file);
    playOverlay.classList.remove('hidden');
    btnMainPlayVideo.innerHTML = '<span>🎬 Play Video Recap</span>';
    toggleStudio(false);
  });

  document.getElementById('btn-apply-text').addEventListener('click', () => {
    const nameVal = document.getElementById('input-name').value.trim();
    const subVal = document.getElementById('input-subtitle').value.trim();
    const letterVal = document.getElementById('input-letter').value.trim();
    const senderVal = document.getElementById('input-sender').value.trim();

    if (nameVal) {
      document.getElementById('hero-name').textContent = nameVal;
      const clean = nameVal.replace(/^for\s+/i, '');
      document.getElementById('letter-recipient').textContent = `Buat ${clean},`;
      document.getElementById('wax-seal').textContent = clean.charAt(0).toUpperCase() || 'A';
    }
    if (subVal) document.getElementById('hero-subtitle').textContent = subVal;
    if (letterVal) {
      document.getElementById('letter-body').innerHTML = letterVal
        .split(/\n+/)
        .map((p) => `<p>${p}</p>`)
        .join('');
    }
    if (senderVal) document.getElementById('letter-sender').textContent = senderVal;
    toggleStudio(false);
  });

  document.getElementById('upload-mp3').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (customAudioEl) customAudioEl.pause();
    clearTimeout(melodyTimer);
    customAudioEl = new Audio(URL.createObjectURL(file));
    customAudioEl.loop = true;
    if (isPlaying) customAudioEl.play();
  });

  document.getElementById('upload-media').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const slot = Number(document.getElementById('polaroid-slot-select').value);
    const card = polaroidCards[slot];
    const art = card.querySelector('.polaroid-art');
    const img = card.querySelector('.polaroid-img');
    const vid = card.querySelector('.polaroid-video');
    const url = URL.createObjectURL(file);

    art.classList.add('hidden');
    if (file.type.startsWith('video/')) {
      img.classList.add('hidden');
      vid.src = url;
      vid.classList.remove('hidden');
      vid.play();
    } else {
      vid.pause();
      vid.classList.add('hidden');
      img.src = url;
      img.classList.remove('hidden');
    }
  });

  document.getElementById('btn-reset-media').addEventListener('click', () => {
    polaroidCards.forEach((card) => {
      card.querySelector('.polaroid-art').classList.remove('hidden');
      card.querySelector('.polaroid-img').classList.add('hidden');
      const v = card.querySelector('.polaroid-video');
      v.pause();
      v.classList.add('hidden');
    });
  });

  /* =========================================================
     11. ONE-CLICK EXPORT ASSETS (.PNG, .WAV, .WEBM)
  ========================================================= */
  const exportStatus = document.getElementById('export-status');
  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  document.getElementById('btn-dl-receipt').addEventListener('click', () => {
    downloadReceiptPng();
    exportStatus.textContent = '✅ Struk Ulang Tahun .png berhasil diunduh!';
  });

  document.getElementById('btn-dl-poster').addEventListener('click', () => {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1350;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, '#38162d');
    bg.addColorStop(1, '#160a13');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = '#ff8fab';
    ctx.lineWidth = 5;
    ctx.strokeRect(54, 54, 972, 1242);

    ctx.fillStyle = '#ffd1dc';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("PINK EDITION • ARA'S BIRTHDAY", 540, 180);

    ctx.font = 'bold 116px Georgia, serif';
    ctx.fillText('Happy Birthday,', 540, 360);
    ctx.fillText('Ara', 540, 490);

    ctx.fillStyle = '#ff8fab';
    ctx.beginPath();
    ctx.arc(540, 770, 180, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5f7';
    ctx.font = '32px Georgia, serif';
    ctx.fillText('Wishing you a year full of warmth, laughs & good vibes.', 540, 1110);

    c.toBlob((blob) => {
      triggerDownload(blob, 'Ara-Pink-Birthday-Poster.png');
      exportStatus.textContent = '✅ Poster Pink .png berhasil diunduh!';
    }, 'image/png');
  });

  document.getElementById('btn-dl-sticker').addEventListener('click', () => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 640;
    const ctx = c.getContext('2d');
    ctx.scale(2, 2);
    ctx.fillStyle = '#fff5f7';
    ctx.beginPath();
    ctx.moveTo(100, 155); ctx.lineTo(112, 95); ctx.lineTo(148, 132); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(220, 155); ctx.lineTo(208, 95); ctx.lineTo(172, 132); ctx.fill();
    ctx.fillStyle = '#fb6f92';
    ctx.beginPath();
    ctx.ellipse(196, 114, 14, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(216, 124, 14, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9fb';
    ctx.beginPath();
    ctx.ellipse(160, 175, 68, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#291220';
    ctx.beginPath();
    ctx.arc(136, 170, 7, 0, Math.PI * 2);
    ctx.arc(184, 170, 7, 0, Math.PI * 2);
    ctx.fill();

    c.toBlob((blob) => {
      triggerDownload(blob, 'Ara-Coquette-Cat-Sticker.png');
      exportStatus.textContent = '✅ Stiker Kucing Transparan .png berhasil diunduh!';
    }, 'image/png');
  });

  document.getElementById('btn-dl-audio').addEventListener('click', async () => {
    exportStatus.textContent = '⏳ Merender audio melodi...';
    const sr = 44100;
    const off = new OfflineAudioContext(1, sr * 10.5, sr);
    let cursor = 0.2;
    for (const [freq, beats] of birthdayNotes) {
      const dur = beats * 0.41;
      const osc = off.createOscillator();
      const gain = off.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, cursor);
      gain.gain.setValueAtTime(0.001, cursor);
      gain.gain.exponentialRampToValueAtTime(0.28, cursor + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, cursor + dur + 0.45);
      osc.connect(gain);
      gain.connect(off.destination);
      osc.start(cursor);
      osc.stop(cursor + dur + 0.5);
      cursor += dur;
    }
    const buf = await off.startRendering();
    const numSamples = buf.length;
    const arr = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(arr);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); view.setUint32(4, 36 + numSamples * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, sr, true); view.setUint32(28, sr * 2, true); view.setUint16(32, 2, true);
    view.setUint16(34, 16, true); wr(36, 'data'); view.setUint32(40, numSamples * 2, true);
    const ch = buf.getChannelData(0);
    for (let i = 0, o = 44; i < numSamples; i++, o += 2) {
      const s = Math.max(-1, Math.min(1, ch[i]));
      view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    triggerDownload(new Blob([arr], { type: 'audio/wav' }), 'Happy-Birthday-Ara.wav');
    exportStatus.textContent = '✅ Audio .wav berhasil diunduh!';
  });

  document.getElementById('btn-dl-video').addEventListener('click', () => {
    exportStatus.textContent = '🎬 Merekam video bumper (3.5 detik)...';
    const vc = document.createElement('canvas');
    vc.width = 720;
    vc.height = 720;
    const vctx = vc.getContext('2d');
    const rec = new MediaRecorder(vc.captureStream(30), { mimeType: 'video/webm' });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      triggerDownload(new Blob(chunks, { type: 'video/webm' }), 'Bumper-Recap-Ara.webm');
      exportStatus.textContent = '✅ Video bumper .webm berhasil diunduh!';
    };
    rec.start();
    const start = performance.now();
    function frame(now) {
      const el = now - start;
      vctx.fillStyle = '#1d0c18';
      vctx.fillRect(0, 0, 720, 720);
      for (let i = 0; i < 4; i++) {
        const r = 95 + i * 44 + Math.sin(el * 0.004 + i) * 10;
        vctx.strokeStyle = `rgba(255, 143, 171, ${0.4 - i * 0.07})`;
        vctx.lineWidth = 3;
        vctx.beginPath();
        vctx.arc(360, 340, r, 0, Math.PI * 2);
        vctx.stroke();
      }
      vctx.fillStyle = '#ffd1dc';
      vctx.font = 'bold 62px Georgia, serif';
      vctx.textAlign = 'center';
      vctx.fillText('Happy Birthday, Ara', 360, 345);
      vctx.fillStyle = '#fff5f7';
      vctx.font = '24px sans-serif';
      vctx.fillText('Pink Little Universe Edition', 360, 405);
      if (el < 3500) requestAnimationFrame(frame);
      else rec.stop();
    }
    requestAnimationFrame(frame);
  });
});