/* =========================================================
   Moka — A Coffee Atlas
   Interaction, accessibility and a deliberately tiny 3D scene.
   ========================================================= */

(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let sceneApi = null;

  /* ---------- A small coffee encyclopedia ---------- */

  const coffeeCatalog = {
    espresso: {
      id: "espresso",
      index: "01",
      name: "Espresso",
      tagline: "Small, intense, foundational.",
      origin: "Milan, Italy",
      year: "c. 1901",
      description:
        "Born in the cafés of early 20th-century Italy, espresso is coffee at its most concentrated: hot water pushed through finely ground beans at pressure, yielding a syrupy shot crowned with golden crema. It is both a drink of its own and the foundation of the milky classics.",
      notes: ["dark chocolate", "toasted hazelnut", "burnt sugar"],
      roast: "Medium-dark",
      extraction: "25–30 sec",
      caffeine: "60–80 mg",
      intensity: 5,
      note:
        "Crema is not cream. It is an emulsion of coffee oils, water and trapped CO₂ — the visible signature of a fresh, pressurised extraction.",
      chip: "9 bar",
      color: "#2d170c",
      glow: "rgba(154, 94, 47, .30)",
      accent: "#b47b46",
      sceneColor: "#2d170c",
      sceneAccent: "#b47b46",
      texture: "espresso"
    },
    latte: {
      id: "latte",
      index: "02",
      name: "Latte",
      tagline: "Soft, silky, endlessly welcoming.",
      origin: "Italy → United States",
      year: "1980s café culture",
      description:
        "Caffè latte began as milky coffee at home in Italy; the modern latte found its stage in the American café boom. A shot or two of espresso is met with a long pour of steamed milk and a thin layer of microfoam, making a gentle, rounded cup.",
      notes: ["steamed milk", "wildflower honey", "soft cocoa"],
      roast: "Medium",
      extraction: "25–30 sec shot",
      caffeine: "80–120 mg",
      intensity: 2,
      note:
        "Latte art is a lesson in fluid dynamics. The barista pours milk into the espresso from a height, then drops the jug low to paint the surface with foam.",
      chip: "silky microfoam",
      color: "#c08b5e",
      glow: "rgba(192, 139, 94, .32)",
      accent: "#d8a976",
      sceneColor: "#b97f51",
      sceneAccent: "#d9ab78",
      texture: "latte"
    },
    cappuccino: {
      id: "cappuccino",
      index: "03",
      name: "Cappuccino",
      tagline: "An Italian morning, in equal thirds.",
      origin: "Italy",
      year: "c. 17th century name",
      description:
        "The cappuccino is a study in balance: espresso, steamed milk and a generous cap of foam. In Italy it is traditionally a small breakfast drink, often taken standing at the bar, rather than a post-dinner order.",
      notes: ["airy foam", "toasted sugar", "cocoa dust"],
      roast: "Medium",
      extraction: "25–30 sec shot",
      caffeine: "70–90 mg",
      intensity: 3,
      note:
        "The name may nod to the Capuchin friars, whose light-brown habits matched the drink's colour. The exact recipe has been argued over ever since.",
      chip: "foam · milk · espresso",
      color: "#a56f46",
      glow: "rgba(165, 111, 70, .30)",
      accent: "#c49365",
      sceneColor: "#98613a",
      sceneAccent: "#c49365",
      texture: "cappuccino"
    },
    americano: {
      id: "americano",
      index: "04",
      name: "Americano",
      tagline: "A long, clear-eyed black coffee.",
      origin: "Italy → United States",
      year: "WWII era",
      description:
        "The americano is espresso lengthened with hot water: a black coffee with the structure of a shot and the easy pace of a mug. The story goes that American soldiers in Italy diluted espresso to approximate the drip coffee they knew at home.",
      notes: ["cacao nib", "black cherry", "clean finish"],
      roast: "Medium-dark",
      extraction: "25–30 sec shot",
      caffeine: "60–90 mg",
      intensity: 4,
      note:
        "Add the water first and you keep more of the crema; add it last and the surface settles into a cleaner, more tea-like clarity.",
      chip: "espresso + water",
      color: "#4b2814",
      glow: "rgba(113, 70, 41, .28)",
      accent: "#a7744e",
      sceneColor: "#44240f",
      sceneAccent: "#a7744e",
      texture: "americano"
    }
  };

  let currentBrew = coffeeCatalog.espresso;

  /* ---------- Element collection ---------- */

  const header = document.getElementById("site-header");
  const themeToggle = document.querySelector(".theme-toggle");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const brewTabs = Array.from(document.querySelectorAll(".brew-tab"));
  const brewPanel = document.getElementById("brew-panel");
  const heroCard = document.querySelector(".hero-card");
  const sceneStage = document.getElementById("scene-stage");
  const heroVisual = document.querySelector(".hero-visual");
  const noteList = document.getElementById("brew-note-list");
  const nameNodes = Array.from(document.querySelectorAll("[data-brew-name]"));
  const indexNodes = Array.from(document.querySelectorAll("[data-brew-index]"));
  const taglineNodes = Array.from(document.querySelectorAll("[data-brew-tagline]"));
  const originNodes = Array.from(document.querySelectorAll("[data-brew-origin]"));
  const yearNodes = Array.from(document.querySelectorAll("[data-brew-year]"));
  const descriptionNodes = Array.from(document.querySelectorAll("[data-brew-description]"));
  const roastNodes = Array.from(document.querySelectorAll("[data-brew-roast]"));
  const extractionNodes = Array.from(document.querySelectorAll("[data-brew-extraction]"));
  const caffeineNodes = Array.from(document.querySelectorAll("[data-brew-caffeine]"));
  const noteNodes = Array.from(document.querySelectorAll("[data-brew-note]"));
  const chipNodes = Array.from(document.querySelectorAll("[data-brew-chip]"));
  const intensityLabelNodes = Array.from(document.querySelectorAll("[data-brew-intensity-label]"));
  const intensityMeter = document.querySelector(".intensity-meter");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const liveRegion = document.createElement("p");
  liveRegion.className = "sr-only";
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("aria-atomic", "true");
  document.body.appendChild(liveRegion);

  /* ---------- Theme ---------- */

  function setTheme(theme, persist) {
    const isDark = theme === "dark";
    root.dataset.theme = isDark ? "dark" : "light";

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#10140f" : "#f3ebdd");
    }

    if (persist) {
      try {
        localStorage.setItem("moka-theme", isDark ? "dark" : "light");
      } catch (error) {
        /* The preference simply won't persist. */
      }
    }

    if (sceneApi && typeof sceneApi.setTheme === "function") {
      sceneApi.setTheme(isDark ? "dark" : "light");
    }
  }

  setTheme(root.dataset.theme === "dark" ? "dark" : "light", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  /* ---------- Navigation ---------- */

  function setMenu(open) {
    if (!header || !menuToggle) return;

    header.classList.toggle("menu-open", open);
    document.body.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("menu-open"));
    });
  }

  if (mobileMenu) {
    mobileMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header && header.classList.contains("menu-open")) {
      setMenu(false);
      if (menuToggle) menuToggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (
      header &&
      header.classList.contains("menu-open") &&
      !header.contains(event.target)
    ) {
      setMenu(false);
    }
  });

  window.addEventListener(
    "resize",
    function () {
      if (window.innerWidth > 960 && header && header.classList.contains("menu-open")) {
        setMenu(false);
      }
    },
    { passive: true }
  );

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  /* ---------- Active navigation ---------- */

  const navLinks = Array.from(document.querySelectorAll(".desktop-nav a"));
  const observedSections = ["essentials", "craft", "story", "lexicon"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          navLinks.forEach(function (link) {
            const target = link.getAttribute("href").replace("#", "");
            link.classList.toggle("is-active", target === entry.target.id);
          });
        });
      },
      { rootMargin: "-28% 0px -62% 0px", threshold: 0 }
    );

    observedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- Reveal on scroll ---------- */

  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    } else {
      const revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }
  }

  /* ---------- Coffee selection ---------- */

  function updateAll(nodes, value) {
    nodes.forEach(function (node) {
      node.textContent = value;
    });
  }

  function updateIntensityMeter(value) {
    if (!intensityMeter) return;

    const bars = Array.from(intensityMeter.children);
    bars.forEach(function (bar, index) {
      bar.classList.toggle("is-filled", index < value);
    });

    intensityMeter.setAttribute("aria-label", "Intensity " + value + " out of 5");
  }

  function restartClassAnimation(element, className, duration) {
    if (!element || reduceMotion) return;

    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);

    window.setTimeout(function () {
      element.classList.remove(className);
    }, duration);
  }

  function selectCoffee(id, options) {
    const data = coffeeCatalog[id];
    if (!data) return;

    const isSameBrew = currentBrew && currentBrew.id === id;
    currentBrew = data;

    brewTabs.forEach(function (tab) {
      const isActive = tab.dataset.brew === id;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });

    const activeTab = brewTabs.find(function (tab) {
      return tab.dataset.brew === id;
    });

    if (brewPanel) {
      brewPanel.style.setProperty("--brew", data.color);
      brewPanel.style.setProperty("--brew-glow", data.glow);
      brewPanel.style.setProperty("--brew-accent", data.accent);

      if (activeTab) {
        brewPanel.setAttribute("aria-labelledby", activeTab.id);
      }
    }

    if (sceneStage) {
      sceneStage.style.setProperty("--scene-brew", data.sceneColor);
    }
    if (heroVisual) {
      heroVisual.style.setProperty("--scene-brew", data.sceneColor);
    }

    updateAll(indexNodes, data.index);
    updateAll(nameNodes, data.name);
    updateAll(taglineNodes, data.tagline);
    updateAll(originNodes, data.origin);
    updateAll(yearNodes, data.year);
    updateAll(descriptionNodes, data.description);
    updateAll(roastNodes, data.roast);
    updateAll(extractionNodes, data.extraction);
    updateAll(caffeineNodes, data.caffeine);
    updateAll(noteNodes, data.note);
    updateAll(chipNodes, data.chip);
    updateAll(intensityLabelNodes, data.intensity + " / 5");

    updateIntensityMeter(data.intensity);

    if (noteList) {
      const fragment = document.createDocumentFragment();
      data.notes.forEach(function (note) {
        const item = document.createElement("li");
        item.textContent = note;
        fragment.appendChild(item);
      });
      noteList.replaceChildren(fragment);
    }

    if (!isSameBrew || (options && options.force)) {
      restartClassAnimation(brewPanel, "is-swapping", 700);
      restartClassAnimation(heroCard, "is-swapping", 580);
      liveRegion.textContent = data.name + ". " + data.tagline + " " + data.origin + ".";
    }

    if (sceneApi && typeof sceneApi.setBrew === "function") {
      sceneApi.setBrew(data);
    }
  }

  brewTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectCoffee(tab.dataset.brew);
    });

    tab.addEventListener("keydown", function (event) {
      let nextIndex = null;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % brewTabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + brewTabs.length) % brewTabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = brewTabs.length - 1;
      }

      if (nextIndex === null) return;

      event.preventDefault();
      const nextTab = brewTabs[nextIndex];
      nextTab.focus();
      selectCoffee(nextTab.dataset.brew);
    });
  });

  /* Keep the initial UI in sync (and pass the initial brew to the 3D scene). */
  selectCoffee("espresso");

  /* ---------- Lightweight Three.js scene ---------- */

  const coffeeCanvas = document.getElementById("coffee-canvas");

  function loadThreeFallback() {
    if (!coffeeCanvas || !sceneStage) return;

    const script = document.createElement("script");
    script.src = "https://unpkg.com/three@0.160.1/build/three.min.js";
    script.async = true;
    script.onload = initCoffeeScene;
    script.onerror = function () {
      sceneStage.classList.add("no-webgl");
    };
    document.head.appendChild(script);
  }

  function initCoffeeScene() {
    if (sceneApi || !coffeeCanvas || !sceneStage || !window.THREE) return;

    const THREE = window.THREE;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: coffeeCanvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power"
      });
    } catch (error) {
      sceneStage.classList.add("no-webgl");
      return;
    }

    const smallScreen = window.matchMedia("(max-width: 700px)").matches;
    const maxPixelRatio = smallScreen ? 1.5 : 1.9;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(0, 1.5, 5.25);
    camera.lookAt(0, -0.02, 0);

    const cupGroup = new THREE.Group();
    cupGroup.rotation.y = -0.42;
    cupGroup.scale.setScalar(0.96);
    cupGroup.position.y = 0.015;
    scene.add(cupGroup);

    /* Ceramic and metal */
    const ceramicMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5ecdd,
      roughness: 0.34,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xb98450,
      roughness: 0.32,
      metalness: 0.56
    });

    const saucerMaterial = new THREE.MeshStandardMaterial({
      color: 0xf2e8d8,
      roughness: 0.4,
      metalness: 0.02
    });

    /* Cup profile — one lathe gives us the outside, rim and inside. */
    const cupProfile = [
      new THREE.Vector2(0.0, -0.58),
      new THREE.Vector2(0.52, -0.58),
      new THREE.Vector2(0.63, -0.55),
      new THREE.Vector2(0.74, -0.24),
      new THREE.Vector2(0.88, 0.18),
      new THREE.Vector2(1.02, 0.6),
      new THREE.Vector2(1.035, 0.65),
      new THREE.Vector2(1.0, 0.67),
      new THREE.Vector2(0.96, 0.61),
      new THREE.Vector2(0.84, 0.26),
      new THREE.Vector2(0.7, -0.13),
      new THREE.Vector2(0.58, -0.48),
      new THREE.Vector2(0.0, -0.48)
    ];

    const cupBody = new THREE.Mesh(
      new THREE.LatheGeometry(cupProfile, 48),
      ceramicMaterial
    );
    cupGroup.add(cupBody);

    const cupRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.024, 0.012, 6, 64),
      goldMaterial
    );
    cupRim.rotation.x = Math.PI / 2;
    cupRim.position.y = 0.652;
    cupGroup.add(cupRim);

    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.345, 0.068, 8, 36),
      ceramicMaterial
    );
    handle.position.set(1.02, 0.12, 0);
    handle.scale.y = 1.04;
    cupGroup.add(handle);

    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.33, 0.075, 48),
      saucerMaterial
    );
    saucer.position.y = -0.65;
    cupGroup.add(saucer);

    const saucerRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.365, 0.012, 6, 56),
      goldMaterial
    );
    saucerRim.rotation.x = Math.PI / 2;
    saucerRim.position.y = -0.61;
    cupGroup.add(saucerRim);

    /* Coffee textures are drawn small and reused. No image downloads. */
    function createCoffeeTexture(type) {
      const size = 256;
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = size;
      textureCanvas.height = size;

      const ctx = textureCanvas.getContext("2d");
      let seed = type.charCodeAt(0) * 913 + 47;
      const random = function () {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };

      ctx.fillStyle = "#f4f1ea";
      ctx.fillRect(0, 0, size, size);

      const wash = ctx.createRadialGradient(
        size * 0.42, size * 0.38, 8,
        size * 0.5, size * 0.5, size * 0.61
      );
      wash.addColorStop(0, "#ffffff");
      wash.addColorStop(0.56, "#f2eee7");
      wash.addColorStop(1, "#cec8be");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, size, size);

      const center = size / 2;

      if (type === "latte") {
        ctx.save();
        ctx.translate(center, center);
        ctx.strokeStyle = "rgba(255,255,255,.66)";
        ctx.lineCap = "round";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(0, 0, 61, -1.25, Math.PI * 1.12);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.32)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(-8, 3, 74, Math.PI * 0.22, Math.PI * 1.55);
        ctx.stroke();
        ctx.restore();
      } else if (type === "cappuccino") {
        for (let i = 0; i < 23; i += 1) {
          const angle = random() * Math.PI * 2;
          const radius = Math.sqrt(random()) * 102;
          const bubble = 2 + random() * 9;
          ctx.beginPath();
          ctx.arc(
            center + Math.cos(angle) * radius,
            center + Math.sin(angle) * radius,
            bubble,
            0,
            Math.PI * 2
          );
          ctx.strokeStyle = "rgba(255,255,255," + (0.2 + random() * 0.42) + ")";
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255," + (0.08 + random() * 0.19) + ")";
          ctx.fill();
        }
      } else if (type === "americano") {
        for (let i = 0; i < 5; i += 1) {
          ctx.beginPath();
          ctx.arc(center, center, 30 + i * 17, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255,255,255," + (0.11 - i * 0.012) + ")";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      /* Common crema flecks and a soft edge vignette. */
      for (let i = 0; i < (type === "espresso" ? 64 : 36); i += 1) {
        const angle = random() * Math.PI * 2;
        const radius = Math.sqrt(random()) * 108;
        const dotSize = 0.6 + random() * 2.1;
        ctx.beginPath();
        ctx.arc(
          center + Math.cos(angle) * radius,
          center + Math.sin(angle) * radius,
          dotSize,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = "rgba(255,255,255," + (0.08 + random() * 0.3) + ")";
        ctx.fill();
      }

      const edge = ctx.createRadialGradient(
        center, center, size * 0.34,
        center, center, size * 0.5
      );
      edge.addColorStop(0, "rgba(0,0,0,0)");
      edge.addColorStop(0.82, "rgba(0,0,0,0.075)");
      edge.addColorStop(1, "rgba(0,0,0,0.22)");
      ctx.fillStyle = edge;
      ctx.beginPath();
      ctx.arc(center, center, size * 0.5, 0, Math.PI * 2);
      ctx.fill();

      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      texture.needsUpdate = true;
      return texture;
    }

    const coffeeTextures = {
      espresso: createCoffeeTexture("espresso"),
      latte: createCoffeeTexture("latte"),
      cappuccino: createCoffeeTexture("cappuccino"),
      americano: createCoffeeTexture("americano")
    };

    const coffeeMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(currentBrew.sceneColor),
      map: coffeeTextures[currentBrew.texture],
      roughness: 0.2,
      metalness: 0.03
    });

    const accentMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(currentBrew.sceneAccent),
      roughness: 0.28,
      metalness: 0.34
    });

    const coffeeSurface = new THREE.Mesh(
      new THREE.CircleGeometry(0.9, 48),
      coffeeMaterial
    );
    coffeeSurface.rotation.x = -Math.PI / 2;
    coffeeSurface.position.y = 0.485;
    cupGroup.add(coffeeSurface);

    const cremaRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.825, 0.011, 5, 56),
      accentMaterial
    );
    cremaRing.rotation.x = Math.PI / 2;
    cremaRing.position.y = 0.49;
    cupGroup.add(cremaRing);

    /* A handful of simple low-poly beans. */
    const beanCount = window.innerWidth < 600 ? 5 : 7;
    const beanGeometry = new THREE.SphereGeometry(0.095, 8, 6);
    const beanMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a2b18,
      roughness: 0.52,
      metalness: 0.05
    });
    const beans = [];

    for (let i = 0; i < beanCount; i += 1) {
      const bean = new THREE.Mesh(beanGeometry, beanMaterial);
      const angle = (i / beanCount) * Math.PI * 2 + 0.65;
      const radius = 1.34 + (i % 3) * 0.09;
      const baseY = 0.5 - (i % 4) * 0.24;

      bean.scale.set(1.3, 0.82, 0.64);
      bean.rotation.set(0.3 + i * 0.18, 0.5 + i, 0.4 + i * 0.12);
      bean.userData = {
        angle: angle,
        radius: radius,
        baseY: baseY,
        speed: 0.035 + (i % 4) * 0.012,
        phase: i * 1.7,
        spin: 0.22 + (i % 3) * 0.12
      };
      beans.push(bean);
      scene.add(bean);
    }

    /* Soft, cheap lighting: one key, one fill, no shadows. */
    scene.add(new THREE.HemisphereLight(0xfff6e7, 0x342113, 1.4));
    scene.add(new THREE.AmbientLight(0xffefd9, 0.24));

    const keyLight = new THREE.DirectionalLight(0xffe4c3, 2.35);
    keyLight.position.set(-3.2, 5.1, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbcd1c1, 0.8);
    fillLight.position.set(4.2, 2.3, 2.8);
    scene.add(fillLight);

    const warmLight = new THREE.PointLight(0xffb469, 6.5, 11, 2);
    warmLight.position.set(2.8, -0.5, 2.7);
    scene.add(warmLight);

    /* Render loop, deliberately capped. */
    const targetColor = new THREE.Color(currentBrew.sceneColor);
    const targetAccent = new THREE.Color(currentBrew.sceneAccent);
    const baseScale = 0.96;
    let autoRotation = -0.42;
    let dragOffset = 0;
    let dragging = false;
    let lastPointerX = 0;
    let pulse = 0;
    let rafId = null;
    let lastFrame = 0;
    let lastTime = 0;
    let elapsed = 0;
    let isVisible = true;
    let isReady = false;
    let contextLost = false;

    function resizeRenderer() {
      const rect = sceneStage.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const isSmall = window.innerWidth < 700;
      const ratioCap = isSmall ? 1.5 : 1.9;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratioCap));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    function renderFrame() {
      if (contextLost) return;

      renderer.render(scene, camera);
      if (!isReady) {
        isReady = true;
        sceneStage.classList.add("is-ready");
      }
    }

    function updateScene(dt) {
      elapsed += dt;
      autoRotation += dt * 0.15;
      cupGroup.rotation.y = autoRotation + dragOffset;
      cupGroup.position.y = 0.015 + Math.sin(elapsed * 0.8) * 0.026;

      pulse *= Math.exp(-dt * 5.2);
      cupGroup.scale.setScalar(baseScale + pulse * 0.035);

      coffeeMaterial.color.lerp(targetColor, Math.min(1, dt * 5.5));
      accentMaterial.color.lerp(targetAccent, Math.min(1, dt * 5.5));

      beans.forEach(function (bean) {
        const data = bean.userData;
        const angle = data.angle + elapsed * data.speed;
        bean.position.x = Math.cos(angle) * data.radius;
        bean.position.z = Math.sin(angle) * data.radius * 0.56;
        bean.position.y = data.baseY + Math.sin(elapsed * 0.9 + data.phase) * 0.075;
        bean.rotation.x += dt * data.spin;
        bean.rotation.y += dt * data.spin * 0.72;
      });
    }

    function tick(now) {
      rafId = window.requestAnimationFrame(tick);

      if (!lastTime) lastTime = now;
      const minimumFrame = smallScreen ? 28 : 14;

      if (now - lastFrame < minimumFrame) return;

      const dt = Math.min((now - lastTime) / 1000, 0.06);
      lastTime = now;
      lastFrame = now;

      updateScene(dt);
      renderFrame();
    }

    function syncAnimation() {
      const shouldRun = isVisible && !document.hidden && !reduceMotion && !contextLost;

      if (shouldRun && !rafId) {
        lastTime = performance.now();
        lastFrame = 0;
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        if (isVisible) renderFrame();
      }
    }

    function updatePointerRotation(clientX) {
      const delta = clientX - lastPointerX;
      lastPointerX = clientX;
      dragOffset += delta * (smallScreen ? 0.011 : 0.008);
      sceneStage.classList.add("has-interacted");

      if (reduceMotion) {
        cupGroup.rotation.y = autoRotation + dragOffset;
        renderFrame();
      }
    }

    coffeeCanvas.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      dragging = true;
      lastPointerX = event.clientX;
      sceneStage.classList.add("is-dragging");

      if (coffeeCanvas.setPointerCapture) {
        coffeeCanvas.setPointerCapture(event.pointerId);
      }
    });

    coffeeCanvas.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      updatePointerRotation(event.clientX);
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      sceneStage.classList.remove("is-dragging");

      if (coffeeCanvas.releasePointerCapture && event.pointerId !== undefined) {
        try {
          coffeeCanvas.releasePointerCapture(event.pointerId);
        } catch (error) {
          /* Pointer capture may already have been released. */
        }
      }
    }

    coffeeCanvas.addEventListener("pointerup", endDrag);
    coffeeCanvas.addEventListener("pointercancel", endDrag);
    coffeeCanvas.addEventListener("lostpointercapture", function () {
      dragging = false;
      sceneStage.classList.remove("is-dragging");
    });

    const resizeObserver = "ResizeObserver" in window
      ? new ResizeObserver(function () {
          resizeRenderer();
          if (reduceMotion) renderFrame();
        })
      : null;

    if (resizeObserver) {
      resizeObserver.observe(sceneStage);
    } else {
      window.addEventListener("resize", resizeRenderer, { passive: true });
    }

    if ("IntersectionObserver" in window) {
      const visibilityObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            isVisible = entry.isIntersecting;
            syncAnimation();
          });
        },
        { threshold: 0.03, rootMargin: "80px 0px" }
      );
      visibilityObserver.observe(sceneStage);
    }

    document.addEventListener("visibilitychange", syncAnimation);

    coffeeCanvas.addEventListener("webglcontextlost", function (event) {
      event.preventDefault();
      contextLost = true;
      sceneStage.classList.remove("is-ready");
      sceneStage.classList.add("no-webgl");
      syncAnimation();
    });

    coffeeCanvas.addEventListener("webglcontextrestored", function () {
      contextLost = false;
      sceneStage.classList.remove("no-webgl");
      resizeRenderer();
      renderFrame();
      syncAnimation();
    });

    resizeRenderer();
    renderFrame();

    sceneApi = {
      setBrew: function (data) {
        targetColor.set(data.sceneColor);
        targetAccent.set(data.sceneAccent);

        if (coffeeMaterial.map !== coffeeTextures[data.texture]) {
          coffeeMaterial.map = coffeeTextures[data.texture];
          coffeeMaterial.needsUpdate = true;
        }

        pulse = 1;

        if (reduceMotion) {
          coffeeMaterial.color.copy(targetColor);
          accentMaterial.color.copy(targetAccent);
          cupGroup.scale.setScalar(baseScale);
          renderFrame();
        }
      },
      setTheme: function (theme) {
        const dark = theme === "dark";
        renderer.toneMappingExposure = dark ? 1.08 : 1.04;
        keyLight.intensity = dark ? 2.55 : 2.35;
        fillLight.intensity = dark ? 0.92 : 0.8;
        warmLight.intensity = dark ? 7.2 : 6.5;

        if (reduceMotion) renderFrame();
      }
    };

    sceneApi.setTheme(root.dataset.theme === "dark" ? "dark" : "light");
    syncAnimation();
  }

  if (coffeeCanvas) {
    if (window.THREE) {
      initCoffeeScene();
    } else {
      loadThreeFallback();
    }
  }
})();
