const agents = [
  {
    id: "director",
    name: "Agente Director",
    short: "AD",
    color: "#2f6b4f",
    role: "Orquesta la solicitud, divide subtareas, resuelve conflictos y consolida la respuesta.",
    skills: ["orquestacion", "priorizacion", "sintesis"]
  },
  {
    id: "inventory",
    name: "Analista de Inventario",
    short: "AI",
    color: "#345f9f",
    role: "Detecta sobrestock, rotacion lenta, riesgo de margen y oportunidades de bundles.",
    skills: ["stock", "margen", "demanda"]
  },
  {
    id: "marketing",
    name: "Estratega de Marketing",
    short: "EM",
    color: "#0f7d80",
    role: "Propone campanas, segmentos, promociones y mensajes de recuperacion comercial.",
    skills: ["campanas", "segmentacion", "conversion"]
  },
  {
    id: "support",
    name: "Agente de Soporte",
    short: "AS",
    color: "#9d3d39",
    role: "Analiza reclamos, fricciones del cliente y acciones de retencion posventa.",
    skills: ["reclamos", "SLA", "retencion"]
  },
  {
    id: "finance",
    name: "Analista Financiero",
    short: "AF",
    color: "#b16a14",
    role: "Evalua impacto en margen, costo de incentivos y escenarios de rentabilidad.",
    skills: ["ROI", "margen", "pricing"]
  },
  {
    id: "creative",
    name: "Redactor Creativo",
    short: "RC",
    color: "#6b4bb8",
    role: "Convierte la estrategia en mensajes claros para clientes, equipos y canales.",
    skills: ["copy", "marca", "claridad"]
  },
  {
    id: "risk",
    name: "Validador de Riesgo",
    short: "VR",
    color: "#5f6b33",
    role: "Busca riesgos operativos, promesas excesivas, sesgos y condiciones de aplicacion.",
    skills: ["riesgo", "calidad", "gobernanza"]
  }
];

const scenarios = {
  retail: "Tenemos una tienda online de productos electronicos. Bajaron las ventas 18% este mes, hay sobrestock de audifonos premium y aumentaron los reclamos por entregas tardias. Necesito una estrategia integral para recuperar ventas sin destruir margen.",
  support: "Somos una empresa B2B SaaS. Subieron los tickets criticos, el equipo de soporte esta saturado y varios clientes enterprise amenazan con cancelar. Necesito un plan de contencion, priorizacion y comunicacion para los proximos 30 dias."
};

const canvas = document.querySelector("#swarmCanvas");
const ctx = canvas.getContext("2d");
const timeline = document.querySelector("#agentTimeline");
const finalAnswer = document.querySelector("#finalAnswer");
const activeAgentName = document.querySelector("#activeAgentName");
const activeAgentTask = document.querySelector("#activeAgentTask");
const requestStatus = document.querySelector("#requestStatus");
const stepCounter = document.querySelector("#stepCounter");
const requestInput = document.querySelector("#requestInput");
const priority = document.querySelector("#priority");
const horizon = document.querySelector("#horizon");

let activeAgent = "director";
let pulse = 0;
let currentEvents = [];
let animationFrame;
let stageWidth = 900;
let stageHeight = 520;

function byId(id) {
  return agents.find((agent) => agent.id === id);
}

function renderCatalog() {
  const catalog = document.querySelector("#agentCatalog");
  catalog.innerHTML = agents.map((agent) => `
    <article class="agent-card">
      <div class="avatar" style="background:${agent.color}">${agent.short}</div>
      <h3>${agent.name}</h3>
      <p>${agent.role}</p>
      <div class="tag-row">${agent.skills.map((skill) => `<span class="tag">${skill}</span>`).join("")}</div>
    </article>
  `).join("");
}

function drawSwarm() {
  const width = stageWidth;
  const height = stageHeight;
  ctx.clearRect(0, 0, width, height);

  const center = { x: width * 0.5, y: height * 0.5 };
  const radius = Math.min(width, height) * 0.32;
  const outerAgents = agents.filter((agent) => agent.id !== "director");

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0f1815");
  gradient.addColorStop(1, "#1d2b25");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 30; i += 1) {
    const x = (i * 131 + pulse * 16) % width;
    const y = (i * 71 + pulse * 9) % height;
    ctx.fillStyle = i % 3 === 0 ? "#e6f07d" : "#8eb8a2";
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  outerAgents.forEach((agent, index) => {
    const angle = (Math.PI * 2 * index) / outerAgents.length - Math.PI / 2;
    const x = center.x + Math.cos(angle) * radius;
    const y = center.y + Math.sin(angle) * radius;
    const isActive = activeAgent === agent.id;

    ctx.strokeStyle = isActive ? "#e6f07d" : "rgba(255,255,255,0.22)";
    ctx.lineWidth = isActive ? 3 : 1;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    drawNode(x, y, agent, isActive);
  });

  drawNode(center.x, center.y, byId("director"), activeAgent === "director", true);
  pulse += 0.015;
  animationFrame = requestAnimationFrame(drawSwarm);
}

