/* ==========================================================
   script.js — Valentine "Will You?" interactive logic
   ========================================================== */

(() => {
  "use strict";

  // ——— DOM refs ———
  const noBtn        = document.getElementById("noBtn");
  const yesBtn       = document.getElementById("yesBtn");
  const askCard       = document.getElementById("askCard");
  const yesCard       = document.getElementById("yesCard");
  const popupOverlay  = document.getElementById("popupOverlay");
  const popupClose    = document.getElementById("popupClose");
  const galleryBtn    = document.getElementById("galleryBtn");
  const heartsBg      = document.getElementById("heartsBg");
  const confettiCanvas= document.getElementById("confettiCanvas");

  // ——— 0) PASSWORD GATE ———
  const passwordOverlay = document.getElementById("passwordOverlay");
  const passwordInput   = document.getElementById("passwordInput");
  const passwordSubmit  = document.getElementById("passwordSubmit");
  const passwordError   = document.getElementById("passwordError");
  const SECRET = "mycrazyasshotboyfriend";

  // Check if already unlocked this session
  if (sessionStorage.getItem("valentineUnlocked") === "true") {
    passwordOverlay.classList.add("hidden");
  }

  function tryPassword() {
    const val = passwordInput.value.trim().toLowerCase();
    if (val === SECRET) {
      sessionStorage.setItem("valentineUnlocked", "true");
      passwordOverlay.classList.add("fade-out");
      setTimeout(() => passwordOverlay.classList.add("hidden"), 700);
    } else {
      passwordError.classList.remove("hidden");
      passwordError.style.animation = "none";
      void passwordError.offsetHeight;
      passwordError.style.animation = "headShake 0.5s ease";
      passwordInput.value = "";
      passwordInput.focus();
    }
  }

  passwordSubmit.addEventListener("click", tryPassword);
  passwordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") tryPassword();
  });

  // ——— 1) FLOATING HEARTS BACKGROUND ———
  function spawnHeart() {
    const heart = document.createElement("span");
    heart.classList.add("floating-heart");
    heart.textContent = ["💕", "💖", "💗", "❤️", "💘", "💝", "🩷"][Math.floor(Math.random() * 7)];
    heart.style.left = Math.random() * 100 + "%";
    heart.style.fontSize = (16 + Math.random() * 22) + "px";
    const duration = 6 + Math.random() * 8;
    heart.style.animationDuration = duration + "s";
    heart.style.animationDelay = Math.random() * 2 + "s";
    heartsBg.appendChild(heart);
    setTimeout(() => heart.remove(), (duration + 2) * 1000);
  }
  // Spawn hearts continuously
  setInterval(spawnHeart, 400);
  for (let i = 0; i < 12; i++) setTimeout(spawnHeart, i * 200);

  // ——— 2) THE UNKILLABLE "NO" BUTTON ———
  let noEscapeCount = 0;
  const funnyMessages = [
    "Nope! 😂",
    "Not happening!",
    "Try again~ 💕",
    "Can't catch me!",
    "Wrong button! 😏",
    "Hehe~ 🙈",
    "So close!",
    "Almost! 😜"
  ];

  function getRandomPosition() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const btnW = noBtn.offsetWidth || 120;
    const btnH = noBtn.offsetHeight || 50;
    const margin = 10;
    const x = margin + Math.random() * (vw - btnW - margin * 2);
    const y = margin + Math.random() * (vh - btnH - margin * 2);
    return { x, y };
  }

  function runAway() {
    noEscapeCount++;
    const { x, y } = getRandomPosition();
    noBtn.style.position = "fixed";
    noBtn.style.left = x + "px";
    noBtn.style.top = y + "px";
    noBtn.style.zIndex = "1000";
    noBtn.style.transition = "none"; // instant teleport

    // After 3rd dodge, grow the Yes button to make it even more obvious
    if (noEscapeCount >= 3) {
      const scale = 1 + (noEscapeCount - 2) * 0.08;
      yesBtn.style.transform = `scale(${Math.min(scale, 1.5)})`;
    }

    // Show a cheeky tooltip on the no button
    noBtn.textContent = funnyMessages[noEscapeCount % funnyMessages.length];
    setTimeout(() => { noBtn.textContent = "No 💔"; }, 800);
  }

  // Mouse: dodge on hover
  noBtn.addEventListener("mouseenter", runAway);
  noBtn.addEventListener("mouseover", runAway);

  // Touch: dodge on touch start (mobile)
  noBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    runAway();
  }, { passive: false });

  // If somehow clicked (keyboard Tab+Enter), show popup
  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    popupOverlay.classList.remove("hidden");
  });

  // Close popup
  popupClose.addEventListener("click", () => {
    popupOverlay.classList.add("hidden");
  });
  popupOverlay.addEventListener("click", (e) => {
    if (e.target === popupOverlay) popupOverlay.classList.add("hidden");
  });

  // ——— 3) YES BUTTON — CELEBRATION ———
  yesBtn.addEventListener("click", () => {
    // Swap cards
    askCard.classList.add("hidden");
    yesCard.classList.remove("hidden");
    yesCard.style.animation = "none";
    void yesCard.offsetHeight; // reflow
    yesCard.style.animation = "cardEntry 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both";

    // Hide the rogue No button
    noBtn.style.display = "none";

    // Fire confetti
    launchConfetti();

    // Extra burst of hearts
    for (let i = 0; i < 25; i++) setTimeout(spawnHeart, i * 80);
  });

  // Gallery button → go to page2
  if (galleryBtn) {
    galleryBtn.addEventListener("click", () => {
      window.location.href = "page2.html";
    });
  }

  // ——— 4) CONFETTI ENGINE (pure Canvas) ———
  const ctx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiRunning = false;

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  const CONFETTI_COLORS = [
    "#e91e63", "#f06292", "#f8bbd0", "#ff4081",
    "#ff80ab", "#c2185b", "#ad1457", "#fce4ec",
    "#ffcdd2", "#ff1744", "#d50000", "#ff5252",
    "#FFD700", "#FFA500", "#FF69B4", "#ffffff"
  ];

  function randomConfetti() {
    return {
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * confettiCanvas.height * 0.5,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 4,
      vy: 2 + Math.random() * 4,
      gravity: 0.05 + Math.random() * 0.05,
      opacity: 1,
      decay: 0.003 + Math.random() * 0.003,
      shape: Math.random() > 0.5 ? "rect" : "circle"
    };
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.rotSpeed;
      p.opacity -= p.decay;
      if (p.opacity <= 0 || p.y > confettiCanvas.height + 40) {
        confettiPieces.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (confettiPieces.length > 0) {
      requestAnimationFrame(drawConfetti);
    } else {
      confettiRunning = false;
    }
  }

  function launchConfetti() {
    // 3 bursts
    const totalPieces = 200;
    for (let i = 0; i < totalPieces; i++) {
      confettiPieces.push(randomConfetti());
    }
    // Delayed second burst
    setTimeout(() => {
      for (let i = 0; i < 120; i++) confettiPieces.push(randomConfetti());
    }, 600);
    // Third burst
    setTimeout(() => {
      for (let i = 0; i < 80; i++) confettiPieces.push(randomConfetti());
    }, 1200);

    if (!confettiRunning) {
      confettiRunning = true;
      drawConfetti();
    }
  }

  // ——— 5) PREVENT "No" via keyboard access ———
  noBtn.addEventListener("focus", () => {
    // If focused via Tab, immediately blur and move
    runAway();
    noBtn.blur();
    yesBtn.focus();
  });

})();
