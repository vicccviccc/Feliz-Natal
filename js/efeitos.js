(() => {
  const sky = document.querySelector("#ceu");
  const front = document.querySelector("#particulas");
  const ctx = sky.getContext("2d");
  const fx = front.getContext("2d");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = document.querySelector("#motion");
  let w, h, flakes, stars, sparks = [], stamp = 0, timer = 0, frame;
  let paused = media.matches, manual = false;
  const rand = (a, b) => a + Math.random() * (b - a);
  const make = (count, fn) => Array.from({length: count}, fn);
  const circle = (c,x,y,r) => {
    c.beginPath();
    c.arc(x,y,r,0,Math.PI*2);
    c.fill();
  };

  function resize() {
    w = innerWidth;
    h = innerHeight;
    const scale = Math.min(2, devicePixelRatio || 1);
    for (const canvas of [sky,front]) {
      canvas.width = w * scale;
      canvas.height = h * scale;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      canvas.getContext("2d").scale(scale,scale);
    }
    stars = make(Math.min(450, w*h/2600), () => ({
      x:rand(0,w), y:rand(0,h*.75), r:rand(.25,1.4), phase:rand(0,7), bright:Math.random() < .105
    }));
    flakes = make(Math.min(170, 50 + w*h/10000), () => ({
      x:rand(0,w), y:rand(0,h), r:rand(.5,2.9), phase:rand(0,7), speed:rand(11,32)
    }));
    paint(0);
  }

  function glint(c,x,y,r) {
    c.beginPath();
    c.moveTo(x-r,y);
    c.quadraticCurveTo(x,y,x,y-r*1.4);
    c.quadraticCurveTo(x,y,x+r,y);
    c.quadraticCurveTo(x,y,x,y+r*1.4);
    c.quadraticCurveTo(x,y,x-r,y);
    c.fill();
  }

  function paint(dt) {
    timer += dt;
    ctx.clearRect(0,0,w,h);
    const scene = document.body.dataset.scene;
    for (const s of stars) {
      ctx.globalAlpha = .55 + .39 * Math.sin(timer*1.5 + s.phase);
      ctx.fillStyle = s.bright ? "#ffe8b4" : "#f2f7ff";
      if (s.bright) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#ffe397";
        glint(ctx,s.x,s.y,2+s.r*2);
        ctx.shadowBlur = 0;
      } else circle(ctx,s.x,s.y,s.r);
    }
    if (scene === "inicio" && !paused) {
      const t = (timer+.1) % 8.5;
      if (t<1.4) {
        ctx.globalAlpha = Math.sin(t/1.4*Math.PI);
        const x = w*(.96 - t*.42);
        const y = h*(.03 + t*.21);
        const g = ctx.createLinearGradient(x,y,x+w*.17,y-h*.085);
        g.addColorStop(0,"#fff6d8");
        g.addColorStop(1,"#ffe5a000");
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(x+w*.17,y-h*.085);
        ctx.stroke();
        ctx.fillStyle = "#fff3bf";
        circle(ctx,x,y,1.7);
      }
    }
    for (const f of flakes) {
      const speed = f.speed + f.r*6;
      f.x += dt*(9*Math.cos(timer*.8 + f.phase) - 5);
      f.y += dt * speed;
      if (f.y>h+10) { f.y = -8; f.x = rand(0,w); }
      if (f.x< -5) f.x = w+5;
      ctx.globalAlpha = .37+.2*Math.cos(f.phase+timer)+f.r*.07;
      ctx.fillStyle = "#fff";
      if (scene === "flor") {
        ctx.fillStyle = "#ffd7bd";
        ctx.beginPath();
        ctx.ellipse(f.x,f.y,f.r*.85,f.r*2.2,timer+f.phase,0,Math.PI*2);
        ctx.fill();
      } else if (scene === "cristal" || scene === "estrela") {
        ctx.fillStyle = scene === "estrela" ? "#ffdf6e" : (f.phase>4?"#ff67ae":"#76faff");
        glint(ctx,f.x,f.y,f.r*2);
      } else {
        circle(ctx,f.x,f.y,f.r*.86);
        if (f.r>2.45) {
          ctx.globalAlpha *= .16;
          circle(ctx,f.x,f.y,f.r*1.9);
        }
      }
    }
    if (scene === "inicio") {
      const box = document.getElementById("presente").getBoundingClientRect();
      for (let n=0; n<62; n++) {
        const cycle = (timer*.22 + n*.618)%1;
        const x = w/2 + Math.sin(n*14.41+timer*.5)*box.width*(.46 + n%11/20);
        const y = box.bottom + (n%7-3)*5 - box.height*1.13*cycle;
        ctx.fillStyle = "#ffdb75";
        ctx.globalAlpha = Math.sin(cycle*Math.PI);
        ctx.shadowBlur = 7;
        ctx.shadowColor = "#ffc500";
        if (n%6===0) glint(ctx,x,y,3.3);
        else circle(ctx,x,y,n%3*.55+.5);
      }
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    fx.clearRect(0,0,w,h);
    sparks = sparks.filter(s => {
      s.age += dt;
      if (s.age>s.life) return false;
      s.x += s.vx*dt;
      s.y += s.vy*dt;
      s.vy += 200*dt;
      fx.globalAlpha = 1-s.age/s.life;
      fx.fillStyle = s.color;
      if (s.r>3) glint(fx,s.x,s.y,s.r*1.5);
      else circle(fx,s.x,s.y,s.r);
      return true;
    });
  }

  function loop(now) {
    if (paused || document.hidden) return;
    if (now-stamp >= 1000/48) {
      paint(Math.min(.055,(now-stamp)/1000));
      stamp = now;
    }
    frame = requestAnimationFrame(loop);
  }
  // Um único vídeo por vez. A música continua independente do fundo.
  const background = document.querySelector("#fundo");
  const video = background.querySelector("video");
  let clip;

  function hideVideo() {
    document.body.classList.remove("com-video");
    background.classList.remove("visible");
  }

  function syncVideo() {
    if (!clip || paused || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute("src")) {
      video.muted = true;
      video.src = "assets/videos/" + clip;
    }
    document.body.classList.add("com-video");
    if (video.paused) video.play().catch(error => {
      // Se o aparelho bloquear a reprodução, permanece o fundo do tema.
      if (error.name !== "AbortError" && video.paused) hideVideo();
    });
  }

  function setVideo(file) {
    if (clip === file) return;
    clip = file;
    hideVideo();
    video.pause();
    video.removeAttribute("src");
    video.load();
    syncVideo();
  }

  video.addEventListener("playing", () => {
    if (clip && !paused && !video.paused) background.classList.add("visible");
  });
  video.addEventListener("error", hideVideo);
  window.addEventListener("pageshow", syncVideo);
  function sync() {
    syncVideo();
    document.body.classList.toggle("paused",paused);
    motion.setAttribute("aria-pressed",String(paused));
    motion.title = paused ? "Ativar animações" : "Pausar animações";
    motion.setAttribute("aria-label",motion.title);
    cancelAnimationFrame(frame);
    if (paused) sparks = [];
    paint(0);
    if (!paused && !document.hidden) frame = requestAnimationFrame(loop);
  }
  motion.addEventListener("click",() => { manual = true; paused = !paused; sync(); });
  media.addEventListener("change",() => { if (!manual) { paused = media.matches; sync(); } });
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("resize",resize);
  window.efeitos = {
    get parado() { return paused; },
    fundo:setVideo,
    redesenhar:() => paint(0),
    brilho(element,colors=["#fff6cf","#ffcf47","#fff","#ff9639"]) {
      if (paused) return;
      const rect = element.getBoundingClientRect();
      for (let i=0;i<72;i++) {
        const angle = rand(-Math.PI,Math.PI);
        const speed = rand(60,360);
        sparks.push({x:rect.x+rect.width*.5, y:rect.y+rect.height*.5, age:0, life:rand(.65,1.7),
          vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed-65, r:rand(1,6),
          color:colors[i%colors.length]});
      }
    }
  };
  resize();
  sync();
})();