function drawNode(x, y, agent, isActive, isDirector = false) {
  const base = isDirector ? 48 : 38;
  const size = isActive ? base + Math.sin(pulse * 8) * 4 + 6 : base;

  ctx.shadowColor = isActive ? "rgba(230,240,125,0.65)" : "rgba(0,0,0,0.25)";
  ctx.shadowBlur = isActive ? 24 : 12;
  ctx.fillStyle = agent.color;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 18px Inter, system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(agent.short, x, y);

  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = "700 13px Inter, system-ui";
  ctx.fillText(agent.name.replace("Agente ", "").replace("Analista ", ""), x, y + size + 18);
}

function buildEvents(request, selectedPriority, selectedHorizon) {
  const isSupport = /ticket|soporte|cancelar|enterprise|cliente/i.test(request);
  const isRetail = /inventario|stock|sobrestock|ventas|tienda|margen|producto/i.test(request);

  if (isSupport && !isRetail) {
    return [
      ["director", "Recibo una solicitud de crisis de soporte. Divido el problema en contencion inmediata, priorizacion de clientes, comunicacion ejecutiva y reduccion de carga operativa."],
      ["support", "Detecto tres focos: tickets criticos sin triaje, clientes enterprise sin visibilidad y agentes humanos ocupados en consultas repetibles."],
      ["finance", "La prioridad economica es proteger cuentas de alto valor. Sugiero clasificar por ARR, riesgo de churn y severidad tecnica antes de cualquier respuesta masiva."],
      ["marketing", "Propongo mensajes diferenciados: disculpa concreta para cuentas afectadas, tablero de avance para decisores y comunicacion preventiva para clientes sanos."],
      ["risk", "Riesgo: prometer tiempos que operaciones no puede cumplir. La comunicacion debe incluir ventanas realistas, responsables y actualizaciones programadas."],
      ["creative", "Redacto el mensaje base: reconocemos impacto, priorizamos casos criticos, abrimos canal dedicado y compartimos progreso cada 24 horas."],
      ["director", `Converjo en un plan de ${selectedHorizon}: triaje por valor y severidad, war room de soporte, automatizacion de respuestas repetibles y reporte ejecutivo diario.`]
    ];
  }

  return [
    ["director", "Analizo la solicitud como un problema combinado de ventas, inventario, experiencia de entrega y margen. Activo agentes de inventario, marketing, soporte, finanzas y riesgo."],
    ["inventory", "El sobrestock de audifonos premium no debe liquidarse de forma plana. Recomiendo bundles con accesorios de alta rotacion y beneficios limitados por segmento."],
    ["marketing", "La caida de ventas requiere reactivacion de demanda. Sugiero campanas para clientes con afinidad a audio, retargeting de carritos abandonados y oferta por tiempo limitado."],
    ["support", "Los reclamos por entregas tardias pueden destruir la campana. Antes de acelerar ventas, necesitamos promesas de entrega realistas y compensacion selectiva a clientes afectados."],
    ["finance", `Con prioridad en ${selectedPriority.toLowerCase()}, evitaria descuentos profundos. Mejor: bundle, garantia extendida, envio priorizado para tickets altos y cupos limitados.`],
    ["risk", "Conflicto detectado: marketing quiere urgencia, soporte pide cautela. Propongo bloquear la promesa de envio rapido solo a zonas donde operaciones tenga cumplimiento probado."],
    ["creative", "La narrativa debe vender valor, no remate: sonido premium, disponibilidad limitada, entrega verificada por zona y beneficio extra para clientes leales."],
    ["director", `Cierro la deliberacion con un plan de ${selectedHorizon}: recuperar ventas con segmentacion, liberar stock sin destruir margen y reparar confianza operativa.`]
  ];
}

function renderEvent(agentId, text, index) {
  const agent = byId(agentId);
  const article = document.createElement("article");
  article.className = "event";
  article.innerHTML = `
    <div class="avatar" style="background:${agent.color}">${agent.short}</div>
    <div>
      <strong>${agent.name}<span>${String(index + 1).padStart(2, "0")}</span></strong>
      <p>${text}</p>
    </div>
  `;
  return article;
}

