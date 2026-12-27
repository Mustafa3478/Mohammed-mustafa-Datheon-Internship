(() => {
  if (typeof document === "undefined") return;
  const layer = document.createElement("div");
  layer.className = "weather-effects";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `
    <div class="flame-glow"></div>
    <svg class="flame-art" viewBox="0 0 1200 240" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="flame-outer" x1="0" y1="1" x2="0" y2="0">
          <stop stop-color="#ffb343"/><stop offset=".45" stop-color="#f45d28"/><stop offset="1" stop-color="#b52230" stop-opacity=".3"/>
        </linearGradient>
        <linearGradient id="flame-inner" x1="0" y1="1" x2="0" y2="0">
          <stop stop-color="#ffe5a0"/><stop offset=".55" stop-color="#ff9b35"/><stop offset="1" stop-color="#f25529" stop-opacity=".2"/>
        </linearGradient>
      </defs>
      <path fill="url(#flame-outer)" d="M0 240V116Q18 150 30 158Q26 101 60 59Q50 114 82 147Q101 126 108 87Q130 120 124 160Q155 137 168 75Q185 116 179 151Q210 133 224 93Q220 155 249 166Q260 125 292 94Q277 145 308 166Q324 142 333 101Q345 130 352 163Q380 142 390 60Q412 110 405 151Q434 135 450 86Q447 146 476 166Q497 124 515 99Q507 141 534 165Q555 140 571 69Q589 116 582 151Q609 135 624 94Q622 151 648 167Q667 124 691 84Q679 141 711 165Q728 134 738 99Q755 130 756 162Q786 140 801 70Q820 111 816 151Q846 136 862 88Q855 142 884 163Q907 124 925 95Q916 145 944 164Q969 136 977 65Q999 114 993 150Q1022 138 1038 92Q1035 148 1061 165Q1083 127 1103 93Q1098 143 1123 163Q1145 131 1158 75Q1177 111 1170 153Q1188 137 1200 112V240Z"/>
      <path fill="url(#flame-inner)" d="M0 240V196Q25 212 43 170Q49 201 72 205Q91 186 101 157Q105 197 131 207Q154 190 168 163Q170 197 193 207Q216 188 230 166Q232 198 258 208Q279 184 292 160Q295 199 318 208Q341 184 355 167Q358 199 384 209Q407 182 421 160Q424 197 449 208Q475 183 485 167Q487 200 516 210Q539 184 550 162Q553 200 578 208Q603 184 615 164Q619 200 645 208Q668 185 681 163Q685 198 711 209Q735 183 748 166Q751 199 777 208Q801 184 814 162Q818 200 843 210Q866 183 880 166Q884 200 908 209Q933 183 946 164Q949 200 975 209Q1000 183 1011 164Q1017 200 1040 208Q1064 183 1078 164Q1081 199 1106 209Q1130 183 1142 164Q1148 199 1173 208Q1190 194 1200 178V240Z"/>
    </svg>
    <canvas></canvas>`;
  document.body.prepend(layer);
  const canvas = layer.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0, height = 0, particles = [], frame = 0, mode = "none", lastTime = 0;
  function resize() {
    width = window.innerWidth; height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function seed() {
    const count = Math.min(110, Math.max(30, Math.round(width * height / 13000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      size: 1 + Math.random() * 3, speed: 18 + Math.random() * 45,
      phase: Math.random() * Math.PI * 2
    }));
  }
  function draw(time) {
    const dt = Math.min((time - (lastTime || time)) / 1000, .05);
    lastTime = time;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      if (mode === "snow") {
        p.y += p.speed * dt;
        p.x += Math.sin(time / 900 + p.phase) * 14 * dt;
        if (p.y > height + 8) { p.y = -8; p.x = Math.random() * width; }
        ctx.fillStyle = "rgba(220,238,255,.8)";
      } else {
        p.y -= p.speed * 1.6 * dt;
        p.x += Math.sin(time / 600 + p.phase) * 20 * dt;
        if (p.y < height * .42) { p.y = height + 5; p.x = Math.random() * width; }
        ctx.fillStyle = "rgba(255,174,77,.85)";
      }
      ctx.beginPath();
      if (mode === "snow" && p.size > 2.7) {
        ctx.strokeStyle = "rgba(225,242,255,.85)";
        ctx.lineWidth = .8;
        for (let arm = 0; arm < 6; arm++) {
          const angle = arm * Math.PI / 3;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + Math.cos(angle) * p.size * 1.5, p.y + Math.sin(angle) * p.size * 1.5);
        }
        ctx.stroke();
      } else {
        ctx.arc(p.x, p.y, mode === "heat" ? p.size * .65 : p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (!motion.matches && mode !== "none") frame = requestAnimationFrame(draw);
  }
  function restart() {
    cancelAnimationFrame(frame); lastTime = 0;
    resize(); seed(); ctx.clearRect(0, 0, width, height);
    if (mode !== "none") {
      if (motion.matches) draw(0);
      else frame = requestAnimationFrame(draw);
    }
  }
  window.setWeatherEffect = effect => {
    if (mode === effect) return;
    mode = effect;
    document.body.dataset.weatherEffect = effect;
    restart();
  };
  window.addEventListener("resize", restart);
  motion.addEventListener("change", restart);
})();
