/* ==========================================================================
   POPO ALERTA 360° - LÓGICA INTERACTIVA Y SIMULACIÓN (script.js)
   Nota: Los escenarios y parámetros de simulación son de demostración
   educativa. Cuando no hay simulación activa, se muestra el estado base
   de monitoreo; al simular, se indica claramente que es simulación.
   ========================================================================== */

(function () {
  "use strict";

  const SCENARIOS = {
    actual: {
      label: "Actividad actual",
      isSimulation: false,
      phase: "AMARILLO • FASE 2",
      activity: "Actividad: Moderada",
      alertColor: "#ffd000",
      exhalaciones: 47,
      alturaKm: 1.5,
      viento: "Hacia el ESTE",
      windSpeedKmH: 22,
      reachKm: 35,
      windAngleDeg: 0,
      coneAngleDeg: -5,
      smnDirection: "Este → Este-noreste",
      smnAngleDeg: -14,
      temperatura: "~ 420 °C",
      densityDefault: 58,
      toneDefault: "ceniza-gris",
      hourlyExhalations: [
        6, 5, 7, 6, 8, 7, 9, 11, 14, 16, 18, 17,
        15, 13, 12, 11, 10, 9, 8, 8, 7, 7, 6, 6
      ],
      hourlyHeight: [
        1.1, 1.0, 1.2, 1.1, 1.3, 1.4, 1.6, 1.8, 2.1, 2.3, 2.5, 2.4,
        2.1, 1.9, 1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.2, 1.1, 1.1, 1.5
      ]
    },
    moderada: {
      label: "Exhalación moderada (Este)",
      isSimulation: true,
      phase: "AMARILLO • FASE 2",
      activity: "Simulación: Exhalación moderada al Este",
      alertColor: "#ffd000",
      exhalaciones: 64,
      alturaKm: 2.2,
      viento: "Hacia el ESTE-SURESTE",
      windSpeedKmH: 28,
      reachKm: 50,
      windAngleDeg: 18,
      coneAngleDeg: 10,
      smnDirection: "Este → Este-sureste",
      smnAngleDeg: 8,
      temperatura: "~ 465 °C",
      densityDefault: 72,
      toneDefault: "ceniza-oscura",
      hourlyExhalations: [
        8, 9, 10, 11, 12, 14, 15, 17, 19, 21, 22, 20,
        18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 9, 8
      ],
      hourlyHeight: [
        1.4, 1.5, 1.6, 1.8, 1.9, 2.1, 2.3, 2.6, 2.9, 3.1, 3.0, 2.8,
        2.5, 2.4, 2.2, 2.1, 2.0, 1.9, 1.8, 1.7, 1.6, 1.6, 1.5, 2.2
      ]
    },
    intensa: {
      label: "Emisión intensa (Noreste)",
      isSimulation: true,
      phase: "AMARILLO • FASE 3",
      activity: "Simulación: Emisión intensa al Noreste",
      alertColor: "#ff9d00",
      exhalaciones: 92,
      alturaKm: 3.8,
      viento: "Hacia el NORESTE",
      windSpeedKmH: 36,
      reachKm: 85,
      windAngleDeg: -34,
      coneAngleDeg: -28,
      smnDirection: "Centro → Noreste",
      smnAngleDeg: -32,
      temperatura: "~ 540 °C",
      densityDefault: 88,
      toneDefault: "ceniza-densa",
      hourlyExhalations: [
        12, 14, 16, 18, 21, 24, 27, 30, 34, 38, 40, 37,
        35, 32, 29, 27, 25, 24, 22, 20, 19, 18, 17, 16
      ],
      hourlyHeight: [
        2.0, 2.2, 2.5, 2.7, 3.0, 3.3, 3.6, 3.9, 4.2, 4.5, 4.4, 4.1,
        3.8, 3.6, 3.4, 3.2, 3.0, 2.9, 2.7, 2.6, 2.5, 2.4, 2.3, 3.8
      ]
    },
    cdmx: {
      label: "Viento hacia CDMX / Morelos",
      isSimulation: true,
      phase: "AMARILLO • FASE 2",
      activity: "Simulación: Viento hacia Oeste-Suroeste",
      alertColor: "#ffd000",
      exhalaciones: 53,
      alturaKm: 1.8,
      viento: "Hacia el OESTE-SUROESTE",
      windSpeedKmH: 19,
      reachKm: 42,
      windAngleDeg: 155,
      coneAngleDeg: 152,
      smnDirection: "Centro → Oeste / Suroeste",
      smnAngleDeg: 155,
      temperatura: "~ 435 °C",
      densityDefault: 65,
      toneDefault: "vapor-ceniza",
      hourlyExhalations: [
        7, 8, 8, 9, 10, 11, 12, 13, 15, 16, 15, 14,
        13, 12, 11, 11, 10, 9, 9, 8, 8, 7, 7, 7
      ],
      hourlyHeight: [
        1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.9, 2.0, 2.2, 2.3, 2.2, 2.0,
        1.9, 1.8, 1.7, 1.6, 1.5, 1.5, 1.4, 1.3, 1.3, 1.2, 1.2, 1.8
      ]
    }
  };

  const state = {
    currentScenario: "actual",
    simulating: false,
    zoom: 1,
    panX: 0,
    panY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    density: 58,
    tone: "ceniza-gris",
    alturaKm: 1.5,
    windSpeedKmH: 22,
    reachKm: 35,
    customSimText: "",
    showVectorField: true,
    showVectorCloud: true,
    windMultiplier: 1,
    chartShowLine: true,
    activeNav: "inicio"
  };

  const dom = {
    sidebar: document.getElementById("sidebar"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    navItems: Array.from(document.querySelectorAll(".nav-item")),
    statusBadgeContainer: document.querySelector(".pill-badge"),
    liveDateTime: document.getElementById("liveDateTime"),
    estadoLabel: document.querySelector(".estado-label"),
    alertPhaseText: document.getElementById("alertPhaseText"),
    alertActivityText: document.getElementById("alertActivityText"),
    kpiExhalaciones: document.getElementById("kpiExhalaciones"),
    kpiAltura: document.getElementById("kpiAltura"),
    kpiViento: document.getElementById("kpiViento"),
    kpiTemperatura: document.getElementById("kpiTemperatura"),
    windArrowIcon: document.getElementById("windArrowIcon"),
    scenarioSelect: document.getElementById("scenarioSelect"),
    mapViewport: document.getElementById("mapViewport"),
    mapCanvasLayer: document.getElementById("mapCanvasLayer"),
    dispersionSvg: document.getElementById("dispersionSvg"),
    plumeConeGroup: document.getElementById("plumeConeGroup"),
    zoomInBtn: document.getElementById("zoomInBtn"),
    zoomOutBtn: document.getElementById("zoomOutBtn"),
    zoomResetBtn: document.getElementById("zoomResetBtn"),
    smnDirectionText: document.getElementById("smnDirectionText"),
    smnArrowIcon: document.getElementById("smnArrowIcon"),
    smnConeGroup: document.getElementById("smnConeGroup"),
    activityChartCanvas: document.getElementById("activityChartCanvas"),
    toggleChartModeBtn: document.getElementById("toggleChartModeBtn"),
    simulatorPanel: document.querySelector(".simulator-panel"),
    dashboardMain: document.querySelector(".dashboard-main"),
    footerBottomText: document.querySelector(".footer-bottom-text")
  };

  let simControlsRefs = {};
  let simBadgeEl = null;
  let simNoteBadgeEl = null;
  let subViewsContainer = null;

  function appendFooterDisclaimer() {
    if (!dom.footerBottomText || document.getElementById("simDisclaimerNote")) return;

    const note = document.createElement("p");
    note.id = "simDisclaimerNote";
    note.style.marginTop = "4px";
    note.style.fontSize = "11px";
    note.style.color = "#9cb3d1";
   note.textContent =
      "Aviso: Simulador educativo con datos de referencia de CENAPRED y CONAGUA; no conectado a transmisión en vivo. Consulta siempre CENAPRED, CONAGUA y SMN para información oficial.";
    dom.footerBottomText.appendChild(note);

    const credits = document.createElement("div");
    credits.id = "footerCreditsBlock";
    credits.style.marginTop = "8px";
    credits.style.paddingTop = "8px";
    credits.style.borderTop = "1px solid rgba(135, 178, 232, 0.16)";
    credits.style.fontSize = "11.5px";
    credits.style.lineHeight = "1.45";
    credits.style.color = "#dce8f8";
    credits.innerHTML = `
      <strong style="color:#ffd000; letter-spacing:0.8px;">REALIZADO POR:</strong><br />
      ING. EMILIO RAMIREZ<br />
      ING. ZAHIRA ROSALES<br />
      ING. DAVID CONSTANTINO<br />
      ING. VANESA MELENDEZ
    `;
    dom.footerBottomText.appendChild(credits);
  }

  function activateSimulationMode() {
    state.simulating = true;
    if (simControlsRefs.toggleSimRunBtn) {
      simControlsRefs.toggleSimRunBtn.classList.add("active");
      simControlsRefs.toggleSimRunBtn.textContent = "Detener simulación";
    }
    updateLiveAndSimIndicators();
  }

  function updateLiveAndSimIndicators() {
    const scenario = SCENARIOS[state.currentScenario];
    const isSimMode = Boolean(state.simulating || scenario.isSimulation);

    if (dom.statusBadgeContainer) {
      if (isSimMode) {
        dom.statusBadgeContainer.innerHTML = `
          <span class="status-dot-amber"></span>
          <span>Modo simulación activo</span>
        `;
      } else {
        dom.statusBadgeContainer.innerHTML = `
          <span class="status-dot-green"></span>
          <span>En tiempo real • Monitoreo activo</span>
          <svg class="pill-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/>
          </svg>
        `;
      }
    }

    if (dom.estadoLabel) {
      if (isSimMode) {
        dom.estadoLabel.innerHTML = `Estado actual <span class="demo-tag">(Simulación activa)</span>:`;
      } else {
        dom.estadoLabel.innerHTML = `Estado actual <span style="color:#18e076;font-weight:600;">(En tiempo real)</span>:`;
      }
    }

    if (simBadgeEl) {
      if (isSimMode) {
        simBadgeEl.textContent = "SIMULACIÓN ACTIVA";
        simBadgeEl.classList.add("sim-active");
      } else {
        simBadgeEl.textContent = "EN TIEMPO REAL";
        simBadgeEl.classList.remove("sim-active");
      }
    }
  }

  function buildSimulationControls() {
    if (!dom.simulatorPanel || document.getElementById("simAdvancedControls")) return;

    simBadgeEl = dom.simulatorPanel.querySelector(".sim-badge");

    const controlsBox = document.createElement("div");
    controlsBox.id = "simAdvancedControls";
    controlsBox.className = "sim-advanced-controls";
    controlsBox.innerHTML = `
      <div class="sim-control-group">
        <label for="densityRange">Densidad de ceniza: <strong id="densityValueLabel">${state.density}%</strong></label>
        <input type="range" id="densityRange" min="15" max="100" value="${state.density}" />
      </div>

      <div class="sim-control-group">
        <label for="toneSelect">Tono de nube:</label>
        <select id="toneSelect" class="sim-mini-select">
          <option value="ceniza-gris" selected>Gris volcánico</option>
          <option value="ceniza-oscura">Ceniza oscura</option>
          <option value="ceniza-densa">Pluma densa</option>
          <option value="vapor-ceniza">Vapor y ceniza clara</option>
        </select>
      </div>

      <div class="sim-control-group">
        <label for="numAlturaInput">Altura (km):</label>
        <input type="number" id="numAlturaInput" class="sim-mini-select" style="width:74px;" min="0.5" max="15" step="0.1" value="${state.alturaKm}" />
      </div>

      <div class="sim-control-group">
        <label for="numVientoInput">Viento (km/h):</label>
        <input type="number" id="numVientoInput" class="sim-mini-select" style="width:76px;" min="1" max="140" step="1" value="${state.windSpeedKmH}" />
      </div>

      <div class="sim-control-group">
        <label for="numAlcanceInput">Alcance (km):</label>
        <input type="number" id="numAlcanceInput" class="sim-mini-select" style="width:76px;" min="5" max="250" step="5" value="${state.reachKm}" />
      </div>

      <div class="sim-toggles-group">
        <button type="button" class="sim-toggle-btn active" id="toggleVectorFieldBtn">
          Campo vectorial
        </button>
        <button type="button" class="sim-toggle-btn active" id="toggleVectorCloudBtn">
          Nube de vectores
        </button>
        <button type="button" class="sim-toggle-btn" id="toggleSimRunBtn">
          Iniciar simulación
        </button>
      </div>

      <div class="sim-note-input-row">
        <input
          type="text"
          id="simCustomTextInput"
          class="sim-note-input"
          placeholder="Escribe aquí un texto o nota para mostrar en la simulación..."
          maxlength="70"
        />
        <button type="button" class="sim-toggle-btn" id="clearSimTextBtn">Limpiar texto</button>
      </div>
    `;

    dom.simulatorPanel.insertBefore(controlsBox, dom.mapViewport);

    if (dom.mapViewport && !document.getElementById("simNoteBadge")) {
      simNoteBadgeEl = document.createElement("div");
      simNoteBadgeEl.id = "simNoteBadge";
      simNoteBadgeEl.className = "sim-note-badge";
      simNoteBadgeEl.style.display = "none";
      dom.mapViewport.appendChild(simNoteBadgeEl);
    }

    simControlsRefs = {
      densityRange: document.getElementById("densityRange"),
      densityValueLabel: document.getElementById("densityValueLabel"),
      toneSelect: document.getElementById("toneSelect"),
      numAlturaInput: document.getElementById("numAlturaInput"),
      numVientoInput: document.getElementById("numVientoInput"),
      numAlcanceInput: document.getElementById("numAlcanceInput"),
      toggleVectorFieldBtn: document.getElementById("toggleVectorFieldBtn"),
      toggleVectorCloudBtn: document.getElementById("toggleVectorCloudBtn"),
      toggleSimRunBtn: document.getElementById("toggleSimRunBtn"),
      simCustomTextInput: document.getElementById("simCustomTextInput"),
      clearSimTextBtn: document.getElementById("clearSimTextBtn")
    };

    simControlsRefs.densityRange.addEventListener("input", (e) => {
      state.density = Number(e.target.value);
      simControlsRefs.densityValueLabel.textContent = `${state.density}%`;
      activateSimulationMode();
      updatePlumeVisuals();
    });

    simControlsRefs.toneSelect.addEventListener("change", (e) => {
      state.tone = e.target.value;
      activateSimulationMode();
      updatePlumeVisuals();
    });

    simControlsRefs.numAlturaInput.addEventListener("input", (e) => {
      const val = Math.max(0.5, Math.min(15, Number(e.target.value) || 0.5));
      state.alturaKm = val;
      if (dom.kpiAltura) dom.kpiAltura.textContent = val.toFixed(1);
      activateSimulationMode();
      updatePlumeVisuals();
    });

    simControlsRefs.numVientoInput.addEventListener("input", (e) => {
      const val = Math.max(1, Math.min(140, Number(e.target.value) || 1));
      state.windSpeedKmH = val;
      state.windMultiplier = Number((val / 22).toFixed(2));
      activateSimulationMode();
    });

    simControlsRefs.numAlcanceInput.addEventListener("input", (e) => {
      const val = Math.max(5, Math.min(250, Number(e.target.value) || 5));
      state.reachKm = val;
      activateSimulationMode();
      updatePlumeVisuals();
    });

    simControlsRefs.toggleVectorFieldBtn.addEventListener("click", () => {
      state.showVectorField = !state.showVectorField;
      simControlsRefs.toggleVectorFieldBtn.classList.toggle("active", state.showVectorField);
      renderVectorFieldAndPlume();
    });

    simControlsRefs.toggleVectorCloudBtn.addEventListener("click", () => {
      state.showVectorCloud = !state.showVectorCloud;
      simControlsRefs.toggleVectorCloudBtn.classList.toggle("active", state.showVectorCloud);
      renderVectorFieldAndPlume();
    });

    simControlsRefs.toggleSimRunBtn.addEventListener("click", () => {
      state.simulating = !state.simulating;
      simControlsRefs.toggleSimRunBtn.classList.toggle("active", state.simulating);
      simControlsRefs.toggleSimRunBtn.textContent = state.simulating
        ? "Detener simulación"
        : "Iniciar simulación";
      updateLiveAndSimIndicators();
    });

    simControlsRefs.simCustomTextInput.addEventListener("input", (e) => {
      state.customSimText = e.target.value.trim();
      if (simNoteBadgeEl) {
        if (state.customSimText) {
          simNoteBadgeEl.textContent = state.customSimText;
          simNoteBadgeEl.style.display = "block";
        } else {
          simNoteBadgeEl.style.display = "none";
        }
      }
    });

    simControlsRefs.clearSimTextBtn.addEventListener("click", () => {
      state.customSimText = "";
      simControlsRefs.simCustomTextInput.value = "";
      if (simNoteBadgeEl) {
        simNoteBadgeEl.textContent = "";
        simNoteBadgeEl.style.display = "none";
      }
    });
  }

  function buildSubViews() {
    if (!dom.dashboardMain || document.getElementById("dynamicSubViewPanel")) return;
    subViewsContainer = document.createElement("section");
    subViewsContainer.id = "dynamicSubViewPanel";
    subViewsContainer.className = "glass-card subview-panel";
    subViewsContainer.style.display = "none";
    dom.dashboardMain.prepend(subViewsContainer);
  }

  let vectorFieldGroup = null;
  let vectorCloudGroup = null;
  let smokeParticlesGroup = null;
  let particles = [];

  function initSvgSimulationLayers() {
    if (!dom.dispersionSvg) return;

    vectorFieldGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    vectorFieldGroup.setAttribute("id", "vectorFieldLayer");

    vectorCloudGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    vectorCloudGroup.setAttribute("id", "vectorCloudLayer");

    smokeParticlesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    smokeParticlesGroup.setAttribute("id", "smokeParticlesLayer");

    dom.dispersionSvg.appendChild(vectorFieldGroup);
    dom.dispersionSvg.appendChild(vectorCloudGroup);
    dom.dispersionSvg.appendChild(smokeParticlesGroup);

    particles = Array.from({ length: 48 }, (_, i) => ({
      progress: i / 48,
      offsetY: Math.sin(i * 1.7) * 18,
      size: 4 + (i % 6) * 1.8,
      speed: 0.0032 + (i % 5) * 0.0007,
      wobblePhase: i * 0.9
    }));
  }

  function getToneColors() {
    switch (state.tone) {
      case "ceniza-oscura":
        return {
          smokeFill: "rgba(95, 102, 118, 0.72)",
          smokeStroke: "rgba(210, 218, 232, 0.35)",
          high: "rgba(255, 58, 48, 0.72)",
          mid: "rgba(255, 165, 0, 0.44)"
        };
      case "ceniza-densa":
        return {
          smokeFill: "rgba(145, 132, 126, 0.82)",
          smokeStroke: "rgba(255, 140, 90, 0.45)",
          high: "rgba(255, 38, 38, 0.82)",
          mid: "rgba(255, 196, 0, 0.52)"
        };
      case "vapor-ceniza":
        return {
          smokeFill: "rgba(210, 224, 242, 0.62)",
          smokeStroke: "rgba(255, 255, 255, 0.5)",
          high: "rgba(255, 95, 65, 0.58)",
          mid: "rgba(255, 222, 89, 0.4)"
        };
      case "ceniza-gris":
      default:
        return {
          smokeFill: "rgba(176, 184, 198, 0.68)",
          smokeStroke: "rgba(255, 255, 255, 0.42)",
          high: "rgba(255, 46, 46, 0.72)",
          mid: "rgba(255, 174, 0, 0.46)"
        };
    }
  }

  function updatePlumeVisuals() {
    const scenario = SCENARIOS[state.currentScenario];
    const densityFactor = state.density / 100;
    const reachFactor = state.reachKm / 40;
    const colors = getToneColors();

    const scaleX = Math.max(0.45, Math.min(1.55, 0.55 + reachFactor * 0.45 + densityFactor * 0.2));
    const scaleY = Math.max(0.5, Math.min(1.35, 0.6 + (state.alturaKm / 4) * 0.35 + densityFactor * 0.25));

    if (dom.plumeConeGroup) {
      dom.plumeConeGroup.setAttribute(
        "transform",
        `translate(320, 315) rotate(${scenario.coneAngleDeg}) scale(${scaleX.toFixed(2)}, ${scaleY.toFixed(2)})`
      );
      dom.plumeConeGroup.style.opacity = String(Math.min(1, 0.45 + densityFactor * 0.65));
    }

    const gradMuyAlta = document.querySelector("#gradMuyAlta stop:first-child");
    const gradAlta = document.querySelector("#gradAlta stop:first-child");
    if (gradMuyAlta) gradMuyAlta.setAttribute("stop-color", colors.high);
    if (gradAlta) gradAlta.setAttribute("stop-color", colors.mid);
  }

  function renderVectorFieldAndPlume(timeMs = 0) {
    if (!vectorFieldGroup || !vectorCloudGroup || !smokeParticlesGroup) return;

    const scenario = SCENARIOS[state.currentScenario];
    const rad = ((scenario.windAngleDeg * state.windMultiplier) * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const colors = getToneColors();
    const densityFactor = state.density / 100;
    const motionFactor = state.simulating ? 1.45 : 1;
    const reachSpan = Math.max(90, Math.min(440, state.reachKm * 6.5));

    vectorFieldGroup.innerHTML = "";
    vectorFieldGroup.style.display = state.showVectorField ? "block" : "none";

    if (state.showVectorField) {
      const cols = 10;
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = 110 + c * 86;
          const y = 95 + r * 78;
          const wave = Math.sin(timeMs * 0.0022 * motionFactor + c * 0.6 + r * 0.8) * 3.5;
          const len = 14 + Math.min(18, (state.windSpeedKmH / 45) * 12);

          const x2 = x + cosA * len;
          const y2 = y + sinA * len + wave * 0.35;

          const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", x.toFixed(1));
          line.setAttribute("y1", y.toFixed(1));
          line.setAttribute("x2", x2.toFixed(1));
          line.setAttribute("y2", y2.toFixed(1));
          line.setAttribute("stroke", "rgba(125, 211, 252, 0.55)");
          line.setAttribute("stroke-width", "1.4");
          line.setAttribute("stroke-linecap", "round");

          const tip = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          tip.setAttribute("cx", x2.toFixed(1));
          tip.setAttribute("cy", y2.toFixed(1));
          tip.setAttribute("r", "2");
          tip.setAttribute("fill", "#7dd3fc");

          vectorFieldGroup.appendChild(line);
          vectorFieldGroup.appendChild(tip);
        }
      }
    }

    vectorCloudGroup.innerHTML = "";
    vectorCloudGroup.style.display = state.showVectorCloud ? "block" : "none";

    if (state.showVectorCloud) {
      const originX = 320;
      const originY = 315;
      const count = Math.max(8, Math.round(24 * densityFactor));

      for (let i = 0; i < count; i++) {
        const dist = 35 + ((i * 23 + timeMs * 0.045 * motionFactor) % reachSpan);
        const spread = Math.sin(i * 2.1 + timeMs * 0.0018) * (16 + dist * 0.14);

        const px = originX + dist * cosA - spread * sinA;
        const py = originY + dist * sinA + spread * cosA;
        const vx = px + cosA * 18;
        const vy = py + sinA * 18;

        const vecLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        vecLine.setAttribute("x1", px.toFixed(1));
        vecLine.setAttribute("y1", py.toFixed(1));
        vecLine.setAttribute("x2", vx.toFixed(1));
        vecLine.setAttribute("y2", vy.toFixed(1));
        vecLine.setAttribute("stroke", "#ffd000");
        vecLine.setAttribute("stroke-width", "2");
        vecLine.setAttribute("stroke-linecap", "round");
        vecLine.setAttribute("opacity", "0.85");

        vectorCloudGroup.appendChild(vecLine);
      }
    }

    smokeParticlesGroup.innerHTML = "";
    const activeCount = Math.max(10, Math.round(particles.length * (0.35 + densityFactor * 0.65)));

    for (let i = 0; i < activeCount; i++) {
      const p = particles[i];
      p.progress += p.speed * (0.6 + densityFactor * 0.9) * state.windMultiplier * motionFactor;
      if (p.progress > 1) {
        p.progress = 0;
      }

      const t = p.progress;
      const liftY = -Math.sin(t * Math.PI) * (16 + state.alturaKm * 8);
      const driftDist = t * (reachSpan * 0.85 + state.alturaKm * 25);
      const lateralWobble = Math.sin(timeMs * 0.003 + p.wobblePhase) * (6 + t * 24) + p.offsetY * t;

      const cx = 320 + driftDist * cosA - lateralWobble * sinA;
      const cy = 315 + driftDist * sinA + lateralWobble * cosA + liftY;
      const radius = p.size * (0.65 + t * 1.45) * (0.7 + densityFactor * 0.5);
      const alpha = (1 - t * 0.85) * (0.25 + densityFactor * 0.55);

      const puff = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      puff.setAttribute("cx", cx.toFixed(1));
      puff.setAttribute("cy", cy.toFixed(1));
      puff.setAttribute("r", radius.toFixed(1));
      puff.setAttribute("fill", colors.smokeFill);
      puff.setAttribute("stroke", colors.smokeStroke);
      puff.setAttribute("stroke-width", "0.8");
      puff.setAttribute("opacity", Math.max(0, Math.min(0.9, alpha)).toFixed(2));

      smokeParticlesGroup.appendChild(puff);
    }
  }

  function drawActivityChart() {
    const canvas = dom.activityChartCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scenario = SCENARIOS[state.currentScenario];
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const padLeft = 34;
    const padRight = 14;
    const padTop = 14;
    const padBottom = 24;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    ctx.font = "10px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    const yTicks = [0, 25, 50, 75];
    yTicks.forEach((val) => {
      const yPos = padTop + plotH - (val / 75) * plotH;

      ctx.strokeStyle = val === 0 ? "rgba(165, 198, 238, 0.35)" : "rgba(130, 168, 218, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, yPos);
      ctx.lineTo(width - padRight, yPos);
      ctx.stroke();

      ctx.fillStyle = "#9cb3d1";
      ctx.fillText(String(val), padLeft - 7, yPos);
    });

    const bars = scenario.hourlyExhalations;
    const barSlotW = plotW / bars.length;
    const barW = Math.max(4, barSlotW * 0.58);

    bars.forEach((exh, idx) => {
      const normHeight = Math.min(1, exh / 45) * (plotH * 0.85);
      const x = padLeft + idx * barSlotW + (barSlotW - barW) / 2;
      const y = padTop + plotH - normHeight;

      const barGrad = ctx.createLinearGradient(0, y, 0, padTop + plotH);
      barGrad.addColorStop(0, "#ff3838");
      barGrad.addColorStop(1, "#990f14");

      ctx.fillStyle = barGrad;
      ctx.fillRect(x, y, barW, normHeight);
    });

    if (state.chartShowLine) {
      const heights = scenario.hourlyHeight;
      const points = heights.map((km, idx) => {
        const scaled = (km / 5) * 75;
        const x = padLeft + idx * barSlotW + barSlotW / 2;
        const y = padTop + plotH - Math.min(1, scaled / 75) * plotH;
        return { x, y };
      });

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      points.forEach((pt, idx) => {
        if (idx % 3 === 0 || idx === points.length - 1) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    ctx.fillStyle = "#b7cae4";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const xMarks = [
      { label: "6h", index: 5 },
      { label: "12h", index: 11 },
      { label: "18h", index: 17 },
      { label: "24h", index: 23 }
    ];
    xMarks.forEach((m) => {
      const x = padLeft + m.index * barSlotW + barSlotW / 2;
      ctx.fillText(m.label, x, padTop + plotH + 6);
    });
  }

  function applyScenario(scenarioKey) {
    const s = SCENARIOS[scenarioKey] || SCENARIOS.actual;
    state.currentScenario = scenarioKey;
    state.simulating = Boolean(s.isSimulation);
    state.density = s.densityDefault;
    state.tone = s.toneDefault;
    state.alturaKm = s.alturaKm;
    state.windSpeedKmH = s.windSpeedKmH;
    state.reachKm = s.reachKm;
    state.windMultiplier = Number((s.windSpeedKmH / 22).toFixed(2));

    if (dom.alertPhaseText) {
      dom.alertPhaseText.textContent = s.phase;
      dom.alertPhaseText.style.color = s.alertColor;
    }
    if (dom.alertActivityText) dom.alertActivityText.textContent = s.activity;
    if (dom.kpiExhalaciones) dom.kpiExhalaciones.textContent = String(s.exhalaciones);
    if (dom.kpiAltura) dom.kpiAltura.textContent = s.alturaKm.toFixed(1);
    if (dom.kpiViento) dom.kpiViento.textContent = s.viento;
    if (dom.kpiTemperatura) dom.kpiTemperatura.textContent = s.temperatura;

    if (dom.windArrowIcon) {
      dom.windArrowIcon.style.transform = `rotate(${s.windAngleDeg}deg)`;
    }
    if (dom.smnDirectionText) dom.smnDirectionText.textContent = s.smnDirection;
    if (dom.smnArrowIcon) {
      dom.smnArrowIcon.style.transform = `rotate(${s.smnAngleDeg}deg)`;
    }
    if (dom.smnConeGroup) {
      dom.smnConeGroup.setAttribute("transform", `translate(168, 128) rotate(${s.smnAngleDeg})`);
    }

    if (simControlsRefs.densityRange) {
      simControlsRefs.densityRange.value = String(state.density);
      simControlsRefs.densityValueLabel.textContent = `${state.density}%`;
    }
    if (simControlsRefs.toneSelect) {
      simControlsRefs.toneSelect.value = state.tone;
    }
    if (simControlsRefs.numAlturaInput) {
      simControlsRefs.numAlturaInput.value = String(state.alturaKm);
    }
    if (simControlsRefs.numVientoInput) {
      simControlsRefs.numVientoInput.value = String(state.windSpeedKmH);
    }
    if (simControlsRefs.numAlcanceInput) {
      simControlsRefs.numAlcanceInput.value = String(state.reachKm);
    }
    if (simControlsRefs.toggleSimRunBtn) {
      simControlsRefs.toggleSimRunBtn.classList.toggle("active", state.simulating);
      simControlsRefs.toggleSimRunBtn.textContent = state.simulating
        ? "Detener simulación"
        : "Iniciar simulación";
    }

    updateLiveAndSimIndicators();
    updatePlumeVisuals();
    drawActivityChart();
  }

  function updateMapTransform() {
    if (!dom.mapCanvasLayer) return;
    dom.mapCanvasLayer.style.transform = `translate(${state.panX.toFixed(1)}px, ${state.panY.toFixed(1)}px) scale(${state.zoom.toFixed(2)})`;
  }

  function initMapDragAndZoom() {
    if (!dom.mapViewport) return;

    dom.mapViewport.addEventListener("mousedown", (e) => {
      if (e.target.closest(".map-zoom-controls")) return;
      state.isDragging = true;
      state.dragStartX = e.clientX - state.panX;
      state.dragStartY = e.clientY - state.panY;
      dom.mapViewport.classList.add("dragging");
    });

    window.addEventListener("mousemove", (e) => {
      if (!state.isDragging) return;
      const maxPan = 120 * state.zoom;
      const rawX = e.clientX - state.dragStartX;
      const rawY = e.clientY - state.dragStartY;
      state.panX = Math.max(-maxPan, Math.min(maxPan, rawX));
      state.panY = Math.max(-maxPan * 0.6, Math.min(maxPan * 0.6, rawY));
      updateMapTransform();
    });

    window.addEventListener("mouseup", () => {
      if (!state.isDragging) return;
      state.isDragging = false;
      dom.mapViewport?.classList.remove("dragging");
    });

    dom.mapViewport.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.12 : -0.12;
        state.zoom = Math.max(0.85, Math.min(2.0, state.zoom + delta));
        updateMapTransform();
      },
      { passive: false }
    );
  }

  function renderSubView(sectionName) {
    if (!subViewsContainer) return;

    if (sectionName === "inicio") {
      subViewsContainer.style.display = "none";
      return;
    }

    subViewsContainer.style.display = "block";
    const s = SCENARIOS[state.currentScenario];

    if (sectionName === "simulacion") {
      state.simulating = true;
      updateLiveAndSimIndicators();
      subViewsContainer.innerHTML = `
        <div class="subview-header">
          <h3>Módulo de Simulación Activa</h3>
          <button type="button" class="subview-close-btn" id="backToInicioBtn">Volver a Inicio</button>
        </div>
        <p class="subview-desc">
          La simulación está activa. Arrastra el mapa con el mouse, usa la rueda o los botones de zoom, cambia el tono y densidad, ajusta los valores numéricos o escribe un texto personalizado sobre la simulación.
        </p>
      `;
      dom.simulatorPanel?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (sectionName === "reportes") {
      subViewsContainer.innerHTML = `
        <div class="subview-header">
          <h3>Reportes del Escenario (${state.simulating ? "Simulación" : "En tiempo real"})</h3>
          <button type="button" class="subview-close-btn" id="backToInicioBtn">Volver a Inicio</button>
        </div>
        <div class="subview-grid-2">
          <div class="subview-box">
            <strong>Escenario:</strong> ${s.label}<br />
            <strong>Exhalaciones (24 h):</strong> ${s.exhalaciones}<br />
            <strong>Altura máxima:</strong> ${state.alturaKm.toFixed(1)} km
          </div>
          <div class="subview-box">
            <strong>Trayectoria SMN:</strong> ${s.smnDirection}<br />
            <strong>Viento:</strong> ${s.viento} (${state.windSpeedKmH} km/h)<br />
            <span class="subview-warn">${state.simulating ? "Valores en modo simulación." : "Estado de monitoreo actual (demo local)."}</span>
          </div>
        </div>
      `;
    } else if (sectionName === "configuracion") {
      subViewsContainer.innerHTML = `
        <div class="subview-header">
          <h3>Configuración de Simulación y Visualización</h3>
          <button type="button" class="subview-close-btn" id="backToInicioBtn">Volver a Inicio</button>
        </div>
        <div class="subview-grid-2">
          <div class="subview-box">
            <label for="windSpeedMultiplier">Velocidad del viento: <strong id="windMultLabel">${state.windMultiplier.toFixed(1)}x</strong></label><br />
            <input type="range" id="windSpeedMultiplier" min="0.5" max="2.5" step="0.1" value="${state.windMultiplier}" />
          </div>
          <div class="subview-box">
            <button type="button" class="subview-action-btn" id="resetDemoBtn">Restablecer estado inicial</button>
          </div>
        </div>
      `;

      const multInput = document.getElementById("windSpeedMultiplier");
      const multLabel = document.getElementById("windMultLabel");
      multInput?.addEventListener("input", (e) => {
        state.windMultiplier = Number(e.target.value);
        state.windSpeedKmH = Math.round(22 * state.windMultiplier);
        if (simControlsRefs.numVientoInput) {
          simControlsRefs.numVientoInput.value = String(state.windSpeedKmH);
        }
        state.simulating = true;
        updateLiveAndSimIndicators();
        if (multLabel) multLabel.textContent = `${state.windMultiplier.toFixed(1)}x`;
      });

      document.getElementById("resetDemoBtn")?.addEventListener("click", () => {
        state.windMultiplier = 1;
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        state.simulating = false;
        updateMapTransform();
        if (dom.scenarioSelect) dom.scenarioSelect.value = "actual";
        applyScenario("actual");
        renderSubView("configuracion");
      });
    } else if (sectionName === "acerca") {
      subViewsContainer.innerHTML = `
        <div class="subview-header">
          <h3>Acerca de POPO ALERTA 360°</h3>
          <button type="button" class="subview-close-btn" id="backToInicioBtn">Volver a Inicio</button>
        </div>
        <p class="subview-desc">
          Interfaz web educativa desarrollada con HTML5, CSS3 y JavaScript puro para simular escenarios de dispersión de ceniza volcánica del Popocatépetl. <strong>Importante:</strong> Todo este simulador opera con datos locales de demostración y no está conectado en tiempo real ni cuenta con datos 100 % verificados. Para información y alertas oficiales, consulta siempre a CENAPRED, CONAGUA y SMN.
        </p>
      `;
    }

    document.getElementById("backToInicioBtn")?.addEventListener("click", () => {
      setActiveNav("inicio");
    });
  }

  function setActiveNav(sectionName) {
    state.activeNav = sectionName;
    dom.navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === sectionName);
    });
    renderSubView(sectionName);
    if (window.innerWidth <= 820 && dom.sidebar) {
      dom.sidebar.classList.remove("open");
    }
  }

  function updateReferenceClock() {
    if (!dom.liveDateTime) return;
    const now = new Date();
    const months = [
      "ENE.", "FEB.", "MAR.", "ABR.", "MAY.", "JUN.",
      "JUL.", "AGO.", "SEP.", "OCT.", "NOV.", "DIC."
    ];
    const day = String(now.getDate()).padStart(2, "0");
    const month = months[now.getMonth()] || "";
    const year = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    dom.liveDateTime.textContent = `${day} ${month} ${year} • ${hh}:${mm} h`;
  }

  function bindEvents() {
    dom.navItems.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.section || "inicio";
        setActiveNav(target);
      });
    });

    dom.mobileMenuBtn?.addEventListener("click", () => {
      dom.sidebar?.classList.toggle("open");
    });

    dom.scenarioSelect?.addEventListener("change", (e) => {
      applyScenario(e.target.value);
    });

    dom.zoomInBtn?.addEventListener("click", () => {
      state.zoom = Math.min(2.0, state.zoom + 0.15);
      updateMapTransform();
    });

    dom.zoomOutBtn?.addEventListener("click", () => {
      state.zoom = Math.max(0.85, state.zoom - 0.15);
      updateMapTransform();
    });

    dom.zoomResetBtn?.addEventListener("click", () => {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      updateMapTransform();
    });

    dom.toggleChartModeBtn?.addEventListener("click", () => {
      state.chartShowLine = !state.chartShowLine;
      drawActivityChart();
    });
  }

  function startAnimationLoop(timestamp) {
    renderVectorFieldAndPlume(timestamp);
    window.requestAnimationFrame(startAnimationLoop);
  }

  buildSubViews();
  buildSimulationControls();
  appendFooterDisclaimer();
  initSvgSimulationLayers();
  initMapDragAndZoom();
  bindEvents();
  applyScenario("actual");
  updateReferenceClock();
  window.setInterval(updateReferenceClock, 1000);
  window.requestAnimationFrame(startAnimationLoop);
})();