function buildFinalAnswer(request, selectedPriority, selectedHorizon) {
  const isSupport = /ticket|soporte|cancelar|enterprise|cliente/i.test(request) && !/inventario|stock|sobrestock|ventas|tienda|margen|producto/i.test(request);

  if (isSupport) {
    return `
      <div class="metric-strip">
        <div class="metric"><span>Tiempo de contencion</span><strong>48h</strong></div>
        <div class="metric"><span>Clientes en riesgo</span><strong>-35%</strong></div>
        <div class="metric"><span>Carga repetitiva</span><strong>-28%</strong></div>
      </div>
      <h3>Decision del Agente Director</h3>
      <p>Ejecutar un plan de estabilizacion de ${selectedHorizon}, priorizando ${selectedPriority.toLowerCase()} sin ocultar el estado real del servicio.</p>
      <h3>Plan recomendado</h3>
      <ul>
        <li>Crear triaje diario por severidad, valor de cuenta y riesgo de cancelacion.</li>
        <li>Asignar un canal dedicado para cuentas enterprise con actualizacion cada 24 horas.</li>
        <li>Automatizar respuestas repetibles y liberar al equipo humano para casos criticos.</li>
        <li>Publicar tablero interno con responsable, bloqueo y siguiente accion por cliente.</li>
      </ul>
      <h3>Mensaje base</h3>
      <p>Estamos priorizando tu caso con un equipo dedicado. Compartiremos avances verificables cada dia hasta resolver el impacto y dejaremos documentadas las medidas para evitar recurrencia.</p>
    `;
  }

  return `
    <div class="metric-strip">
      <div class="metric"><span>Ventas esperadas</span><strong>+12%</strong></div>
      <div class="metric"><span>Stock premium</span><strong>-22%</strong></div>
      <div class="metric"><span>Margen protegido</span><strong>+6pp</strong></div>
    </div>
    <h3>Decision del Agente Director</h3>
    <p>Activar una estrategia de recuperacion de ${selectedHorizon}, optimizada para ${selectedPriority.toLowerCase()}, combinando bundles, segmentacion y control de promesa logistica.</p>
    <h3>Plan recomendado</h3>
    <ul>
      <li>Vender audifonos premium en bundles con accesorios de alta rotacion, evitando descuentos directos agresivos.</li>
      <li>Lanzar campana a clientes con historial de audio, carritos abandonados y compradores de celulares recientes.</li>
      <li>Mostrar fechas de entrega por zona y reservar envio prioritario solo donde operaciones pueda cumplir.</li>
      <li>Compensar reclamos recientes con beneficio selectivo, no con cupon masivo.</li>
      <li>Medir margen, conversion, reclamos por entrega y rotacion de stock cada 48 horas.</li>
    </ul>
    <h3>Mensaje base</h3>
    <p>Mejora tu experiencia de audio premium con un paquete limitado, entrega verificada para tu zona y beneficios exclusivos para clientes frecuentes.</p>
  `;
}

async function runSwarm() {
  const request = requestInput.value.trim();
  if (!request) {
    requestInput.focus();
    return;
  }

  currentEvents = buildEvents(request, priority.value, horizon.value);
  timeline.classList.remove("empty-state");
  timeline.innerHTML = "";
  finalAnswer.className = "final-answer empty-state";
  finalAnswer.textContent = "El Agente Director esta consolidando las conclusiones del enjambre.";
  requestStatus.textContent = "Ejecutando";
  stepCounter.textContent = "0 eventos";

  for (let i = 0; i < currentEvents.length; i += 1) {
    const [agentId, text] = currentEvents[i];
    const agent = byId(agentId);
    activeAgent = agentId;
    activeAgentName.textContent = agent.name;
    activeAgentTask.textContent = text.slice(0, 94) + (text.length > 94 ? "..." : "");
    timeline.appendChild(renderEvent(agentId, text, i));
    timeline.scrollTop = timeline.scrollHeight;
    stepCounter.textContent = `${i + 1} eventos`;
    await wait(650);
  }

  finalAnswer.className = "final-answer";
  finalAnswer.innerHTML = buildFinalAnswer(request, priority.value, horizon.value);
  requestStatus.textContent = "Completada";
  activeAgent = "director";
  activeAgentName.textContent = "Agente Director";
  activeAgentTask.textContent = "Respuesta optima consolidada";
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setupNavigation() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
      button.classList.add("active");
      document.querySelector(`#${button.dataset.view}`).classList.add("active");
    });
  });
}

function setupActions() {
  document.querySelector("#runSwarm").addEventListener("click", runSwarm);
  document.querySelector("#loadRetail").addEventListener("click", () => {
    requestInput.value = scenarios.retail;
  });
  document.querySelector("#loadSupport").addEventListener("click", () => {
    requestInput.value = scenarios.support;
  });
  document.querySelector("#copyResult").addEventListener("click", async () => {
    const text = finalAnswer.innerText || finalAnswer.textContent;
    await navigator.clipboard.writeText(text.trim());
    const button = document.querySelector("#copyResult");
    button.textContent = "✓";
    setTimeout(() => {
      button.textContent = "⧉";
    }, 1100);
  });
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  stageWidth = Math.max(1, Math.floor(rect.width));
  stageHeight = Math.max(1, Math.floor(rect.height));
  canvas.width = Math.floor(stageWidth * scale);
  canvas.height = Math.floor(stageHeight * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
renderCatalog();
setupNavigation();
setupActions();
resizeCanvas();
cancelAnimationFrame(animationFrame);
drawSwarm();
