(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const chapters = {
    flor: {
      title: "A flor da Orihime",
      file: "orihime.webp",
      video: "orihime.mp4",
      alt: "Orihime de gorro verde, luvas e cachecol branco, em uma ilustração de inverno de Bleach.",
      icon: "flower",
      ratio: "2106/3026",
      text: "Se a Orihime me emprestasse o poder dela por um minutinho, eu já sei o que ia fazer.",
      reveal: "Eu ia rejeitar qualquer dia que te fizesse duvidar do teu talento. Se tu visse teus desenhos com os meus olhos por cinco minutos, ia entender.",
      action: "Tocar na flor",
      next: "Ir pra Zaun",
      colors: ["#ffedab","#ffb288","#ffecde","#ffe3e9"]
    },
    cristal: {
      title: "O cristal da Jinx",
      file: "jinx.jpg",
      video: "jinx.mp4",
      alt: "Jinx sorrindo, com os olhos rosados e uma trança azul sobre o ombro.",
      icon: "gem",
      ratio: "1/1",
      text: "Pedi pra Jinx ligar o pisca-pisca. Ela olhou pra tomada, riu e apareceu com um cristal Hextec.",
      reveal: "Acendeu, Caju! A árvore, a rua e metade de Zaun. E a Jinx ainda me solta um “quer que pisque?”",
      action: "Acender o cristal",
      next: "Bora pra Morioh",
      colors: ["#71ffff","#ff6ac2","#85cfff","#ffe3ff"]
    },
    estrela: {
      title: "Caju’s Bizarre Christmas",
      file: "jojo.webp",
      video: "josuke.mp4",
      alt: "Josuke à frente de seus amigos em uma ilustração de Diamond Is Unbreakable.",
      icon: "star",
      ratio: "2200/3091",
      text: "Eu sei que tu tá gostando de JoJo. O que tu ainda não sabe é que eu já descobri qual seria o teu Stand.",
      name: "「 CARTA DE MARIA 」",
      reveal: "Tudo que tu desenha sai da tela de quem recebe a imagem. Desenha uma rabanada e me manda aqui rapidinho. É pra eu testar um negócio KKKKKK",
      action: "Revelar meu Stand",
      next: "Ver a última surpresa",
      colors: ["#ffe349","#ff7fc1","#ffac1f","#b5a0fe"]
    }
  };
  const route = ["inicio", ...Object.keys(chapters), "envelope", "carta"];
  const found = new Set();
  const poster = $("#postal");
  const photo = $("#ilustracao");
  const button = $("#coletar");
  const message = $("#mensagem");
  const curtain = $("#cortina");
  const menu = $("#mapa");
  const fx = window.efeitos;
  let current = "inicio";
  let busy = false;

  for (let n = 0; n < 10; n++) {
    const bulb = document.createElement("i");
    bulb.style.setProperty("--bulb",["#ff4181","#42eefa","#ffe652","#64ffab"][n%4]);
    bulb.style.animationDelay = -(n%4)*.4+"s";
    bulb.style.top = [6,32,52,65,72,72,65,52,32,6][n]+"%";
    $(".bulbs").append(bulb);
  }

  function updateNav() {
    $("#menu").hidden = current === "inicio";
    $(".collection").hidden = !chapters[current];
    $$("button[data-scene]").forEach(item => {
      const target = item.dataset.scene;
      item.disabled = route.indexOf(target) > found.size + 1;
      item.classList.toggle("found",found.has(target));
      if (target === current || (current === "carta" && target === "envelope")) {
        item.setAttribute("aria-current","step");
      } else item.removeAttribute("aria-current");
    });
  }

  function setChapter() {
    const chapter = chapters[current];
    const open = found.has(current);
    $(".layout").classList.toggle("found",open);
    $("#chapter-title").textContent = chapter.title;
    if (photo.dataset.file !== chapter.file) {
      photo.dataset.file = chapter.file;
      photo.alt = chapter.alt;
      photo.style.setProperty("--ratio",chapter.ratio);
      photo.src = "assets/" + chapter.file;
    }
    $(".sticker .icon").className = "icon "+(open?"check":chapter.icon);
    const action = open ? chapter.next : chapter.action;
    poster.setAttribute("aria-label",chapter.alt+" "+action);
    message.replaceChildren();
    if (open && chapter.name) {
      const name = document.createElement("strong");
      name.textContent = chapter.name;
      message.append(name);
    }
    message.append(open ? chapter.reveal : chapter.text);
    button.innerHTML = '<i class="icon '+(open?nextIcon():chapter.icon)+'"></i>';
    button.append(action);
  }

  function nextIcon() {
    return chapters[route[route.indexOf(current)+1]]?.icon || "mail";
  }

  function showScene(scene) {
    current = scene;
    const part = chapters[scene] ? $("#capitulo") : $("#"+scene);
    document.body.dataset.scene = scene;
    fx.fundo(chapters[scene]?.video);
    $$(".scene").forEach(section => section.hidden = section !== part);
    if (chapters[scene]) setChapter();
    if (scene === "carta") $("#foto").src = "assets/caju.webp";
    if (scene === "inicio") found.clear();
    updateNav();
    window.scrollTo({top:0,behavior:"instant"});
    part.querySelector("h1,h2").focus({preventScroll:true});
    fx.redesenhar();
    const next = route[route.indexOf(scene)+1];
    if (chapters[next] || next === "carta") {
      const warmup = new Image();
      warmup.src = "assets/" + (chapters[next]?.file || "caju.webp");
    }
  }

  function go(scene, kind) {
    if (busy) return;
    menu.close();
    if (scene === current) return;
    if (fx.parado) return showScene(scene);
    busy = true;
    const reset = () => {
      gsap.set(".lid,.shine,.seal,.flap,.paper,#presente,.envelope", {clearProps:"transform,opacity,visibility"});
      busy = false;
    };
    const tl = gsap.timeline({onComplete:reset});
    if (kind === "gift") {
      tl.to("#presente",{duration:.09,rotation:6,yoyo:true,repeat:3})
        .to(".shine",{duration:.01,opacity:0})
        .call(() => fx.brilho($("#presente")))
        .to(".lid",{duration:.55,yPercent:-170,xPercent:36,rotation:29,ease:"power3.out"},"<")
        .to(".lid",{duration:.36,opacity:0},"<.18")
        .to("#presente",{duration:.28,scale:1.12},"<");
    } else if (kind === "letter") {
      tl.to(".seal",{duration:.25,scale:1.35,opacity:0})
        .to(".flap",{duration:.44,rotationX:178,ease:"power2.inOut"})
        .call(() => fx.brilho($("#selo")))
        .to(".paper",{duration:.45,yPercent:-62,ease:"power2.out"});
    }
    curtain.style.background = kind ? "radial-gradient(circle,#fffbea,#ffdfb8)" : "#0c1330";
    tl.to(curtain,{duration:kind ? .38 : .19,opacity:1,ease:"power1.in"},kind?"-=.26":0)
      .call(() => showScene(scene))
      .to(curtain,{duration:kind ? .48 : .25,opacity:0,ease:"power2.out"});
    if (chapters[scene]) tl.from(".description > *",{y:16,opacity:0,duration:.38,stagger:.07,clearProps:"transform,opacity"},"<");
    if (scene === "carta") tl.from(".letter",{y:35,opacity:0,duration:.48,clearProps:"transform,opacity"},"<");
    tl.eventCallback("onUpdate",() => { if (fx.parado) { tl.eventCallback("onUpdate",null); tl.progress(1); } });
  }

  function collect() {
    if (busy) return;
    if (found.has(current)) return go(route[route.indexOf(current)+1]);
    const chapter = chapters[current];
    found.add(current);
    fx.brilho($(".sticker"),chapter.colors);
    setChapter();
    updateNav();
    if (!fx.parado) {
      gsap.fromTo("#mensagem",{y:12,opacity:.1},{y:0,opacity:1,duration:.44,clearProps:"transform,opacity"});
      gsap.fromTo(".sticker",{scale:.55},{scale:1,duration:.55,ease:"back.out(2)",clearProps:"transform"});
      if (current === "estrela") gsap.from(".soundword",{scale:.45,duration:.4,ease:"back.out(3)",clearProps:"transform"});
      if (current === "cristal") gsap.from(".bulbs i",{scale:.35,duration:.28,stagger:.07,clearProps:"transform"});
    }
    if (button.getBoundingClientRect().bottom > innerHeight - 8) {
      button.scrollIntoView({block:"end",behavior:fx.parado?"instant":"smooth"});
    }
  }

  [$("#abrir"),$("#presente")].forEach(el=>el.addEventListener("click",()=>go("flor","gift")));
  [$("#selo"),$("#ler")].forEach(el=>el.addEventListener("click",()=>go("carta","letter")));
  [button,poster].forEach(el=>el.addEventListener("click",collect));
  $(".replay").addEventListener("click",()=>go("inicio"));
  $("#menu").addEventListener("click",()=>{if(!busy) menu.showModal()});
  $("#lua").addEventListener("click",()=>{if(!busy) $("#segredo").showModal()});
  $$("button[data-scene]").forEach(item=>item.addEventListener("click",()=>go(item.dataset.scene)));
  $$("dialog").forEach(dialog => dialog.addEventListener("click",event=>{
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  }));
  updateNav();
  if (!fx.parado) {
    gsap.from(".intro-text .kicker,h1,.stage,#abrir",{y:12,opacity:.25,stagger:.1,duration:.6,ease:"power2.out",clearProps:"transform,opacity"});
  }
})();
