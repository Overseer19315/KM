"use strict";

/* =========================================================
   KANE MAINFRAME
   DIVI-64 INTERNAL SYSTEM
   OFFLINE APPLICATION ENGINE
   ========================================================= */

/* =========================================================
   01. SYSTEM CONSTANTS
   ========================================================= */

const KANE = {
  name: "KANE MAINFRAME",
  version: "1.0.0",
  organization: "DIVI-64",
  timezone: "Europe/Madrid",
  sessionTimeout: 30 * 60 * 1000,
  reportHour: 0,
  creator: "ANDRÉS",
  creatorTitle: "COMANDANTE SENIOR",
  accounts: {
    COS: {
      username: "COS",
      name: "ANDRÉS",
      rank: "COMANDANTE SENIOR",
      clearance: "CL-5",
      permissions: "ALL"
    },
    CO: {
      username: "CO",
      name: "HUGO",
      rank: "COMANDANTE",
      clearance: "CL-4",
      permissions: "OPERATIONAL"
    }
  }
};

const STORAGE = {
  session: "kane_session",
  reports: "kane_reports",
  logs: "kane_logs",
  memory: "kane_memory",
  settings: "kane_settings",
  personnel: "kane_personnel",
  daily: "kane_daily_reports",
  conversation: "kane_conversation"
};

let currentUser = null;
let lastActivity = Date.now();
let currentReport = null;
let currentKnowledge = null;
let chatHistory = [];
let lastFactIndex = -1;
let activeView = "dashboard";

/* =========================================================
   02. ORIGINAL WEEKLY ACCESS CODES
   168 ORIGINAL CODES — DO NOT MODIFY
   ========================================================= */

const KANE_WEEKLY_CODES = {
  Monday: [
    "9G9x8MqJOy", "CAREEhkzqF", "6b8GUXgr2H", "iOd7sSa0fD",
    "n9nnmgyu7o", "8AhXKoExVr", "MM88aqS4KZ", "g66CEWPRKT",
    "oFmYlyPB81", "sJYz5PlQYZ", "6C2DmqaLYc", "YrQF7fryxh",
    "t1SNH7jeDG", "BlYycTRXj8", "qKY3tmudn5", "Gzh7Qm4BU5",
    "jV3mrRui8I", "L5r7ly4fsj", "CFoZrNRlMP", "bCI6P9wjt5",
    "of5PQes6Qj", "QaTrM6KoY3", "6QwvibaC4I", "0cj2NTvkH7"
  ],
  Tuesday: [
    "T4iKlj7lzo", "kTJlY1BvlL", "EdqZ7jxTBr", "TfhkBjsqIa",
    "LxUXcv8rC1", "yXqyWEUyIn", "CP5KYf7Pr6", "rKT7SxiZpu",
    "mpNcx2ZJIU", "8N0R13MYQB", "5RUqnVic2o", "PwFEYAGxaG",
    "qCYU7TG5gr", "vVMkQqVCSA", "K4tc6JI0aO", "AvdW9dKrOE",
    "IEbFqqZTbH", "gCOiTpjGPj", "nu51YFqfUn", "asAUcUs3ZA",
    "SalgL5mWba", "cdPYvpawu4", "3MMJHF9rAE", "vAjBXpo9uI"
  ],
  Wednesday: [
    "cKaIFKnDX2", "QLHXc1AOHN", "xU2L6dGOQ3", "qpuBmhoIbP",
    "r1X4PBnTy4", "eHoCx7MUoa", "j21G1seNBg", "PgtiKsQ6V5",
    "Ds0IkcbFyx", "Ui4v833Eh9", "VI38mhs6Di", "SfEPkrFuFS",
    "LxKAUFdSNZ", "gbThUrr3Yl", "keArUWIDcz", "SYryVb9MFq",
    "q48xxffpm2", "1vlU7ngbec", "iWltl8l8bn", "8PxoN7XWRd",
    "vyOSnkdz1E", "SeXRtUoDtk", "yOCHRp1zUa", "OEKqaNRgv1"
  ],
  Thursday: [
    "fNFcuzcosp", "UQo4RhC2Td", "x4J12gUDgA", "X2SYcA0YIx",
    "N5GTj307ND", "C3CoEmZWTm", "ZK4yxGgzJt", "0Ykj4m8WC8",
    "FIfOLdjCuu", "tnzlvG3k5Q", "uFEBMObX0j", "Jewn2kXVLG",
    "h6gs5IEcxh", "OEFpcyfNQ7", "MtSfItJhpO", "kYqbwEHhTN",
    "9mlIxCVtvU", "2PtDnNrbOw", "RJI5chnUSW", "fkMGQxiiAr",
    "JLEVKgEdsB", "hY6dXoLFKU", "NwGhHfPiaA", "vBz4h9j8AV"
  ],
  Friday: [
    "6fU5nVE7Ka", "AQ9vKjEJbQ", "fhp160l9sk", "GOI1roCDoC",
    "X4ZxZdzjRL", "jvHIlcvt0X", "ytVCNZmpx4", "stnJ1DU5hm",
    "ifaXBnfFZo", "aW0G49V6aX", "de61FM6QLz", "u8HEZxUFxe",
    "0Eh7kZp4Ea", "TXf0ZFLzC1", "5Ha8W3xA56", "CMNGJh8uRc",
    "c7b6Fx2boc", "sSIXMpcg7n", "xFbr4R84IE", "YPaRj4F9aR",
    "joKQsxnzi8", "oAtq9OVvw6", "TMARpP7aK4", "P3TxM5B8C0"
  ],
  Saturday: [
    "5Jh7fRPsZ9", "ojLgyVT5aq", "Yd4Z48j1qZ", "IaPdKHhSe9",
    "WgcPs7iRzR", "jKY3Kuw57k", "MegdEQcagS", "v2Bl7hd2hl",
    "IHrMfankUg", "h1WhEriSsW", "hbzOUUKTzZ", "gUB404RqLY",
    "WsqoX0UG0Q", "vcuvBa09Fe", "cUIODzKBv8", "38KVufkipv",
    "QoDBCQb3wn", "dprmteK8x8", "4IGugnwMRu", "ag0gxB9fze",
    "sVkf5taQPi", "YrHcJlLsj6", "87fhNSXVme", "Tv2N7hCOZm"
  ],
  Sunday: [
    "Gin8d0NXxM", "oJkpQJSSFh", "t1UNAwyBOz", "OSmaSqpKCl",
    "IeX5sp1hKZ", "qfdKOXpTqg", "6TCyBOIQo5", "gQkfgOvp4B",
    "WY0M5yOouQ", "DRWIxhtHqk", "6pVQf6Rbpb", "5VCpFlMJuw",
    "2ibri0y8Kk", "LxFiyk7Lis", "sbaVzQQ9Yd", "aTEEs7SPNE",
    "cfhO0lxsCT", "ndSUH1w65G", "dXmsEfD49E", "YgQ446YDLL",
    "KzpvXKY2II", "WpvEeCe9ka", "1t3Qc2feCP", "11CgP6utah"
  ]
};

function getMadridDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: KANE.timezone,
    weekday: "long",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    second: "2-digit",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  return Object.fromEntries(
    parts.filter(p => p.type !== "literal").map(p => [p.type, p.value])
  );
}

function getKaneCurrentAccessCode(date = new Date()) {
  const p = getMadridDateParts(date);
  const hour = Number(p.hour);
  return KANE_WEEKLY_CODES[p.weekday]?.[hour] || null;
}

function getMadridDateKey(date = new Date()) {
  const p = getMadridDateParts(date);
  return `${p.year}-${p.month}-${p.day}`;
}

function getMadridTime(date = new Date()) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: KANE.timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).format(date);
}

function getMadridDate(date = new Date()) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: KANE.timezone,
    dateStyle: "full"
  }).format(date);
}

/* =========================================================
   03. UTILITIES
   ========================================================= */

function $(id) {
  return document.getElementById(id);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function safeJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("KANE STORAGE ERROR:", error);
    notify("Storage error. The browser may be out of space.");
    return false;
  }
}

function notify(message) {
  const box = $("notice");
  if (!box) return;

  box.textContent = message;
  box.classList.remove("hidden");

  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => box.classList.add("hidden"), 3500);
}

function nowISO() {
  return new Date().toISOString();
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "UNKNOWN";
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: KANE.timezone,
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function randomId(prefix = "ID") {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36).slice(2, 7).toUpperCase()}`;
}

function normalize(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getCurrentAccount() {
  return currentUser ? KANE.accounts[currentUser] : null;
}

function isCOS() {
  return currentUser === "COS";
}

function canAdmin() {
  return isCOS();
}

function getReports() {
  return safeJSON(STORAGE.reports, []);
}

function setReports(value) {
  saveJSON(STORAGE.reports, value);
}

function getLogs() {
  return safeJSON(STORAGE.logs, []);
}

function addLog(type, description, actor = currentUser || "SYSTEM") {
  const logs = getLogs();

  logs.unshift({
    id: randomId("LOG"),
    timestamp: nowISO(),
    type,
    actor,
    description
  });

  saveJSON(STORAGE.logs, logs.slice(0, 1500));
  renderActivity();
  renderRecentActivity();
}

function getMemory() {
  return safeJSON(STORAGE.memory, {
    COS: [],
    CO: []
  });
}

function getPersonnelData() {
  return safeJSON(STORAGE.personnel, {
    COS: {
      sessions: 0,
      reports: 0,
      lastAccess: null
    },
    CO: {
      sessions: 0,
      reports: 0,
      lastAccess: null
    }
  });
}

function getSettings() {
  return safeJSON(STORAGE.settings, {
    tone: "Professional",
    humor: "HIGH",
    initiative: "MODERATE",
    reasoningDepth: "automatic",
    strictVerification: true,
    explanation: "ADAPTIVE"
  });
}

/* =========================================================
   04. KNOWLEDGE BASE
   101 CATEGORIES
   ========================================================= */

const KNOWLEDGE = [
  {
    id: 1, group: "general", name: "Saludos",
    description: "Saludos, aperturas y fórmulas de inicio.",
    keywords: "hola buenas dias tardes noches saludo",
    article: `
      <h4>Definición</h4>
      Un saludo es una expresión utilizada para iniciar una interacción social.
      Su forma depende del idioma, el contexto, la relación entre interlocutores
      y el grado de formalidad.
      <h4>Ejemplos</h4>
      <ul>
       <li>Formal: Buenos días, ¿en qué puedo ayudarle?</li>
       <li>Neutral: Hola, ¿qué tal?</li>
       <li>Informal: ¡Buenas!</li>
      </ul>
      <h4>Uso</h4>
      El saludo establece el tono inicial de una conversación. En entornos
      institucionales conviene priorizar claridad, respeto y brevedad.
    `
  },
  {
    id: 2, group: "general", name: "Despedidas",
    description: "Cierre de conversaciones y comunicaciones.",
    keywords: "adios hasta luego despedida cierre",
    article: `
      <h4>Definición</h4>
      Las despedidas señalan el cierre de una interacción.
      <h4>Formas</h4>
      <ul>
       <li>Formal: Atentamente, reciba un cordial saludo.</li>
       <li>Neutral: Hasta luego.</li>
       <li>Informal: Nos vemos.</li>
      </ul>
      <h4>Protocolo</h4>
      En comunicaciones administrativas, una despedida debe ser adecuada
      al destinatario y mantener el tono del documento.
    `
  },
  {
    id: 3, group: "general", name: "Presentaciones e identidad",
    description: "Identificación personal y presentación profesional.",
    keywords: "presentacion identidad nombre quien soy",
    article: `
      <h4>Identidad</h4>
      Una presentación identifica a una persona, su función y el motivo
      de su comunicación.
      <h4>Estructura</h4>
      <ol>
       <li>Nombre o identificación.</li>
       <li>Cargo o función, si es pertinente.</li>
       <li>Motivo del contacto.</li>
      </ol>
      <h4>Ejemplo</h4>
      «Hola, soy Andrés, Comandante Senior de DIVI-64. Me pongo en contacto
      contigo en relación con el siguiente asunto».
    `
  },
  {
    id: 4, group: "general", name: "Agradecimientos",
    description: "Expresiones de gratitud y reconocimiento.",
    keywords: "gracias agradecimiento gratitud",
    article: `
      <h4>Concepto</h4>
      Agradecer consiste en reconocer una ayuda, acción, aportación o atención.
      <h4>Ejemplos</h4>
      «Gracias por tu colaboración», «Agradecemos su tiempo» y
      «Se reconoce la contribución realizada».
      <h4>Comunicación profesional</h4>
      Un agradecimiento debe ser sincero, concreto y proporcionado.
    `
  },
  {
    id: 5, group: "general", name: "Disculpas",
    description: "Reconocimiento de errores y reparación comunicativa.",
    keywords: "disculpa perdon error responsabilidad",
    article: `
      <h4>Elementos</h4>
      Una disculpa efectiva identifica el comportamiento, reconoce su impacto,
      asume responsabilidad y explica qué se hará para corregirlo.
      <h4>Ejemplo</h4>
      «Reconozco que mi actuación no fue adecuada. Lamento las consecuencias
      y tomaré medidas para evitar que vuelva a ocurrir».
      <h4>Distinción</h4>
      Explicar el contexto no debe convertirse en una forma de eludir
      la responsabilidad.
    `
  },
  {
    id: 6, group: "general", name: "Confirmaciones y negaciones",
    description: "Respuestas afirmativas, negativas y matizadas.",
    keywords: "si no confirmar negar afirmacion",
    article: `
      <h4>Confirmación</h4>
      Indica que una información, instrucción o recepción ha sido reconocida.
      <h4>Negación</h4>
      Expresa que algo no es correcto, posible o aceptado.
      <h4>Matices</h4>
      «Confirmado», «No consta», «Pendiente de verificación» y
      «No dispongo de información suficiente» no significan lo mismo.
      En comunicaciones formales conviene evitar ambigüedades.
    `
  },
  {
    id: 7, group: "general", name: "Preguntas generales",
    description: "Formulación, clasificación y resolución de preguntas.",
    keywords: "preguntas interrogacion que como cuando donde",
    article: `
      <h4>Tipos</h4>
      <ul>
       <li>Abiertas: permiten respuestas desarrolladas.</li>
       <li>Cerradas: suelen admitir respuestas concretas.</li>
       <li>De precisión: aclaran un dato.</li>
       <li>De comprobación: verifican una afirmación.</li>
      </ul>
      <h4>Buenas prácticas</h4>
      Una pregunta útil tiene un objetivo reconocible, evita mezclar asuntos
      y aporta el contexto necesario.
    `
  },
  {
    id: 8, group: "general", name: "Conversación casual",
    description: "Interacción cotidiana y adaptación al interlocutor.",
    keywords: "charla conversacion casual cotidiana",
    article: `
      <h4>Principios</h4>
      La conversación cotidiana combina escucha, turnos de palabra,
      referencias compartidas y adaptación del registro.
      <h4>Habilidades</h4>
      Escuchar sin interrumpir, responder al tema planteado, pedir aclaraciones
      y reconocer cuándo una conversación requiere seriedad.
    `
  },
  {
    id: 9, group: "general", name: "Humor",
    description: "Humor, ironía y comunicación no literal.",
    keywords: "humor chiste broma ironia sarcasmo",
    article: `
      <h4>Concepto</h4>
      El humor es una forma de comunicación que puede producir diversión
      mediante sorpresa, incongruencia, exageración o juego lingüístico.
      <h4>Tipos</h4>
      Ironía, parodia, absurdo, juegos de palabras y humor situacional.
      <h4>Contexto</h4>
      Una broma no siempre es apropiada. Debe adaptarse al momento,
      al interlocutor y a la sensibilidad de las personas implicadas.
    `
  },
  {
    id: 10, group: "general", name: "Cortesía y protocolo",
    description: "Normas de respeto y comportamiento institucional.",
    keywords: "cortesia protocolo respeto etiqueta formal",
    article: `
      <h4>Protocolo</h4>
      El protocolo establece convenciones para ordenar interacciones
      y comunicaciones.
      <h4>Principios</h4>
      Respeto, puntualidad, claridad, tratamiento adecuado y coherencia.
      <h4>Ámbito administrativo</h4>
      Los tratamientos y las jerarquías deben aplicarse conforme
      a las reglas de la organización, sin confundir cortesía con autoridad.
    `
  },

  {
    id: 11, group: "identity", name: "Identidad de KANE",
    description: "Nombre, función y propósito del sistema.",
    keywords: "kane identidad quien eres nombre",
    article: `
      <h4>Identidad</h4>
      KANE MAINFRAME es un sistema local de asistencia, organización,
      consulta documental y gestión administrativa.
      <h4>Organización</h4>
      DIVI-64.
      <h4>Objetivo</h4>
      Facilitar consultas, cálculos, documentos, memoria local y operaciones
      autorizadas.
    `
  },
  {
    id: 12, group: "identity", name: "Significado de KANE",
    description: "Identificación institucional del nombre KANE.",
    keywords: "significado kane siglas",
    article: `
      <h4>Identificación</h4>
      KANE es el nombre operativo asignado al sistema.
      <h4>Uso</h4>
      Se utiliza como identificador de la interfaz, el motor conversacional
      y los módulos administrativos de DIVI-64.
      No debe atribuirse un significado oficial a sus letras si no ha sido
      definido expresamente por el creador.
    `
  },
  {
    id: 13, group: "identity", name: "Capacidades",
    description: "Funciones reales y capacidades incorporadas.",
    keywords: "capacidades funciones que puede hacer",
    article: `
      <h4>Capacidades incorporadas</h4>
      <ul>
       <li>Consultar artículos incluidos en la base de conocimientos.</li>
       <li>Buscar categorías y conceptos.</li>
       <li>Realizar cálculos matemáticos compatibles.</li>
       <li>Crear y archivar informes.</li>
       <li>Registrar actividad local.</li>
       <li>Gestionar preferencias y memoria local.</li>
       <li>Generar informes diarios al ejecutar la aplicación.</li>
      </ul>
      <h4>Limitación</h4>
      KANE no dispone de acceso automático a Internet ni de un modelo
      lingüístico remoto en esta versión.
    `
  },
  {
    id: 14, group: "identity", name: "Limitaciones",
    description: "Restricciones técnicas y operativas.",
    keywords: "limitaciones restricciones errores offline",
    article: `
      <h4>Limitaciones principales</h4>
      <ul>
       <li>El conocimiento está limitado al contenido incorporado.</li>
       <li>No puede verificar noticias actuales sin fuentes externas.</li>
       <li>No aprende automáticamente de Internet.</li>
       <li>La autenticación del navegador no es seguridad robusta.</li>
       <li>La aplicación necesita estar abierta para ejecutar tareas.</li>
      </ul>
      <h4>Principio de transparencia</h4>
      Si una respuesta no está respaldada por información disponible,
      debe indicarse la incertidumbre.
    `
  },
  {
    id: 15, group: "identity", name: "Origen y desarrollo",
    description: "Evolución y documentación del sistema.",
    keywords: "origen desarrollo historia kane",
    article: `
      <h4>Desarrollo</h4>
      KANE se estructura como una aplicación web local con HTML, CSS
      y JavaScript.
      <h4>Arquitectura</h4>
      Interfaz, lógica de aplicación, almacenamiento del navegador,
      repositorio de conocimiento y motores de procesamiento.
      <h4>Versionado</h4>
      Cada modificación debe documentarse para evitar pérdida de funciones
      y cambios accidentales.
    `
  },
  {
    id: 16, group: "identity", name: "Versión y estado",
    description: "Identificación de versiones y estado operativo.",
    keywords: "version estado sistema operativo",
    article: `
      <h4>Versión</h4>
      El número de versión identifica una revisión concreta del software.
      <h4>Estados</h4>
      ONLINE: sesión activa.
      IDLE: actividad reducida o ausencia temporal de interacción.
      EXPIRED: sesión caducada.
      OFFLINE: sistema no conectado a servicios externos.
      <h4>Registro</h4>
      Las versiones deben registrar cambios, correcciones y compatibilidad.
    `
  },
  {
    id: 17, group: "identity", name: "Personalidad",
    description: "Tono, formalidad y estilo comunicativo.",
    keywords: "personalidad tono formal informal sarcástico",
    article: `
      <h4>Personalidad configurada</h4>
      Profesional, inteligente, adaptable y ocasionalmente sarcástica.
      <h4>Prioridades</h4>
      Exactitud antes que humor, respeto antes que sarcasmo y claridad
      antes que complejidad innecesaria.
      <h4>Adaptación</h4>
      El tono puede ajustarse a las preferencias del usuario.
    `
  },
  {
    id: 18, group: "identity", name: "Configuración del usuario",
    description: "Preferencias y parámetros individuales.",
    keywords: "configuracion usuario preferencias perfil",
    article: `
      <h4>Preferencias</h4>
      El sistema puede almacenar tono, profundidad de respuesta
      y preferencias locales.
      <h4>Separación</h4>
      Los perfiles COS y CO deben mantenerse separados.
      <h4>Privacidad</h4>
      La información local puede ser accesible a quien tenga acceso
      al dispositivo o a los archivos del navegador.
    `
  },
  {
    id: 19, group: "identity", name: "Funciones del sistema",
    description: "Módulos principales de KANE.",
    keywords: "funciones modulos herramientas",
    article: `
      <h4>Módulos</h4>
      Dashboard, Assistant, Knowledge Base, Reasoning Engine,
      Personnel Management, Report Center, Statistics,
      Memory, Conversation Engine, Security y Activity Logs.
      <h4>Integración</h4>
      Los módulos comparten información mediante funciones internas
      y almacenamiento local.
    `
  },
  {
    id: 20, group: "identity", name: "Funcionamiento",
    description: "Flujo interno de procesamiento.",
    keywords: "funcionamiento arquitectura proceso",
    article: `
      <h4>Flujo general</h4>
      <ol>
       <li>Recepción de la entrada.</li>
       <li>Normalización del texto.</li>
       <li>Identificación aproximada de la intención.</li>
       <li>Búsqueda de información local.</li>
       <li>Procesamiento o cálculo si corresponde.</li>
       <li>Construcción de respuesta.</li>
       <li>Registro de actividad cuando proceda.</li>
      </ol>
    `
  },

  {
    id: 21, group: "intelligence", name: "Cultura general",
    description: "Conceptos generales de distintas disciplinas.",
    keywords: "cultura general conocimientos sociedad mundo",
    article: `
      <h4>Concepto</h4>
      La cultura general comprende conocimientos de distintas áreas
      que permiten interpretar el entorno.
      <h4>Áreas</h4>
      Historia, geografía, ciencia, arte, política, economía, literatura,
      tecnología y sociedad.
      <h4>Método</h4>
      Conviene distinguir hechos contrastados, interpretaciones y opiniones.
    `
  },
  {
    id: 22, group: "intelligence", name: "Historia",
    description: "Estudio de sociedades y acontecimientos del pasado.",
    keywords: "historia antiguedad edad media moderna contemporanea",
    article: `
      <h4>Qué estudia</h4>
      La historia investiga el pasado humano mediante fuentes escritas,
      materiales, orales y visuales.
      <h4>Periodización orientativa</h4>
      <ul>
       <li>Prehistoria: antes de los sistemas de escritura.</li>
       <li>Edad Antigua: primeras civilizaciones y mundo clásico.</li>
       <li>Edad Media: sociedades medievales.</li>
       <li>Edad Moderna: expansión oceánica, estados modernos y cambios culturales.</li>
       <li>Edad Contemporánea: desde finales del siglo XVIII hasta el presente.</li>
      </ul>
      <h4>Fuentes</h4>
      Las fuentes primarias proceden del periodo estudiado.
      Las secundarias interpretan o analizan esas fuentes.
      <h4>Método histórico</h4>
      Contextualizar, comparar testimonios, evaluar su fiabilidad
      y evitar juzgar el pasado sin considerar su contexto.
    `
  },
  {
    id: 23, group: "intelligence", name: "Geografía",
    description: "Estudio del espacio físico y humano.",
    keywords: "geografia paises continentes rios montanas clima",
    article: `
      <h4>Geografía física</h4>
      Estudia relieve, clima, aguas, suelos, ecosistemas y procesos naturales.
      <h4>Geografía humana</h4>
      Analiza población, ciudades, economía, migraciones y organización territorial.
      <h4>Conceptos</h4>
      Latitud: distancia angular respecto al ecuador.
      Longitud: distancia angular respecto al meridiano de referencia.
      Escala: relación entre distancia cartográfica y distancia real.
      <h4>Cartografía</h4>
      Los mapas representan información espacial y pueden distorsionar
      superficies, distancias o formas según su proyección.
    `
  },
  {
    id: 24, group: "intelligence", name: "Ciencia",
    description: "Método científico y conocimiento empírico.",
    keywords: "ciencia metodo cientifico hipotesis experimento",
    article: `
      <h4>Método científico</h4>
      La ciencia desarrolla explicaciones mediante observación,
      formulación de hipótesis, experimentación, análisis y revisión.
      <h4>Conceptos</h4>
      Hipótesis: explicación provisional comprobable.
      Teoría científica: marco explicativo respaldado por abundante evidencia.
      Ley científica: describe una regularidad o relación.
      <h4>Importante</h4>
      Una teoría científica no es simplemente una opinión o una suposición.
      El conocimiento científico puede revisarse ante nuevas pruebas.
    `
  },
  {
    id: 25, group: "intelligence", name: "Física",
    description: "Materia, energía, movimiento y fuerzas.",
    keywords: "fisica movimiento fuerza energia masa velocidad",
    article: `
      <h4>Mecánica</h4>
      Estudia movimiento, equilibrio y fuerzas.
      <h4>Leyes de Newton</h4>
      Primera: un cuerpo mantiene su estado de movimiento si la fuerza neta
      es cero.
      Segunda: la fuerza neta es igual a masa por aceleración, F = m·a.
      Tercera: las interacciones producen fuerzas iguales y opuestas
      sobre cuerpos distintos.
      <h4>Magnitudes</h4>
      Velocidad = distancia / tiempo.
      Aceleración = cambio de velocidad / tiempo.
      Peso = masa × gravedad.
      <h4>Energía</h4>
      La energía puede transformarse, pero en un sistema aislado
      se conserva.
      <h4>Unidades SI</h4>
      Metro, kilogramo, segundo, amperio, kelvin, mol y candela.
    `
  },
  {
    id: 26, group: "intelligence", name: "Química",
    description: "Composición y transformación de la materia.",
    keywords: "quimica atomos moleculas elementos tabla periodica",
    article: `
      <h4>Materia</h4>
      La materia está formada por átomos y moléculas.
      <h4>Átomo</h4>
      Contiene protones y neutrones en el núcleo y electrones alrededor.
      El número de protones determina el elemento químico.
      <h4>Enlaces</h4>
      Iónico: transferencia de electrones y atracción entre iones.
      Covalente: compartición de pares de electrones.
      Metálico: electrones deslocalizados en una red metálica.
      <h4>Reacciones</h4>
      Una reacción reorganiza átomos. La masa total se conserva
      en un sistema cerrado.
      <h4>pH</h4>
      Es una medida relacionada con la actividad de los iones hidrógeno.
      A 25 °C, un pH inferior a 7 suele ser ácido y superior a 7 básico
      en disoluciones acuosas habituales.
    `
  },
  {
    id: 27, group: "intelligence", name: "Biología",
    description: "Seres vivos, células y ecosistemas.",
    keywords: "biologia celulas adn genes evolucion organismo",
    article: `
      <h4>La célula</h4>
      Es la unidad básica estructural y funcional de los seres vivos.
      <h4>Tipos celulares</h4>
      Procariotas: no tienen núcleo delimitado por membrana.
      Eucariotas: poseen núcleo y orgánulos membranosos.
      <h4>ADN</h4>
      El ácido desoxirribonucleico almacena información genética.
      <h4>Evolución</h4>
      Las poblaciones cambian a lo largo de generaciones.
      La selección natural es uno de los mecanismos evolutivos.
      <h4>Ecosistemas</h4>
      Incluyen organismos y factores físicos que interactúan.
    `
  },
  {
    id: 28, group: "intelligence", name: "Astronomía",
    description: "Universo, estrellas, planetas y galaxias.",
    keywords: "astronomia universo planetas estrellas sol galaxia",
    article: `
      <h4>Sistema solar</h4>
      Está formado por el Sol, ocho planetas, planetas enanos,
      satélites, asteroides y cometas.
      <h4>Planetas</h4>
      Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno.
      <h4>Estrellas</h4>
      Son objetos que producen energía mediante procesos de fusión nuclear
      en sus regiones internas durante gran parte de su vida.
      <h4>Galaxias</h4>
      Son enormes sistemas de estrellas, gas, polvo y materia oscura.
      La Vía Láctea es nuestra galaxia.
      <h4>Escalas</h4>
      La unidad astronómica se usa para distancias del sistema solar.
      El año luz mide distancia, no tiempo.
    `
  },
  {
    id: 29, group: "intelligence", name: "Tecnología",
    description: "Herramientas, sistemas y evolución tecnológica.",
    keywords: "tecnologia dispositivos digital innovacion",
    article: `
      <h4>Concepto</h4>
      La tecnología aplica conocimientos y técnicas para resolver problemas.
      <h4>Áreas</h4>
      Electrónica, informática, telecomunicaciones, robótica,
      materiales, energía y biotecnología.
      <h4>Evaluación</h4>
      Una tecnología debe valorarse por su utilidad, fiabilidad,
      accesibilidad, coste, impacto ambiental y seguridad.
    `
  },
  {
    id: 30, group: "intelligence", name: "Informática",
    description: "Procesamiento de información y sistemas computacionales.",
    keywords: "informatica ordenador computadora software hardware",
    article: `
      <h4>Concepto</h4>
      La informática estudia el tratamiento automático de información.
      <h4>Hardware</h4>
      Componentes físicos: procesador, memoria, almacenamiento,
      placa base y periféricos.
      <h4>Software</h4>
      Programas, sistemas operativos y aplicaciones.
      <h4>Datos</h4>
      Los datos son representaciones que pueden procesarse y transformarse
      en información.
      <h4>Binario</h4>
      Los sistemas digitales utilizan bits, que representan dos estados,
      habitualmente 0 y 1.
    `
  },

  {
    id: 31, group: "mathematics", name: "Aritmética",
    description: "Números y operaciones fundamentales.",
    keywords: "aritmetica suma resta multiplicacion division numeros",
    article: `
      <h4>Operaciones</h4>
      Suma, resta, multiplicación, división, potencias y raíces.
      <h4>Jerarquía</h4>
      Paréntesis, potencias y raíces, multiplicaciones y divisiones,
      sumas y restas.
      Las operaciones de igual prioridad se resuelven de izquierda a derecha.
      <h4>Fracciones</h4>
      Para sumar fracciones se necesita un denominador común.
      Para multiplicarlas se multiplican numeradores y denominadores.
      <h4>Porcentajes</h4>
      x % de una cantidad = cantidad × x / 100.
    `
  },
  {
    id: 32, group: "mathematics", name: "Álgebra",
    description: "Variables, expresiones y ecuaciones.",
    keywords: "algebra ecuaciones variables polinomios",
    article: `
      <h4>Variables</h4>
      Una variable representa un valor que puede cambiar o ser desconocido.
      <h4>Ecuación</h4>
      Una igualdad que contiene una o más incógnitas.
      <h4>Ecuación lineal</h4>
      ax + b = 0, con a distinto de cero, tiene solución x = -b/a.
      <h4>Polinomios</h4>
      Expresiones formadas por sumas de términos con coeficientes
      y potencias enteras no negativas de variables.
      <h4>Factorización</h4>
      Expresa una expresión como producto de factores.
    `
  },
  {
    id: 33, group: "mathematics", name: "Geometría",
    description: "Figuras, dimensiones y relaciones espaciales.",
    keywords: "geometria triangulo circulo area volumen angulos",
    article: `
      <h4>Triángulos</h4>
      La suma de sus ángulos interiores es 180 grados en geometría euclidiana.
      Área = base × altura / 2.
      <h4>Rectángulo</h4>
      Área = base × altura.
      Perímetro = 2 × (base + altura).
      <h4>Círculo</h4>
      Área = πr².
      Longitud = 2πr.
      <h4>Volumen</h4>
      Prisma = área de base × altura.
      Cilindro = πr²h.
      Esfera = 4πr³/3.
      <h4>Pitágoras</h4>
      En un triángulo rectángulo: a² + b² = c².
    `
  },
  {
    id: 34, group: "mathematics", name: "Estadística",
    description: "Recopilación, descripción e interpretación de datos.",
    keywords: "estadistica media mediana moda desviacion datos",
    article: `
      <h4>Media</h4>
      Suma de valores dividida entre el número de observaciones.
      <h4>Mediana</h4>
      Valor central de los datos ordenados.
      <h4>Moda</h4>
      Valor que aparece con mayor frecuencia.
      <h4>Dispersión</h4>
      El rango es máximo menos mínimo.
      La desviación estándar mide dispersión respecto a la media.
      <h4>Correlación</h4>
      Una asociación entre variables no demuestra por sí sola causalidad.
    `
  },
  {
    id: 35, group: "mathematics", name: "Probabilidad",
    description: "Análisis matemático de sucesos inciertos.",
    keywords: "probabilidad azar eventos sucesos",
    article: `
      <h4>Probabilidad</h4>
      En un modelo equiprobable, P(A) = casos favorables / casos posibles.
      <h4>Complementario</h4>
      P(no A) = 1 - P(A).
      <h4>Independencia</h4>
      Dos sucesos independientes cumplen P(A y B) = P(A)P(B).
      <h4>Condicional</h4>
      P(A dado B) = P(A y B) / P(B), si P(B) es mayor que cero.
    `
  },
  {
    id: 36, group: "mathematics", name: "Conversiones",
    description: "Conversión entre unidades y sistemas de medida.",
    keywords: "conversion unidades metros centimetros kilos litros",
    article: `
      <h4>Longitud</h4>
      1 km = 1000 m.
      1 m = 100 cm.
      1 cm = 10 mm.
      <h4>Masa</h4>
      1 kg = 1000 g.
      1 g = 1000 mg.
      <h4>Tiempo</h4>
      1 hora = 60 minutos.
      1 minuto = 60 segundos.
      <h4>Volumen</h4>
      1 litro = 1000 mililitros.
      1 m³ = 1000 litros.
      <h4>Temperatura</h4>
      °F = °C × 9/5 + 32.
      K = °C + 273,15.
    `
  },
  {
    id: 37, group: "mathematics", name: "Problemas matemáticos",
    description: "Métodos de resolución y comprobación.",
    keywords: "problemas matematicos resolver ejercicios",
    article: `
      <h4>Método</h4>
      <ol>
       <li>Leer el enunciado.</li>
       <li>Identificar los datos.</li>
       <li>Determinar qué se pregunta.</li>
       <li>Elegir una operación o modelo.</li>
       <li>Resolver paso a paso.</li>
       <li>Comprobar el resultado y las unidades.</li>
      </ol>
      <h4>Control</h4>
      Una solución numérica debe ser coherente con el contexto.
    `
  },
  {
    id: 38, group: "mathematics", name: "Lógica",
    description: "Razonamiento formal y relaciones entre proposiciones.",
    keywords: "logica razonamiento proposiciones verdad falso",
    article: `
      <h4>Proposición</h4>
      En lógica clásica, una proposición puede ser verdadera o falsa.
      <h4>Conectores</h4>
      AND: verdadero si ambas proposiciones son verdaderas.
      OR: verdadero si al menos una es verdadera.
      NOT: invierte el valor lógico.
      IMPLICA: si A implica B, no puede darse A verdadera y B falsa.
      <h4>Falacias</h4>
      Ad hominem, falsa dicotomía, generalización apresurada,
      falso dilema causal y apelación a la autoridad.
      <h4>Principio</h4>
      La validez de un argumento depende de su estructura,
      no de que su conclusión resulte atractiva.
    `
  },
  {
    id: 39, group: "mathematics", name: "Secuencias y patrones",
    description: "Detección de regularidades y estructuras.",
    keywords: "secuencias patrones series sucesiones",
    article: `
      <h4>Sucesión aritmética</h4>
      Cada término se obtiene sumando una diferencia constante.
      a(n) = a(1) + (n-1)d.
      <h4>Sucesión geométrica</h4>
      Cada término se obtiene multiplicando por una razón constante.
      a(n) = a(1)r^(n-1).
      <h4>Patrones</h4>
      Pueden ser numéricos, geométricos, lingüísticos o temporales.
      Siempre conviene comprobar más de un término antes de afirmar
      una regla.
    `
  },
  {
    id: 40, group: "mathematics", name: "Resolución de problemas",
    description: "Estrategias generales para resolver situaciones.",
    keywords: "resolver problemas analisis estrategia",
    article: `
      <h4>Proceso</h4>
      Definir el problema, separar hechos de supuestos, identificar
      restricciones, generar alternativas, comparar consecuencias
      y comprobar resultados.
      <h4>Evaluación</h4>
      Una solución debe ser viable, proporcional y verificable.
    `
  },

  {
    id: 41, group: "education", name: "Español",
    description: "Lengua española y comunicación.",
    keywords: "espanol lengua castellano idioma",
    article: `
      <h4>Lengua</h4>
      El español es una lengua romance derivada del latín.
      Se habla en España y en numerosos países de América,
      además de comunidades de otros lugares.
      <h4>Variedades</h4>
      Presenta variaciones fonéticas, léxicas y gramaticales.
      Ninguna variedad es intrínsecamente inferior.
      <h4>Comunicación</h4>
      Incluye comprensión oral, expresión oral, lectura y escritura.
    `
  },
  {
    id: 42, group: "education", name: "Gramática",
    description: "Estructura y funcionamiento de la lengua.",
    keywords: "gramatica sustantivo verbo adjetivo sujeto predicado",
    article: `
      <h4>Categorías gramaticales</h4>
      Sustantivo, adjetivo, verbo, adverbio, pronombre,
      determinante, preposición, conjunción e interjección.
      <h4>Oración</h4>
      La oración es una estructura sintáctica que expresa una predicación.
      <h4>Sujeto y predicado</h4>
      El sujeto concuerda generalmente con el verbo.
      El predicado contiene el verbo y sus complementos.
      <h4>Concordancia</h4>
      Los elementos relacionados deben concordar según las reglas
      gramaticales correspondientes.
    `
  },
  {
    id: 43, group: "education", name: "Ortografía",
    description: "Normas de escritura y puntuación.",
    keywords: "ortografia tildes acentos comas puntos",
    article: `
      <h4>Acentuación</h4>
      Las palabras agudas llevan tilde cuando terminan en vocal, n o s.
      Las llanas llevan tilde cuando no terminan en vocal, n o s.
      Las esdrújulas y sobresdrújulas llevan tilde.
      <h4>Puntuación</h4>
      El punto cierra enunciados.
      La coma separa elementos y marca determinadas pausas sintácticas.
      Los dos puntos introducen explicaciones, enumeraciones o citas.
      <h4>Mayúsculas</h4>
      Se usan al inicio de oración y en nombres propios,
      entre otros casos normativos.
    `
  },
  {
    id: 44, group: "education", name: "Vocabulario",
    description: "Significado, uso y relaciones entre palabras.",
    keywords: "vocabulario sinonimos antonimos significado",
    article: `
      <h4>Relaciones léxicas</h4>
      Sinónimos: significados semejantes.
      Antónimos: significados opuestos.
      Homónimos: palabras con coincidencia formal y distinto significado.
      Polisemia: una palabra con varios significados relacionados.
      <h4>Contexto</h4>
      El significado concreto de una palabra depende de su uso.
    `
  },
  {
    id: 45, group: "education", name: "Traducciones",
    description: "Transferencia de significado entre idiomas.",
    keywords: "traduccion idiomas traducir",
    article: `
      <h4>Traducción</h4>
      Consiste en expresar en una lengua el contenido de un texto
      escrito originalmente en otra.
      <h4>Principios</h4>
      Mantener significado, tono, intención y contexto.
      <h4>Problemas habituales</h4>
      Falsos amigos, expresiones idiomáticas, referencias culturales
      y diferencias gramaticales.
      <h4>Control</h4>
      Una traducción literal puede ser incorrecta si ignora el sentido.
    `
  },
  {
    id: 46, group: "education", name: "Inglés",
    description: "Gramática y vocabulario básico de inglés.",
    keywords: "ingles english grammar vocabulary",
    article: `
      <h4>Pronombres personales</h4>
      I, you, he, she, it, we, they.
      <h4>Verbo to be</h4>
      I am, you are, he/she/it is, we are, they are.
      <h4>Present simple</h4>
      Se utiliza para hábitos, rutinas y hechos generales.
      En tercera persona singular suele añadirse -s al verbo.
      <h4>Past simple</h4>
      Expresa acciones terminadas en el pasado.
      Los verbos regulares suelen añadir -ed; los irregulares
      tienen formas propias.
      <h4>Future</h4>
      Will puede expresar predicciones, decisiones espontáneas
      y otros usos futuros.
    `
  },
  {
    id: 47, group: "education", name: "Literatura",
    description: "Obras, géneros y análisis literario.",
    keywords: "literatura novelas poesia teatro escritores",
    article: `
      <h4>Géneros</h4>
      Narrativa, lírica y teatro son grandes categorías tradicionales.
      <h4>Elementos narrativos</h4>
      Narrador, personajes, espacio, tiempo, trama y punto de vista.
      <h4>Poesía</h4>
      Puede utilizar ritmo, métrica, rima, imágenes y figuras retóricas.
      <h4>Análisis</h4>
      Conviene separar tema, argumento, estructura, estilo y contexto.
    `
  },
  {
    id: 48, group: "education", name: "Comprensión lectora",
    description: "Interpretación y análisis de textos.",
    keywords: "comprension lectora leer texto idea principal",
    article: `
      <h4>Lectura eficaz</h4>
      Identificar tema, propósito, ideas principales y secundarias.
      <h4>Inferencia</h4>
      Deducir información implícita a partir de indicios textuales.
      <h4>Evaluación</h4>
      Diferenciar hechos, opiniones, argumentos y ejemplos.
      <h4>Resumen</h4>
      Un buen resumen conserva las ideas esenciales sin copiar
      innecesariamente el texto original.
    `
  },
  {
    id: 49, group: "education", name: "Redacción",
    description: "Producción de textos claros y estructurados.",
    keywords: "redaccion escribir texto parrafo ensayo",
    article: `
      <h4>Estructura básica</h4>
      Introducción, desarrollo y conclusión.
      <h4>Coherencia</h4>
      Las ideas deben seguir una secuencia comprensible.
      <h4>Cohesión</h4>
      Conectores y referencias deben relacionar correctamente
      las partes del texto.
      <h4>Revisión</h4>
      Revisar contenido, ortografía, gramática, claridad y tono.
    `
  },
  {
    id: 50, group: "education", name: "Explicaciones educativas",
    description: "Métodos de aprendizaje y enseñanza.",
    keywords: "educacion aprender estudiar ensenar explicar",
    article: `
      <h4>Aprendizaje</h4>
      El aprendizaje implica adquirir y consolidar conocimientos,
      habilidades y actitudes.
      <h4>Estrategias útiles</h4>
      Recuperación activa, práctica distribuida, ejemplos resueltos,
      autoevaluación y explicación con palabras propias.
      <h4>Comprobación</h4>
      Entender un tema significa poder explicarlo y aplicarlo,
      no solo reconocer sus palabras.
    `
  },

  {
    id: 51, group: "technology", name: "Programación",
    description: "Diseño de algoritmos y desarrollo de software.",
    keywords: "programacion codigo algoritmo javascript python",
    article: `
      <h4>Concepto</h4>
      Programar consiste en expresar instrucciones que un sistema
      puede ejecutar.
      <h4>Conceptos fundamentales</h4>
      Variables, tipos de datos, operadores, condiciones, bucles,
      funciones, estructuras de datos y módulos.
      <h4>Algoritmo</h4>
      Conjunto finito y ordenado de pasos para resolver un problema.
      <h4>Buenas prácticas</h4>
      Nombres claros, funciones pequeñas, validación de entradas,
      manejo de errores y pruebas.
    `
  },
  {
    id: 52, group: "technology", name: "HTML y CSS",
    description: "Estructura y presentación de páginas web.",
    keywords: "html css web pagina etiquetas estilos",
    article: `
      <h4>HTML</h4>
      Define la estructura semántica del documento.
      Ejemplos: header, main, section, article, footer.
      <h4>CSS</h4>
      Controla presentación, disposición, colores, tipografía
      y adaptación a diferentes pantallas.
      <h4>Modelo de caja</h4>
      Content, padding, border y margin.
      <h4>Diseño adaptable</h4>
      Las media queries permiten adaptar estilos según el tamaño
      y características del dispositivo.
    `
  },
  {
    id: 53, group: "technology", name: "JavaScript",
    description: "Lenguaje de programación de la web.",
    keywords: "javascript js funciones objetos arrays dom",
    article: `
      <h4>Conceptos</h4>
      Variables: let, const.
      Funciones: bloques reutilizables.
      Arrays: colecciones ordenadas.
      Objetos: estructuras de propiedades y valores.
      <h4>DOM</h4>
      Permite interactuar con la estructura de un documento web.
      <h4>Eventos</h4>
      Permiten responder a acciones como clics, envíos y cambios.
      <h4>Almacenamiento</h4>
      localStorage guarda datos en el navegador entre sesiones.
      No debe utilizarse como almacén seguro de contraseñas.
    `
  },
  {
    id: 54, group: "technology", name: "Sistemas operativos",
    description: "Gestión de recursos y ejecución de programas.",
    keywords: "windows linux android ios sistema operativo",
    article: `
      <h4>Funciones</h4>
      Gestión de procesos, memoria, archivos, dispositivos,
      usuarios y permisos.
      <h4>Ejemplos</h4>
      Windows, GNU/Linux, macOS, Android e iOS.
      <h4>Proceso</h4>
      Un proceso es una instancia de un programa en ejecución.
      <h4>Sistema de archivos</h4>
      Organiza información en archivos y directorios.
    `
  },
  {
    id: 55, group: "technology", name: "Hardware",
    description: "Componentes físicos de un equipo informático.",
    keywords: "hardware cpu gpu ram ssd placa base",
    article: `
      <h4>Procesador</h4>
      Ejecuta instrucciones y coordina operaciones.
      <h4>RAM</h4>
      Memoria de trabajo temporal; pierde su contenido al apagarse.
      <h4>Almacenamiento</h4>
      SSD y HDD conservan datos sin alimentación.
      <h4>GPU</h4>
      Procesa gráficos y otras tareas paralelas.
      <h4>Placa base</h4>
      Interconecta los componentes.
      <h4>Fuente de alimentación</h4>
      Suministra energía eléctrica adecuada a los componentes.
    `
  },
  {
    id: 56, group: "technology", name: "Redes",
    description: "Comunicación entre dispositivos y sistemas.",
    keywords: "redes internet wifi ethernet ip router",
    article: `
      <h4>Conceptos</h4>
      LAN: red de área local.
      WAN: red de área amplia.
      IP: dirección lógica utilizada para identificar interfaces de red.
      DNS: traduce nombres de dominio a información de direccionamiento.
      <h4>Protocolos</h4>
      TCP, UDP, HTTP, HTTPS y DNS cumplen funciones diferentes.
      <h4>Router</h4>
      Interconecta redes y dirige tráfico.
      <h4>Seguridad</h4>
      Utilizar cifrado moderno, actualizaciones y contraseñas únicas.
    `
  },
  {
    id: 57, group: "technology", name: "Inteligencia artificial",
    description: "Sistemas computacionales que realizan tareas cognitivas.",
    keywords: "inteligencia artificial ia machine learning modelos",
    article: `
      <h4>Concepto</h4>
      La inteligencia artificial estudia sistemas capaces de realizar
      tareas como clasificación, predicción, reconocimiento y generación.
      <h4>Aprendizaje automático</h4>
      Los modelos identifican patrones a partir de datos.
      <h4>Redes neuronales</h4>
      Modelos computacionales formados por unidades interconectadas.
      <h4>Modelos generativos</h4>
      Pueden producir texto, imágenes, audio o código.
      <h4>Limitaciones</h4>
      Pueden cometer errores, reproducir sesgos o generar información
      aparentemente convincente pero falsa.
    `
  },
  {
    id: 58, group: "technology", name: "Ciberseguridad defensiva",
    description: "Protección de sistemas, datos y usuarios.",
    keywords: "ciberseguridad seguridad digital phishing malware",
    article: `
      <h4>Objetivos</h4>
      Confidencialidad, integridad y disponibilidad.
      <h4>Medidas defensivas</h4>
      Actualizaciones, copias de seguridad, autenticación multifactor,
      mínimo privilegio y protección antimalware.
      <h4>Phishing</h4>
      Intento de engañar a una persona para que revele información
      o realice una acción insegura.
      <h4>Incidentes</h4>
      Documentar, aislar sistemas afectados cuando proceda,
      preservar evidencias y acudir a responsables autorizados.
      <h4>Principio</h4>
      La seguridad requiere prevención, detección y recuperación.
    `
  },
  {
    id: 59, group: "technology", name: "Bases de datos",
    description: "Organización, consulta y conservación de información.",
    keywords: "bases datos sql tablas registros consultas",
    article: `
      <h4>Base de datos</h4>
      Conjunto organizado de información.
      <h4>Relacional</h4>
      Organiza datos en tablas relacionadas.
      <h4>SQL</h4>
      Lenguaje utilizado para consultar y modificar bases relacionales.
      <h4>Conceptos</h4>
      Clave primaria, clave externa, índice, restricción y transacción.
      <h4>Integridad</h4>
      Las restricciones ayudan a mantener consistencia y validez.
    `
  },
  {
    id: 60, group: "technology", name: "Diagnóstico de errores",
    description: "Identificación y corrección de fallos.",
    keywords: "debug error bug solucionar fallo consola",
    article: `
      <h4>Proceso</h4>
      Reproducir el error, registrar el mensaje, aislar la causa,
      comprobar hipótesis, aplicar una corrección y volver a probar.
      <h4>Tipos</h4>
      Errores sintácticos, errores de ejecución y errores lógicos.
      <h4>Herramientas</h4>
      Consola, registros, depurador y pruebas automatizadas.
      <h4>Regla</h4>
      Cambiar una variable cada vez facilita identificar la causa.
    `
  },

  {
    id: 61, group: "productivity", name: "Gestión del tiempo",
    description: "Organización y utilización del tiempo.",
    keywords: "tiempo productividad horario organizacion",
    article: `
      <h4>Concepto</h4>
      Gestionar el tiempo significa organizar actividades según
      importancia, urgencia y recursos disponibles.
      <h4>Herramientas</h4>
      Calendarios, listas, bloques de tiempo y revisión periódica.
      <h4>Principio</h4>
      Una planificación realista debe incluir descansos y margen
      para imprevistos.
    `
  },
  {
    id: 62, group: "productivity", name: "Gestión de tareas",
    description: "Seguimiento de actividades y responsabilidades.",
    keywords: "tareas pendientes lista seguimiento",
    article: `
      <h4>Campos recomendados</h4>
      Título, descripción, responsable, prioridad, fecha límite
      y estado.
      <h4>Estados</h4>
      Pendiente, en curso, bloqueada y completada.
      <h4>Control</h4>
      Una tarea debe ser suficientemente concreta para poder
      comprobar si se ha terminado.
    `
  },
  {
    id: 63, group: "productivity", name: "Planificación",
    description: "Definición de objetivos y etapas.",
    keywords: "planificar planificacion objetivos etapas",
    article: `
      <h4>Proceso</h4>
      Definir objetivo, identificar recursos, dividir el trabajo,
      establecer plazos, asignar responsables y revisar avances.
      <h4>Objetivos SMART</h4>
      Específicos, medibles, alcanzables, relevantes y temporales.
      <h4>Revisión</h4>
      Los planes deben adaptarse a cambios justificados.
    `
  },
  {
    id: 64, group: "productivity", name: "Documentos",
    description: "Creación y gestión de documentos.",
    keywords: "documentos archivos pdf docx formato",
    article: `
      <h4>Tipos</h4>
      Informes, memorandos, actas, procedimientos, registros
      y comunicaciones.
      <h4>Elementos</h4>
      Título, autor, fecha, versión, contenido y clasificación.
      <h4>Control documental</h4>
      Mantener versiones identificables, evitar duplicados
      y conservar registros de cambios.
    `
  },
  {
    id: 65, group: "productivity", name: "Redacción administrativa",
    description: "Comunicación escrita institucional.",
    keywords: "administrativo redaccion memorando oficio",
    article: `
      <h4>Principios</h4>
      Claridad, precisión, neutralidad, trazabilidad y coherencia.
      <h4>Estructura</h4>
      Identificación, asunto, antecedentes, contenido,
      decisión o solicitud y cierre.
      <h4>Lenguaje</h4>
      Evitar expresiones ambiguas y afirmaciones no verificadas.
    `
  },
  {
    id: 66, group: "productivity", name: "Informes",
    description: "Registro y análisis formal de información.",
    keywords: "informes reportes resumen ejecutivo conclusiones",
    article: `
      <h4>Elementos</h4>
      Identificador, fecha, autor, categoría, resumen ejecutivo,
      contenido, hallazgos, conclusiones y recomendaciones.
      <h4>Fuentes</h4>
      Diferenciar datos aportados, datos registrados e interpretaciones.
      <h4>Calidad</h4>
      Las conclusiones deben derivarse de los hechos documentados.
    `
  },
  {
    id: 67, group: "productivity", name: "Resúmenes",
    description: "Síntesis fiel de información.",
    keywords: "resumen sintetizar resumir ideas",
    article: `
      <h4>Objetivo</h4>
      Reducir la extensión conservando las ideas esenciales.
      <h4>Método</h4>
      Identificar tesis, argumentos, datos relevantes y conclusión.
      <h4>Fidelidad</h4>
      No introducir opiniones propias como si fueran parte
      del documento original.
    `
  },
  {
    id: 68, group: "productivity", name: "Proyectos",
    description: "Gestión de trabajos con objetivos definidos.",
    keywords: "proyectos gestion fases proyecto",
    article: `
      <h4>Fases habituales</h4>
      Inicio, planificación, ejecución, seguimiento y cierre.
      <h4>Elementos</h4>
      Alcance, calendario, presupuesto, recursos, riesgos y responsables.
      <h4>Seguimiento</h4>
      Comparar resultados reales con objetivos y documentar desviaciones.
    `
  },
  {
    id: 69, group: "productivity", name: "Prioridades",
    description: "Ordenación de actividades por importancia.",
    keywords: "prioridad urgente importante decisiones",
    article: `
      <h4>Criterios</h4>
      Impacto, urgencia, coste, dependencia y riesgo.
      <h4>Matriz básica</h4>
      Distinguir tareas importantes y urgentes ayuda a organizar
      el trabajo.
      <h4>Precaución</h4>
      Lo urgente no siempre es lo más importante.
    `
  },
  {
    id: 70, group: "productivity", name: "Procedimientos y protocolos",
    description: "Secuencias formales de actuación.",
    keywords: "procedimientos protocolo instrucciones pasos",
    article: `
      <h4>Procedimiento</h4>
      Describe cómo realizar una actividad de forma consistente.
      <h4>Componentes</h4>
      Objetivo, alcance, responsables, definiciones, pasos,
      controles y registros.
      <h4>Control de versiones</h4>
      Las modificaciones deben quedar identificadas y fechadas.
    `
  },

  {
    id: 71, group: "advanced", name: "Opiniones y valoraciones",
    description: "Diferencia entre hechos, opiniones y juicios.",
    keywords: "opinion valoracion punto vista",
    article: `
      <h4>Hecho</h4>
      Afirmación susceptible de comprobación.
      <h4>Opinión</h4>
      Valoración o interpretación de una persona.
      <h4>Evaluación</h4>
      Debe explicitar criterios y reconocer incertidumbre.
      <h4>Buena práctica</h4>
      Separar lo que se sabe de lo que se considera.
    `
  },
  {
    id: 72, group: "advanced", name: "Comparaciones",
    description: "Evaluación de semejanzas y diferencias.",
    keywords: "comparar diferencias semejanzas ventajas",
    article: `
      <h4>Método</h4>
      Definir opciones, establecer criterios comunes,
      comparar evidencias y explicar diferencias.
      <h4>Control</h4>
      No comparar elementos usando criterios distintos
      ni ocultar información desfavorable.
    `
  },
  {
    id: 73, group: "advanced", name: "Recomendaciones",
    description: "Propuestas justificadas para tomar decisiones.",
    keywords: "recomendaciones aconsejar propuesta",
    article: `
      <h4>Estructura</h4>
      Objetivo, opciones, criterios, riesgos y recomendación.
      <h4>Calidad</h4>
      Una recomendación debe justificar por qué una opción
      satisface mejor los criterios.
      <h4>Incertidumbre</h4>
      Debe indicar qué información falta y qué podría cambiar
      la decisión.
    `
  },
  {
    id: 74, group: "advanced", name: "Argumentación",
    description: "Construcción y evaluación de argumentos.",
    keywords: "argumentacion argumento tesis premisas",
    article: `
      <h4>Estructura</h4>
      Tesis, premisas, evidencia y conclusión.
      <h4>Argumento válido</h4>
      La conclusión se deriva correctamente de las premisas.
      <h4>Argumento sólido</h4>
      Además de válido, parte de premisas verdaderas.
      <h4>Evaluación</h4>
      Comprobar relevancia, fiabilidad y suficiencia de las pruebas.
    `
  },
  {
    id: 75, group: "advanced", name: "Análisis de situaciones",
    description: "Evaluación estructurada de circunstancias.",
    keywords: "analisis situaciones contexto factores",
    article: `
      <h4>Proceso</h4>
      Identificar actores, contexto, hechos, restricciones,
      intereses, riesgos y posibles resultados.
      <h4>Separación</h4>
      Distinguir observaciones de inferencias.
      <h4>Resultado</h4>
      Formular una evaluación proporcional a la evidencia disponible.
    `
  },
  {
    id: 76, group: "advanced", name: "Hipótesis",
    description: "Explicaciones provisionales y comprobables.",
    keywords: "hipotesis suposicion escenarios",
    article: `
      <h4>Hipótesis</h4>
      Propuesta explicativa que puede contrastarse con observaciones.
      <h4>Hipótesis nula</h4>
      En estadística, representa una afirmación de referencia
      sometida a contraste.
      <h4>Comprobación</h4>
      Deben definirse predicciones y condiciones que podrían
      refutar la propuesta.
    `
  },
  {
    id: 77, group: "advanced", name: "Explicaciones paso a paso",
    description: "Descomposición de problemas complejos.",
    keywords: "paso a paso explicar procedimiento",
    article: `
      <h4>Método</h4>
      Dividir una tarea en pasos pequeños, ordenados y verificables.
      <h4>Ventajas</h4>
      Facilita detectar errores, comprender dependencias
      y enseñar procedimientos.
      <h4>Control</h4>
      Cada paso debe aportar algo necesario para alcanzar el resultado.
    `
  },
  {
    id: 78, group: "advanced", name: "Reformulación de preguntas",
    description: "Clarificación de solicitudes ambiguas.",
    keywords: "reformular aclarar pregunta ambigua",
    article: `
      <h4>Objetivo</h4>
      Convertir una petición ambigua en una pregunta concreta.
      <h4>Proceso</h4>
      Identificar el tema, la acción solicitada, el contexto
      y el formato esperado.
      <h4>Principio</h4>
      Si falta un dato esencial, solicitar una aclaración concreta.
    `
  },
  {
    id: 79, group: "advanced", name: "Contradicciones",
    description: "Detección de afirmaciones incompatibles.",
    keywords: "contradicciones inconsistencias contradiccion",
    article: `
      <h4>Contradicción lógica</h4>
      Dos proposiciones son contradictorias cuando no pueden
      ser verdaderas al mismo tiempo y en el mismo sentido.
      <h4>Tipos</h4>
      Contradicción directa, inconsistencia temporal,
      incompatibilidad de datos y conflicto de definiciones.
      <h4>Resolución</h4>
      Comprobar contexto, fechas, fuentes y significado de los términos.
    `
  },
  {
    id: 80, group: "advanced", name: "Continuidad contextual",
    description: "Uso del contexto previo en una conversación.",
    keywords: "contexto continuidad conversacion memoria",
    article: `
      <h4>Contexto</h4>
      Información previa que ayuda a interpretar una solicitud actual.
      <h4>Elementos</h4>
      Tema, referencias, preferencias, restricciones y decisiones previas.
      <h4>Precaución</h4>
      No debe confundirse una inferencia con un dato confirmado.
    `
  },

  {
    id: 81, group: "culture", name: "Cine",
    description: "Historia, lenguaje y análisis cinematográfico.",
    keywords: "cine peliculas director actor pelicula",
    article: `
      <h4>Elementos</h4>
      Dirección, guion, interpretación, fotografía, montaje,
      sonido, música y diseño de producción.
      <h4>Géneros</h4>
      Drama, comedia, documental, terror, ciencia ficción,
      animación, thriller y otros.
      <h4>Análisis</h4>
      Considerar narración, puesta en escena, ritmo y contexto.
    `
  },
  {
    id: 82, group: "culture", name: "Series",
    description: "Narrativa televisiva y formatos episódicos.",
    keywords: "series television temporadas episodios",
    article: `
      <h4>Estructura</h4>
      Episodios, temporadas, arcos narrativos y tramas secundarias.
      <h4>Formatos</h4>
      Serie episódica, serializada, antología y miniserie.
      <h4>Análisis</h4>
      Estudiar evolución de personajes, continuidad, ritmo y temas.
    `
  },
  {
    id: 83, group: "culture", name: "Animación",
    description: "Técnicas y principios de animación.",
    keywords: "animacion anime dibujos stop motion",
    article: `
      <h4>Técnicas</h4>
      Animación tradicional, 2D digital, 3D, stop motion
      y técnicas mixtas.
      <h4>Principios</h4>
      Anticipación, aceleración, desaceleración, continuidad,
      exageración y temporización.
      <h4>Producción</h4>
      Diseño, storyboard, animática, animación, composición y sonido.
    `
  },
  {
    id: 84, group: "culture", name: "Videojuegos",
    description: "Diseño, plataformas y cultura del videojuego.",
    keywords: "videojuegos gaming roblox minecraft playstation",
    article: `
      <h4>Elementos</h4>
      Mecánicas, objetivos, reglas, controles, niveles y progresión.
      <h4>Géneros</h4>
      Acción, aventura, estrategia, simulación, rol,
      plataformas y deportes.
      <h4>Plataformas</h4>
      PC, consolas, móviles y sistemas portátiles.
      <h4>Diseño</h4>
      Un buen sistema de juego comunica sus reglas y responde
      de forma coherente a las acciones del jugador.
    `
  },
  {
    id: 85, group: "culture", name: "Música",
    description: "Teoría musical, géneros y producción.",
    keywords: "musica canciones ritmo melodia armonia",
    article: `
      <h4>Elementos</h4>
      Ritmo, melodía, armonía, timbre, dinámica y forma.
      <h4>Altura</h4>
      Se relaciona con la frecuencia de vibración.
      <h4>Tempo</h4>
      Indica la velocidad de una pieza.
      <h4>Producción</h4>
      Grabación, edición, mezcla y masterización.
      <h4>Géneros</h4>
      Clásica, rock, pop, jazz, electrónica, hip-hop,
      música tradicional y muchas otras formas.
    `
  },
  {
    id: 86, group: "culture", name: "Deportes",
    description: "Reglas, entrenamiento y organización deportiva.",
    keywords: "deportes futbol baloncesto tenis competicion",
    article: `
      <h4>Deporte</h4>
      Actividad física organizada con reglas y objetivos.
      <h4>Elementos</h4>
      Técnica, táctica, preparación física, reglamento
      y espíritu deportivo.
      <h4>Principios</h4>
      Seguridad, respeto, juego limpio y adaptación a la edad
      y condición de cada participante.
    `
  },
  {
    id: 87, group: "culture", name: "Literatura fantástica",
    description: "Mundos imaginarios y elementos sobrenaturales.",
    keywords: "fantasia fantasia literaria magia mundos",
    article: `
      <h4>Características</h4>
      Mundos imaginarios, sistemas mágicos, criaturas,
      conflictos extraordinarios y mitologías propias.
      <h4>Subgéneros</h4>
      Alta fantasía, fantasía urbana, fantasía oscura
      y fantasía histórica.
      <h4>Construcción de mundos</h4>
      Geografía, historia, culturas, reglas y coherencia interna.
    `
  },
  {
    id: 88, group: "culture", name: "Mitología",
    description: "Relatos tradicionales y sistemas simbólicos.",
    keywords: "mitologia griega romana nordica egipcia dioses",
    article: `
      <h4>Concepto</h4>
      La mitología reúne relatos tradicionales sobre dioses,
      héroes, orígenes y fenómenos naturales.
      <h4>Tradiciones</h4>
      Griega, romana, nórdica, egipcia, mesopotámica,
      japonesa y muchas otras.
      <h4>Estudio</h4>
      Debe distinguirse el relato mítico de la evidencia histórica
      y arqueológica.
    `
  },
  {
    id: 89, group: "culture", name: "Curiosidades",
    description: "Conocimientos breves y datos interesantes.",
    keywords: "curiosidades datos interesantes curiosos",
    article: `
      <h4>Uso</h4>
      Las curiosidades pueden servir como punto de partida
      para investigar un tema.
      <h4>Verificación</h4>
      Un dato llamativo no es necesariamente verdadero.
      Debe comprobarse su fuente, contexto y precisión.
    `
  },
  {
    id: 90, group: "culture", name: "Acertijos y juegos mentales",
    description: "Retos de lógica y pensamiento lateral.",
    keywords: "acertijos enigmas juegos mentales logica",
    article: `
      <h4>Tipos</h4>
      Acertijos verbales, problemas lógicos, secuencias,
      paradojas y juegos matemáticos.
      <h4>Estrategias</h4>
      Reformular el problema, identificar supuestos,
      probar casos pequeños y buscar contraejemplos.
      <h4>Aprendizaje</h4>
      Lo importante no es solo la respuesta, sino justificar
      por qué funciona.
    `
  },

  {
    id: 91, group: "operations", name: "Estado del sistema",
    description: "Supervisión del estado operativo.",
    keywords: "estado sistema online offline operativo",
    article: `
      <h4>Estados</h4>
      ONLINE: sesión autenticada y activa.
      IDLE: sin interacción reciente.
      EXPIRED: sesión caducada.
      OFFLINE: sin conexión a servicios remotos.
      <h4>Supervisión</h4>
      Comprobar almacenamiento, módulos, sesión y registros.
    `
  },
  {
    id: 92, group: "operations", name: "Sesiones",
    description: "Gestión de sesiones de usuario.",
    keywords: "sesion login acceso cerrar sesion",
    article: `
      <h4>Sesión</h4>
      Periodo durante el cual una cuenta permanece autenticada.
      <h4>Política KANE</h4>
      La sesión expira después de 30 minutos de inactividad.
      <h4>Finalización</h4>
      Cerrar sesión elimina la autenticación local de la aplicación.
      No equivale a borrar todos los datos almacenados.
    `
  },
  {
    id: 93, group: "operations", name: "Preferencias",
    description: "Configuración individual del usuario.",
    keywords: "preferencias ajustes configuracion",
    article: `
      <h4>Preferencias disponibles</h4>
      Tono, profundidad de respuesta y ajustes de conversación.
      <h4>Persistencia</h4>
      Se almacenan localmente en el navegador.
      <h4>Alcance</h4>
      Las preferencias personales no deben modificar permisos
      administrativos.
    `
  },
  {
    id: 94, group: "operations", name: "Idioma",
    description: "Configuración y adaptación lingüística.",
    keywords: "idioma lenguaje español ingles",
    article: `
      <h4>Idioma principal</h4>
      Español.
      <h4>Adaptación</h4>
      El lenguaje puede ajustarse a la solicitud y al contexto.
      <h4>Precisión</h4>
      Cuando una traducción sea ambigua, conviene presentar
      las posibles interpretaciones.
    `
  },
  {
    id: 95, group: "operations", name: "Formalidad",
    description: "Control del registro de comunicación.",
    keywords: "formalidad profesional formal neutral",
    article: `
      <h4>Registros</h4>
      Formal, profesional, neutral e informal.
      <h4>Adaptación</h4>
      El registro debe adecuarse al destinatario y al propósito.
      <h4>Documentos</h4>
      Los informes administrativos requieren lenguaje claro,
      objetivo y consistente.
    `
  },
  {
    id: 96, group: "operations", name: "Historial",
    description: "Registro de operaciones y conversaciones.",
    keywords: "historial registro logs actividad",
    article: `
      <h4>Historial</h4>
      Registro cronológico de eventos.
      <h4>Contenido</h4>
      Fecha, usuario, tipo de evento y descripción.
      <h4>Limitación</h4>
      El historial del navegador puede borrarse o modificarse
      desde el dispositivo.
    `
  },
  {
    id: 97, group: "operations", name: "Memoria",
    description: "Almacenamiento local de información contextual.",
    keywords: "memoria guardar recordar datos",
    article: `
      <h4>Memoria a corto plazo</h4>
      Conserva el contexto de la conversación actual.
      <h4>Memoria a largo plazo</h4>
      Guarda elementos seleccionados para futuras sesiones.
      <h4>Política</h4>
      La aplicación requiere una acción de guardado para almacenar
      una memoria permanente.
      <h4>Privacidad</h4>
      Los datos se guardan en el almacenamiento local del navegador.
    `
  },
  {
    id: 98, group: "operations", name: "Errores",
    description: "Clasificación y gestión de errores del sistema.",
    keywords: "errores fallos problemas sistema",
    article: `
      <h4>Tipos</h4>
      Errores de interfaz, almacenamiento, ejecución,
      autenticación y lógica.
      <h4>Registro</h4>
      Registrar el mensaje, la hora y el módulo afectado.
      <h4>Corrección</h4>
      Reproducir, aislar, corregir y verificar.
    `
  },
  {
    id: 99, group: "operations", name: "Seguridad",
    description: "Protección y límites del sistema.",
    keywords: "seguridad permisos privacidad proteccion",
    article: `
      <h4>Permisos</h4>
      COS dispone de autoridad administrativa completa.
      CO dispone de funciones operativas limitadas.
      <h4>Riesgos</h4>
      Los datos locales pueden inspeccionarse o modificarse
      por quien tenga acceso al dispositivo.
      <h4>Buenas prácticas</h4>
      No almacenar secretos reales, proteger el dispositivo
      y mantener copias de seguridad.
    `
  },
  {
    id: 100, group: "operations", name: "Ayuda",
    description: "Asistencia sobre las funciones de KANE.",
    keywords: "ayuda comandos instrucciones como usar",
    article: `
      <h4>Funciones</h4>
      Utiliza el menú lateral para navegar entre módulos.
      El Assistant permite consultar la base de conocimientos.
      Report Center crea documentos.
      Memory gestiona información local.
      <h4>Consultas</h4>
      Puedes escribir «ayuda», «qué puedes hacer»,
      «calcular» o el nombre de una materia.
    `
  },

  {
    id: 101, group: "creator", name: "ANDRÉS / CREATOR PROFILE",
    description: "Perfil del creador y reconocimiento institucional.",
    keywords: "andres creator creador papi chulo cos",
    article: `
      <h4>CREATOR IDENTIFICATION</h4>
      Nombre: ANDRÉS.
      Cargo: COMANDANTE SENIOR.
      Clearance: CL-5.
      Organización: DIVI-64.
      <h4>Autoridad</h4>
      COS constituye la máxima autoridad administrativa de KANE.
      <h4>Creator Recognition</h4>
      El sistema incorpora referencias humorísticas al Papi Chulo Andrés
      como elemento de personalidad y reconocimiento interno.
      <h4>Integridad documental</h4>
      El reconocimiento del creador nunca debe modificar datos,
      estadísticas o conclusiones objetivas.
    `
  }
];

/* =========================================================
   05. DAILY CREATOR FACTS
   365 UNIQUE GENERATED FACTS
   ========================================================= */

const FACT_SUBJECTS = [
  "una tostadora",
  "un pingüino con credencial",
  "una impresora administrativa",
  "un comité de patos",
  "una calculadora",
  "un ascensor",
  "una silla de oficina",
  "un satélite",
  "una carpeta archivadora",
  "un semáforo",
  "un cactus",
  "un microondas",
  "un reloj de pared",
  "una grapadora",
  "un servidor informático",
  "una cafetera",
  "un mapa del mundo",
  "un teclado",
  "una papelera",
  "un dron de juguete",
  "una lámpara",
  "un archivador",
  "una nevera",
  "un bolígrafo",
  "un ventilador"
];

const FACT_ACTIONS = [
  "ha solicitado una reunión extraordinaria con",
  "ha reconocido oficialmente la autoridad de",
  "ha enviado un memorando dirigido a",
  "ha solicitado permiso para consultar a",
  "ha presentado una queja formal contra",
  "ha intentado negociar un tratado con",
  "ha propuesto crear un departamento dedicado a",
  "ha solicitado una auditoría sobre",
  "ha declarado una jornada de homenaje a",
  "ha exigido una explicación administrativa a",
  "ha solicitado una copia certificada de",
  "ha decidido nombrar representante honorífico a",
  "ha pedido autorización para felicitar a",
  "ha iniciado un expediente relacionado con",
  "ha recomendado incluir en el organigrama a"
];

const FACT_ENDINGS = [
  "La solicitud permanece pendiente de aprobación.",
  "KANE ha archivado el acontecimiento bajo la categoría de absurdo.",
  "El incidente no ha afectado al funcionamiento del sistema.",
  "La comisión todavía no ha encontrado una explicación razonable.",
  "Se recomienda no convertir el asunto en una prioridad operativa.",
  "El departamento correspondiente ha solicitado más café.",
  "La investigación continuará cuando alguien encuentre el formulario.",
  "El expediente ha sido remitido a una mesa que no existe.",
  "La situación se considera administrativamente extraordinaria.",
  "El sistema ha registrado el evento sin mostrar sorpresa."
];

function generateCreatorFacts() {
  const facts = [];
  const seen = new Set();

  for (let i = 0; i < 365; i++) {
    const a = FACT_SUBJECTS[i % FACT_SUBJECTS.length];
    const b = FACT_ACTIONS[(i * 7 + Math.floor(i / 3)) % FACT_ACTIONS.length];
    const c = FACT_SUBJECTS[(i * 11 + 5) % FACT_SUBJECTS.length];
    const d = FACT_ENDINGS[(i * 3 + Math.floor(i / 7)) % FACT_ENDINGS.length];

    const variants = [
      `El Papi Chulo Andrés ha descubierto que ${a} ${b} ${c}. ${d}`,
      `Según el registro oficial de KANE, ${a} ${b} el Papi Chulo Andrés. ${d}`,
      `Se informa de que el Papi Chulo Andrés ha recibido una notificación de ${a}: ${b} ${c}. ${d}`,
      `El Papi Chulo Andrés ha sido mencionado en un informe después de que ${a} ${b} ${c}. ${d}`
    ];

    let candidate = variants[i % variants.length];

    if (seen.has(candidate)) {
      candidate += ` Referencia administrativa ${i + 1}.`;
    }

    seen.add(candidate);
    facts.push(candidate);
  }

  return facts;
}

const CREATOR_FACTS = generateCreatorFacts();

function getDailyFactIndex(date = new Date()) {
  const start = new Date(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: KANE.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(date) + "T00:00:00"
  );

  const yearStart = new Date(start.getFullYear(), 0, 1);
  const day = Math.floor((start - yearStart) / 86400000);

  return ((day % 365) + 365) % 365;
}

function getDailyFact(date = new Date()) {
  return CREATOR_FACTS[getDailyFactIndex(date)];
}

/* =========================================================
   06. AUTHENTICATION
   ========================================================= */

function authenticate(username, code) {
  const account = String(username || "").trim().toUpperCase();
  const supplied = String(code || "").trim();

  if (!KANE.accounts[account]) {
    return {
      success: false,
      message: "ACCOUNT NOT RECOGNIZED."
    };
  }

  const expected = getKaneCurrentAccessCode();

  if (!expected || supplied !== expected) {
    return {
      success: false,
      message: "INVALID OR EXPIRED HOURLY CODE."
    };
  }

  currentUser = account;
  lastActivity = Date.now();

  const personnel = getPersonnelData();

  personnel[account].sessions++;
  personnel[account].lastAccess = nowISO();

  saveJSON(STORAGE.personnel, personnel);

  saveJSON(STORAGE.session, {
    user: account,
    authenticatedAt: nowISO(),
    lastActivity,
    status: "ONLINE"
  });

  addLog("AUTH", `${account} authenticated successfully.`, account);

  return {
    success: true,
    account
  };
}

function restoreSession() {
  const session = safeJSON(STORAGE.session, null);

  if (!session || !session.user || !KANE.accounts[session.user]) {
    return false;
  }

  const last = Number(session.lastActivity || 0);

  if (!last || Date.now() - last >= KANE.sessionTimeout) {
    localStorage.removeItem(STORAGE.session);
    return false;
  }

  currentUser = session.user;
  lastActivity = last;

  return true;
}

function updateActivity() {
  if (!currentUser) return;

  lastActivity = Date.now();

  saveJSON(STORAGE.session, {
    user: currentUser,
    authenticatedAt: safeJSON(STORAGE.session, {}).authenticatedAt || nowISO(),
    lastActivity,
    status: "ONLINE"
  });
}

function checkSession() {
  if (!currentUser) return;

  if (Date.now() - lastActivity >= KANE.sessionTimeout) {
    addLog("AUTH", "Session expired due to inactivity.");
    logout(true);
    notify("SESSION EXPIRED.");
  }
}

function logout(expired = false) {
  if (currentUser) {
    addLog("AUTH", expired ? "Session expired." : "User logged out.");
  }

  currentUser = null;
  localStorage.removeItem(STORAGE.session);

  $("app")?.classList.add("hidden");
  $("login-screen")?.classList.remove("hidden");

  $("login-code").value = "";
  $("login-user").value = "";
}

function applyPermissions() {
  document.querySelectorAll(".nav").forEach(button => {
    const view = button.dataset.view;

    const restricted = [
      "personnel",
      "security",
      "settings"
    ];

    if (!isCOS() && restricted.includes(view)) {
      button.classList.add("hidden");
    } else {
      button.classList.remove("hidden");
    }
  });

  if (!isCOS()) {
    $("report-category").disabled = false;
  }
}

/* =========================================================
   07. NAVIGATION
   ========================================================= */

const VIEW_TITLES = {
  dashboard: ["SYSTEM DASHBOARD", "Mainframe operational overview."],
  assistant: ["KANE ASSISTANT", "Local conversation and knowledge engine."],
  knowledge: ["KNOWLEDGE BASE", "Integrated offline reference repository."],
  reasoning: ["REASONING ENGINE", "Mathematical and analytical tools."],
  personnel: ["PERSONNEL MANAGEMENT", "Authorized personnel records."],
  reports: ["REPORT CENTER", "Administrative document management."],
  statistics: ["SYSTEM STATISTICS", "Operational data and activity."],
  templates: ["DOCUMENT TEMPLATES", "Standard report structures."],
  memory: ["MEMORY & CONTEXT", "Local contextual storage."],
  conversation: ["CONVERSATION ENGINE", "Communication settings."],
  security: ["SECURITY CONTROL", "Permissions and session information."],
  activity: ["ACTIVITY LOGS", "Chronological event register."],
  settings: ["SYSTEM CONFIGURATION", "Mainframe preferences."],
  creator: ["CREATOR PROFILE", "Category 101 — Creator Recognition."]
};

function navigate(view) {
  if (!VIEW_TITLES[view]) return;

  if (!isCOS() && ["personnel", "security", "settings"].includes(view)) {
    notify("ACCESS DENIED.");
    return;
  }

  activeView = view;

  document.querySelectorAll(".view").forEach(section => {
    section.classList.remove("active");
  });

  $("view-" + view)?.classList.add("active");

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  $("page-title").textContent = VIEW_TITLES[view][0];
  $("page-desc").textContent = VIEW_TITLES[view][1];

  renderView(view);
}

/* =========================================================
   08. DASHBOARD
   ========================================================= */

function renderDashboard() {
  const account = getCurrentAccount();
  if (!account) return;

  $("user-name").textContent = account.name;
  $("user-rank").textContent = account.rank;
  $("user-cl").textContent = account.clearance;

  $("greeting").textContent =
    `WELCOME, ${account.name}`;

  $("welcome").textContent = isCOS()
    ? "Papi Chulo Andrés has been recognized. Mainframe authority confirmed."
    : "Executive operational access confirmed.";

  $("dash-session").textContent = "ONLINE";
  $("dash-reports").textContent = getReports().length;

  $("system-info").innerHTML = `
    <p><b>System:</b> ${KANE.name}</p>
    <p><b>Organization:</b> ${KANE.organization}</p>
    <p><b>Version:</b> ${KANE.version}</p>
    <p><b>Mode:</b> LOCAL / OFFLINE</p>
    <p><b>Timezone:</b> ${KANE.timezone}</p>
    <p><b>Knowledge categories:</b> ${KNOWLEDGE.length}</p>
    <p><b>Creator facts:</b> ${CREATOR_FACTS.length}</p>
  `;

  $("dashboard-engines").innerHTML = [
    "Knowledge Base",
    "Conversation Engine",
    "Reasoning Engine",
    "Report Center",
    "Memory & Context",
    "Personnel Management"
  ].map(name => `
    <div class="module">
      <b>${escapeHTML(name)}</b>
      <span class="status">● INITIALIZED</span>
    </div>
  `).join("");

  renderRecentActivity();
  renderDailyReportStatus();
}

function renderRecentActivity() {
  const logs = getLogs().slice(0, 7);

  $("recent-activity").innerHTML = logs.length
    ? logs.map(log => `
      <div class="activity-entry">
       <div>
        <b>${escapeHTML(log.description)}</b>
        <small>${escapeHTML(log.actor)} · ${formatDate(log.timestamp)}</small>
       </div>
       <span class="event-type">${escapeHTML(log.type)}</span>
      </div>
    `).join("")
    : "<p>No activity recorded.</p>";
}

function renderDailyReportStatus() {
  const daily = safeJSON(STORAGE.daily, []);
  const today = getMadridDateKey();

  const exists = daily.some(report => report.date === today);

  $("daily-report-status").innerHTML = `
    <p><b>Schedule:</b> 00:00 Europe/Madrid</p>
    <p><b>Today's report:</b> ${exists ? "GENERATED" : "PENDING"}</p>
    <p><b>Archive:</b> Report Archive only</p>
    <p><b>Execution:</b> On application startup or while the application is open.</p>
  `;
}

/* =========================================================
   09. KNOWLEDGE SEARCH
   ========================================================= */

function renderKnowledge() {
  const search = normalize($("knowledge-search").value);
  const filter = $("knowledge-filter").value;

  const results = KNOWLEDGE.filter(item => {
    const matchesGroup = filter === "all" || item.group === filter;

    const text = normalize(
      `${item.name} ${item.description} ${item.keywords} ${item.article}`
    );

    return matchesGroup && (!search || text.includes(search));
  });

  $("knowledge-list").innerHTML = results.length
    ? results.map(item => `
      <div class="knowledge-item" data-id="${item.id}" tabindex="0">
       <b>${String(item.id).padStart(3, "0")} · ${escapeHTML(item.name)}</b>
       <small>${escapeHTML(item.description)}</small>
      </div>
    `).join("")
    : "<p>No matching knowledge entries.</p>";

  $("knowledge-article").classList.add("hidden");
  $("knowledge-list").classList.remove("hidden");
}

function openKnowledge(id) {
  const item = KNOWLEDGE.find(entry => entry.id === Number(id));
  if (!item) return;

  currentKnowledge = item;

  $("knowledge-list").classList.add("hidden");
  $("knowledge-article").classList.remove("hidden");

  $("article-title").textContent =
    `${String(item.id).padStart(3, "0")} · ${item.name}`;

  $("article-body").innerHTML = `
    <p>${escapeHTML(item.description)}</p>
    ${item.article}
    <hr>
    <small>DIVI-64 KNOWLEDGE REPOSITORY · CATEGORY ${item.id}</small>
  `;
}

function searchKnowledge(query) {
  const q = normalize(query);
  if (!q) return [];

  const words = q.split(" ").filter(word => word.length > 2);

  return KNOWLEDGE.map(item => {
    const name = normalize(item.name);
    const description = normalize(item.description);
    const keywords = normalize(item.keywords);
    const article = normalize(item.article.replace(/<[^>]+>/g, " "));

    let score = 0;

    if (name.includes(q)) score += 12;
    if (keywords.includes(q)) score += 10;
    if (description.includes(q)) score += 6;
    if (article.includes(q)) score += 5;

    words.forEach(word => {
      if (name.includes(word)) score += 5;
      if (keywords.includes(word)) score += 4;
      if (description.includes(word)) score += 2;
      if (article.includes(word)) score += 1;
    });

    return { item, score };
  })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(result => result.item);
}

/* =========================================================
   10. REASONING ENGINE
   ========================================================= */

const REASONING_MODULES = [
  ["Logical Reasoning", "Logical consistency and argument evaluation."],
  ["Mathematical Engine", "Numerical operations and mathematical expressions."],
  ["Analytical Engine", "Structured analysis of available information."],
  ["Pattern Recognition", "Identification of simple sequences and patterns."],
  ["Contradiction Detector", "Identification of conflicting statements."],
  ["Hypothetical Reasoning", "Evaluation of conditional scenarios."],
  ["Problem Solver", "Structured decomposition of problems."],
  ["Cross-Knowledge Reasoning", "Connections between knowledge categories."]
];

function renderReasoning() {
  $("reasoning-modules").innerHTML = REASONING_MODULES.map(([name, description]) => `
    <div class="module">
     <b>${escapeHTML(name)}</b>
     <small>${escapeHTML(description)}</small>
     <span class="status">● AVAILABLE</span>
    </div>
  `).join("");
}

function calculateExpression(expression) {
  const input = String(expression || "").trim();

  if (!input || input.length > 150) {
    throw new Error("Expression is empty or too long.");
  }

  if (!/^[0-9+\-*/().,%\s^]+$/.test(input)) {
    throw new Error("Only numerical operators are supported.");
  }

  const tokens = input.match(
    /\d+(?:\.\d+)?|[()+\-*/^%]/g
  );

  if (!tokens || tokens.join("") !== input.replace(/\s/g, "")) {
    throw new Error("Invalid expression.");
  }

  let index = 0;

  function parseExpression() {
    let value = parseTerm();

    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index++];
      const right = parseTerm();

      value = operator === "+"
        ? value + right
        : value - right;
    }

    return value;
  }

  function parseTerm() {
    let value = parsePower();

    while (["*", "/", "%"].includes(tokens[index])) {
      const operator = tokens[index++];
      const right = parsePower();

      if ((operator === "/" || operator === "%") && right === 0) {
        throw new Error("Division by zero.");
      }

      if (operator === "*") value *= right;
      if (operator === "/") value /= right;
      if (operator === "%") value %= right;
    }

    return value;
  }

  function parsePower() {
    let value = parseUnary();

    if (tokens[index] === "^") {
      index++;
      value = Math.pow(value, parsePower());
    }

    return value;
  }

  function parseUnary() {
    if (tokens[index] === "+") {
      index++;
      return parseUnary();
    }

    if (tokens[index] === "-") {
      index++;
      return -parseUnary();
    }

    return parsePrimary();
  }

  function parsePrimary() {
    const token = tokens[index++];

    if (token === "(") {
      const value = parseExpression();

      if (tokens[index] !== ")") {
        throw new Error("Missing closing parenthesis.");
      }

      index++;
      return value;
    }

    const number = Number(token);

    if (!Number.isFinite(number)) {
      throw new Error("Invalid number.");
    }

    return number;
  }

  const result = parseExpression();

  if (index !== tokens.length) {
    throw new Error("Unexpected operator or token.");
  }

  if (!Number.isFinite(result)) {
    throw new Error("Result is outside the supported range.");
  }

  return result;
}

function renderReasoningResult(expression, result) {
  $("calc-output").textContent =
    `${expression}\n\nRESULT: ${result}`;
}

/* =========================================================
   11. CONVERSATION ENGINE
   ========================================================= */

function getConversationSettings() {
  return getSettings();
}

function saveConversationSettings() {
  const settings = getSettings();

  settings.tone = $("global-tone").value;
  settings.humor = $("humor-level").value;
  settings.initiative = $("initiative-level").value;

  saveJSON(STORAGE.settings, settings);
  notify("CONVERSATION SETTINGS SAVED.");
}

function renderConversation() {
  const settings = getSettings();

  $("global-tone").value = settings.tone || "Professional";
  $("humor-level").value = settings.humor || "HIGH";
  $("initiative-level").value = settings.initiative || "MODERATE";

  $("conversation-modules").innerHTML = [
    "Intent Detection",
    "Synonym Engine",
    "Response Variations",
    "Context Awareness",
    "Tone Adaptation",
    "Follow-up Engine",
    "Fallback Engine",
    "Conversation History"
  ].map(name => `
    <div class="module">
     <b>${escapeHTML(name)}</b>
     <span class="status">● ENABLED</span>
    </div>
  `).join("");
}

function appendMessage(sender, text, isUser = false) {
  const box = $("messages");
  if (!box) return;

  const message = document.createElement("div");
  message.className = "message" + (isUser ? " user-message" : "");

  const senderEl = document.createElement("span");
  senderEl.className = "sender";
  senderEl.textContent = sender;

  const content = document.createElement("div");
  content.className = "content";
  content.textContent = text;

  const time = document.createElement("time");
  time.textContent = getMadridTime();

  message.append(senderEl, content, time);
  box.appendChild(message);
  box.scrollTop = box.scrollHeight;

  chatHistory.push({
    sender,
    text,
    timestamp: nowISO()
  });

  if (chatHistory.length > 100) chatHistory.shift();

  saveJSON(STORAGE.conversation, chatHistory);
}

function restoreChat() {
  chatHistory = safeJSON(STORAGE.conversation, []);

  $("messages").innerHTML = "";

  chatHistory.slice(-40).forEach(message => {
    appendMessage(
      message.sender,
      message.text,
      message.sender === "USER"
    );
  });

  chatHistory = safeJSON(STORAGE.conversation, []);
}

function respondToUser(input) {
  const original = String(input || "").trim();
  const q = normalize(original);
  const account = getCurrentAccount();

  if (!q) return "Please enter a message.";

  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches)$/.test(q)) {
    return `Buenas, ${account.name}. KANE MAINFRAME está operativo. ¿Qué necesitas?`;
  }

  if (q.includes("quien eres") || q.includes("que eres")) {
    return "Soy KANE MAINFRAME, un sistema local de asistencia y gestión administrativa de DIVI-64. Trabajo con una base de conocimientos incorporada y herramientas locales.";
  }

  if (q.includes("que puedes hacer") || q.includes("ayuda")) {
    return "Puedo consultar la base de conocimientos, explicar conceptos incluidos, realizar cálculos compatibles, ayudarte con informes, revisar categorías administrativas y gestionar memoria local. No tengo acceso automático a Internet ni conocimiento ilimitado.";
  }

  if (q.includes("quien es el cos") || q.includes("quien manda")) {
    return "El COS es Andrés, Comandante Senior, CL-5 y máxima autoridad administrativa de KANE.";
  }

  if (q.includes("quien es el co")) {
    return "El CO es Hugo, Comandante, CL-4. Dispone de funciones operativas limitadas y está subordinado al COS.";
  }

  if (q.includes("papi chulo")) {
    return "El Papi Chulo Andrés ha sido reconocido como patrimonio administrativo de valor incalculable. KANE considera que el asunto requiere, como mínimo, tres sellos oficiales y una tostadora de testigo.";
  }

  if (q.startsWith("calcula ") || q.startsWith("calcular ")) {
    const expression = original.replace(/^calcula(?:r)?\s+/i, "");

    try {
      return `Resultado: ${calculateExpression(expression)}`;
    } catch (error) {
      return `No se pudo calcular: ${error.message}`;
    }
  }

  const knowledge = searchKnowledge(original);

  if (knowledge.length) {
    const best = knowledge[0];

    const articleText = best.article
      .replace(/<h4>/g, "\n\n")
      .replace(/<\/h4>/g, "\n")
      .replace(/<li>/g, "\n- ")
      .replace(/<\/li>/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const response =
      `${best.name}\n\n${best.description}\n\n${articleText}`;

    if (knowledge.length > 1) {
      return response +
        `\n\nRelated categories: ${knowledge.slice(1).map(k => k.name).join(", ")}.`;
    }

    return response;
  }

  if (q.includes("gracias")) {
    return "Agradecimiento recibido. KANE permanece disponible para futuras consultas.";
  }

  if (q.includes("hora")) {
    return `La hora actual del sistema, en Europe/Madrid, es ${getMadridTime()}.`;
  }

  if (q.includes("fecha")) {
    return `La fecha actual del sistema es ${getMadridDate()}.`;
  }

  if (q.includes("informe")) {
    return "Puedes crear informes desde Report Center. Allí encontrarás las categorías RPT-001 a RPT-008, el archivo y las plantillas.";
  }

  if (q.includes("memoria") || q.includes("recordar")) {
    return "El módulo Memory & Context permite guardar información localmente. El almacenamiento permanente requiere una acción de guardado.";
  }

  return "No he encontrado información suficiente en mi base local para responder con precisión. Prueba a reformular la pregunta o busca el tema en Knowledge Base. No voy a inventar una respuesta y presentarla como un hecho.";
}

function sendChatMessage(text) {
  const input = String(text || "").trim();
  if (!input) return;

  appendMessage("USER", input, true);

  const answer = respondToUser(input);

  setTimeout(() => {
    appendMessage("KANE", answer, false);
  }, 120);

  addLog("SYSTEM", "Conversation interaction recorded.");
}

/* =========================================================
   12. PERSONNEL MANAGEMENT
   ========================================================= */

function renderPersonnel() {
  const data = getPersonnelData();
  const session = safeJSON(STORAGE.session, {});

  $("cos-state").textContent =
    session.user === "COS" ? "ONLINE" : "OFFLINE";

  $("co-state").textContent =
    session.user === "CO" ? "ONLINE" : "OFFLINE";

  $("personnel-record").innerHTML = Object.entries(KANE.accounts)
    .map(([id, account]) => {
      const record = data[id] || {};

      return `
        <div class="report-entry">
         <h4>${escapeHTML(account.name)} · ${id}</h4>
         <p><b>Rank:</b> ${escapeHTML(account.rank)}</p>
         <p><b>Clearance:</b> ${escapeHTML(account.clearance)}</p>
         <p><b>Sessions:</b> ${record.sessions || 0}</p>
         <p><b>Reports created:</b> ${record.reports || 0}</p>
         <p><b>Last access:</b> ${record.lastAccess ? formatDate(record.lastAccess) : "Never"}</p>
        </div>
      `;
    }).join("");
}

/* =========================================================
   13. REPORT CENTER
   ========================================================= */

const REPORT_TEMPLATES = {
  STANDARD: [
    "EXECUTIVE SUMMARY",
    "MAIN CONTENT",
    "FINDINGS",
    "CONCLUSIONS",
    "RECOMMENDATIONS"
  ],
  EXECUTIVE: [
    "EXECUTIVE SUMMARY",
    "KEY FINDINGS",
    "ASSESSMENT",
    "DECISION / RECOMMENDATION"
  ],
  TECHNICAL: [
    "TECHNICAL SUMMARY",
    "SYSTEM / COMPONENT",
    "OBSERVATIONS",
    "DIAGNOSIS",
    "CORRECTIVE ACTIONS"
  ],
  OPERATIONAL: [
    "OPERATIONAL SUMMARY",
    "BACKGROUND",
    "ACTIVITY",
    "RESULTS",
    "FOLLOW-UP"
  ],
  CUSTOM: [
    "SUMMARY",
    "CONTENT",
    "CONCLUSIONS"
  ]
};

function nextReportId() {
  const reports = getReports();
  const number = reports.length + 1;
  return `D64-RPT-${String(number).padStart(5, "0")}`;
}

function createReport(data) {
  const account = getCurrentAccount();
  if (!account) return null;

  const report = {
    id: nextReportId(),
    timestamp: nowISO(),
    author: currentUser,
    authorName: account.name,
    category: data.category,
    title: data.title,
    description: data.description,
    source: data.source,
    template: data.template,
    status: "ARCHIVED",
    modifications: [],
    creatorRecognition:
      "The Papi Chulo Andrés has been recognized by the KANE Creator Recognition Program."
  };

  const reports = getReports();
  reports.unshift(report);
  setReports(reports);

  const personnel = getPersonnelData();
  personnel[currentUser].reports++;
  saveJSON(STORAGE.personnel, personnel);

  addLog("REPORT", `Created report ${report.id}: ${report.title}`);

  return report;
}

function renderArchive() {
  const query = normalize($("report-search").value);
  let reports = getReports();

  if (!isCOS()) {
    reports = reports.filter(report => report.author === currentUser);
  }

  reports = reports.filter(report => {
    return !query ||
      normalize(`${report.id} ${report.title} ${report.category}`).includes(query);
  });

  $("report-archive").innerHTML = reports.length
    ? reports.map(report => `
      <div class="report-entry">
       <h4>${escapeHTML(report.id)} · ${escapeHTML(report.title)}</h4>
       <small>
        ${escapeHTML(report.category)} ·
        ${escapeHTML(report.author)} ·
        ${formatDate(report.timestamp)}
       </small>
       <p>${escapeHTML(report.description || "No description provided.")}</p>
       <button type="button" data-report-open="${escapeHTML(report.id)}">OPEN</button>
       ${isCOS() || report.author === currentUser
          ? `<button type="button" class="secondary" data-report-delete="${escapeHTML(report.id)}">DELETE</button>`
          : ""}
      </div>
    `).join("")
    : "<p>No reports found.</p>";
}

function openReport(id) {
  const report = getReports().find(item => item.id === id);
  if (!report) return;

  if (!isCOS() && report.author !== currentUser) {
    notify("ACCESS DENIED.");
    return;
  }

  currentReport = report;

  $("report-preview").classList.remove("hidden");

  $("preview-content").innerHTML = `
    <div class="report-document">
      <p class="report-meta">DIVI-64 · INTERNAL DOCUMENT</p>
      <h2>${escapeHTML(report.title)}</h2>
      <p class="report-meta">
       ID: ${escapeHTML(report.id)}<br>
       DATE: ${formatDate(report.timestamp)}<br>
       AUTHOR: ${escapeHTML(report.authorName)}<br>
       CATEGORY: ${escapeHTML(report.category)}
      </p>

      <h3>EXECUTIVE SUMMARY</h3>
      <p>${escapeHTML(report.description || "No summary provided.")}</p>

      <h3>MAIN CONTENT</h3>
      <p>${escapeHTML(report.source)}</p>

      <h3>FINDINGS</h3>
      <p>Findings must be derived from the information recorded above.</p>

      <h3>CONCLUSIONS</h3>
      <p>No independent conclusion has been added.</p>

      <h3>RECOMMENDATIONS</h3>
      <p>Recommendations are subject to review by the responsible authority.</p>

      <h3>CREATOR RECOGNITION</h3>
      <p>${escapeHTML(report.creatorRecognition)}</p>

      <hr>
      <small>END OF REPORT · ${escapeHTML(report.id)}</small>
    </div>
  `;

  $("report-preview").scrollIntoView({ behavior: "smooth" });
}

function deleteReport(id) {
  const reports = getReports();
  const report = reports.find(item => item.id === id);

  if (!report) return;

  if (!isCOS() && report.author !== currentUser) {
    notify("YOU MAY ONLY DELETE YOUR OWN REPORTS.");
    return;
  }

  if (!confirm(`Delete report ${id}? This cannot be undone.`)) return;

  setReports(reports.filter(item => item.id !== id));

  addLog("REPORT", `Deleted report ${id}.`);
  renderArchive();
  renderStatistics();

  notify("REPORT DELETED.");
}

function renderTemplates() {
  $("template-list").innerHTML = Object.entries(REPORT_TEMPLATES)
    .map(([name, sections]) => `
      <div class="report-entry">
       <h4>${escapeHTML(name)}</h4>
       <p>${sections.map(escapeHTML).join(" · ")}</p>
      </div>
    `).join("");

  $("all-templates").innerHTML = $("template-list").innerHTML;
}

function renderReportStats() {
  const reports = getReports();
  const own = reports.filter(report => report.author === currentUser);

  $("report-stats").innerHTML = `
    <p>Total reports visible: <b>${isCOS() ? reports.length : own.length}</b></p>
    <p>Reports created by current account: <b>${own.length}</b></p>
  `;
}

/* =========================================================
   14. AUTOMATIC DAILY REPORTS
   ========================================================= */

function generateDailyReport(dateKey = getMadridDateKey()) {
  const daily = safeJSON(STORAGE.daily, []);

  if (daily.some(report => report.date === dateKey)) {
    return false;
  }

  const logs = getLogs().filter(log => {
    return getMadridDateKey(new Date(log.timestamp)) === dateKey;
  });

  const reports = getReports().filter(report => {
    return getMadridDateKey(new Date(report.timestamp)) === dateKey;
  });

  const personnel = getPersonnelData();

  const authLogs = logs.filter(log => log.type === "AUTH");
  const adminLogs = logs.filter(log => log.type === "ADMIN");
  const reportLogs = logs.filter(log => log.type === "REPORT");

  const fact = getDailyFact(new Date(dateKey + "T12:00:00"));

  const dailyReport = {
    id: `D64-DAILY-${dateKey}`,
    date: dateKey,
    timestamp: nowISO(),
    title: `DAILY SYSTEM REPORT — ${dateKey}`,
    sections: {
      executiveSummary:
        `Daily operational summary for ${dateKey}. Recorded activity: ${logs.length} events.`,
      personnelActivity:
        `Authentication events recorded: ${authLogs.length}. COS sessions: ${personnel.COS.sessions}. CO sessions: ${personnel.CO.sessions}.`,
      administrativeActivity:
        `Administrative events recorded: ${adminLogs.length}.`,
      reportActivity:
        `Reports created during the reporting date: ${reports.length}. Report events: ${reportLogs.length}.`,
      systemStatus:
        "KANE MAINFRAME operates as a browser-based local application. This report is generated when the application is running or next opened.",
      dailyStatistics:
        `Total logs: ${logs.length}. Reports: ${reports.length}. Knowledge categories: ${KNOWLEDGE.length}.`,
      creatorRecognition:
        "The Papi Chulo Andrés is recognized by the DIVI-64 Creator Recognition Program. This recognition does not modify operational data.",
      dailyCreatorFact: fact
    }
  };

  daily.unshift(dailyReport);
  saveJSON(STORAGE.daily, daily);

  const allReports = getReports();

  allReports.unshift({
    id: dailyReport.id,
    timestamp: dailyReport.timestamp,
    author: "SYSTEM",
    authorName: "KANE MAINFRAME",
    category: "AUTOMATIC DAILY REPORT",
    title: dailyReport.title,
    description: dailyReport.sections.executiveSummary,
    source: Object.entries(dailyReport.sections)
      .map(([key, value]) => `${key.toUpperCase()}\n${value}`)
      .join("\n\n"),
    template: "EXECUTIVE",
    status: "AUTOMATIC",
    modifications: [],
    creatorRecognition: dailyReport.sections.creatorRecognition
  });

  saveJSON(STORAGE.reports, allReports);

  return true;
}

function runDailyReportCheck() {
  const today = getMadridDateKey();

  const daily = safeJSON(STORAGE.daily, []);
  const exists = daily.some(report => report.date === today);

  if (!exists) {
    const generated = generateDailyReport(today);

    if (generated) {
      addLog("SYSTEM", `Automatic daily report generated for ${today}.`);
    }
  }

  renderDailyReportStatus();
}

/* =========================================================
   15. MEMORY ENGINE
   ========================================================= */

function renderMemory() {
  const memory = getMemory();
  const own = memory[currentUser] || [];

  $("short-memory").textContent =
    `Current conversation entries: ${chatHistory.length}`;

  $("long-memory").textContent =
    `Saved memories: ${own.length}`;

  $("person-memory").textContent =
    `Current personnel profile: ${currentUser}`;

  $("context-memory").textContent =
    `Contextual knowledge categories: ${KNOWLEDGE.length}`;

  $("memory-list").innerHTML = own.length
    ? own.map(item => `
      <div class="memory-entry">
       <b>${escapeHTML(item.text)}</b>
       <small>${formatDate(item.timestamp)}</small>
       <button type="button" class="secondary" data-memory-delete="${escapeHTML(item.id)}">DELETE</button>
      </div>
    `).join("")
    : "<p>No saved memories.</p>";
}

function saveMemory(text) {
  const value = String(text || "").trim();
  if (!value) return false;

  const memory = getMemory();

  memory[currentUser] ||= [];

  memory[currentUser].unshift({
    id: randomId("MEM"),
    text: value,
    timestamp: nowISO()
  });

  saveJSON(STORAGE.memory, memory);
  addLog("ADMIN", "A memory entry was saved.");

  return true;
}

function deleteMemory(id) {
  const memory = getMemory();
  memory[currentUser] ||= [];

  memory[currentUser] = memory[currentUser].filter(item => item.id !== id);

  saveJSON(STORAGE.memory, memory);
  renderMemory();
  addLog("ADMIN", "A memory entry was deleted.");
}

/* =========================================================
   16. SECURITY AND PERMISSIONS
   ========================================================= */

function renderSecurity() {
  const rows = [
    ["Full system configuration", "COS", "NO"],
    ["View all reports", "COS", "OWN / AUTHORIZED"],
    ["Create reports", "COS / CO", "COS / CO"],
    ["Delete own reports", "COS / CO", "COS / CO"],
    ["Delete other reports", "COS", "NO"],
    ["Personnel administration", "COS", "NO"],
    ["Global conversation settings", "COS", "NO"],
    ["Own preferences", "COS / CO", "COS / CO"],
    ["Security configuration", "COS", "NO"],
    ["View complete activity logs", "COS", "LIMITED"]
  ];

  $("permission-matrix").innerHTML = `
    <h4>PERMISSION MATRIX</h4>
    ${rows.map(row => `
      <div class="report-entry">
       <b>${escapeHTML(row[0])}</b>
       <p>COS: ${escapeHTML(row[1])} · CO: ${escapeHTML(row[2])}</p>
      </div>
    `).join("")}
  `;

  $("session-details").innerHTML = `
    <h4>SESSION DETAILS</h4>
    <p>Account: ${escapeHTML(currentUser)}</p>
    <p>Clearance: ${escapeHTML(getCurrentAccount().clearance)}</p>
    <p>Timeout: 30 minutes of inactivity.</p>
    <p>Timezone: Europe/Madrid.</p>
    <p>Authentication: hourly rotating code.</p>
  `;
}

/* =========================================================
   17. ACTIVITY LOGS
   ========================================================= */

function renderActivity() {
  const search = normalize($("activity-search")?.value || "");
  const filter = $("activity-filter")?.value || "all";

  let logs = getLogs();

  if (!isCOS()) {
    logs = logs.filter(log =>
      log.actor === currentUser ||
      log.type === "SYSTEM"
    );
  }

  logs = logs.filter(log => {
    const matchesType = filter === "all" || log.type === filter;
    const matchesText = !search ||
      normalize(`${log.actor} ${log.description} ${log.type}`).includes(search);

    return matchesType && matchesText;
  });

  $("activity-list").innerHTML = logs.length
    ? logs.slice(0, 250).map(log => `
      <div class="activity-entry">
       <div>
        <b>${escapeHTML(log.description)}</b>
        <small>${escapeHTML(log.actor)} · ${formatDate(log.timestamp)}</small>
       </div>
       <span class="event-type">${escapeHTML(log.type)}</span>
      </div>
    `).join("")
    : "<p>No activity found.</p>";
}

/* =========================================================
   18. STATISTICS
   ========================================================= */

function renderStatistics() {
  const reports = getReports();
  const logs = getLogs();
  const personnel = getPersonnelData();

  const visibleReports = isCOS()
    ? reports
    : reports.filter(report => report.author === currentUser);

  $("stats-system").innerHTML = `
    <p>Knowledge categories: <b>${KNOWLEDGE.length}</b></p>
    <p>Creator facts: <b>${CREATOR_FACTS.length}</b></p>
    <p>Recorded activity events: <b>${logs.length}</b></p>
    <p>Local mode: <b>ACTIVE</b></p>
  `;

  $("stats-personnel").innerHTML = `
    <p>COS sessions: <b>${personnel.COS.sessions}</b></p>
    <p>CO sessions: <b>${personnel.CO.sessions}</b></p>
    <p>COS reports: <b>${personnel.COS.reports}</b></p>
    <p>CO reports: <b>${personnel.CO.reports}</b></p>
  `;

  $("stats-reports").innerHTML = `
    <p>Visible reports: <b>${visibleReports.length}</b></p>
    <p>Manual reports: <b>${visibleReports.filter(r => !r.id.startsWith("D64-DAILY-")).length}</b></p>
    <p>Automatic daily reports: <b>${visibleReports.filter(r => r.id.startsWith("D64-DAILY-")).length}</b></p>
  `;

  $("dash-reports").textContent = reports.length;
}

/* =========================================================
   19. CREATOR PROFILE
   ========================================================= */

function renderCreator() {
  const index = getDailyFactIndex();
  const fact = CREATOR_FACTS[index];

  $("creator-recognition").innerHTML = `
    <div class="report-entry">
      <h4>CREATOR STATUS</h4>
      <p>ANDRÉS · COS · CL-5</p>
      <p>Creator recognition program: ACTIVE</p>
      <p>Category: 101</p>
    </div>
  `;

  $("daily-fact").textContent = fact;

  $("fact-archive").innerHTML = CREATOR_FACTS
    .slice(0, 365)
    .map((item, i) => `
      <div class="memory-entry">
       <b>FACT ${String(i + 1).padStart(3, "0")}</b>
       <p>${escapeHTML(item)}</p>
      </div>
    `).join("");
}

/* =========================================================
   20. VIEW RENDERING
   ========================================================= */

function renderView(view) {
  switch (view) {
    case "dashboard":
      renderDashboard();
      break;

    case "assistant":
      $("chat-engine-status").innerHTML =
        "<p>Conversation engine: READY</p><p>Knowledge retrieval: READY</p>";
      break;

    case "knowledge":
      renderKnowledge();
      break;

    case "reasoning":
      renderReasoning();
      break;

    case "personnel":
      renderPersonnel();
      break;

    case "reports":
      renderArchive();
      renderTemplates();
      renderReportStats();
      break;

    case "statistics":
      renderStatistics();
      break;

    case "templates":
      renderTemplates();
      break;

    case "memory":
      renderMemory();
      break;

    case "conversation":
      renderConversation();
      break;

    case "security":
      renderSecurity();
      break;

    case "activity":
      renderActivity();
      break;

    case "creator":
      renderCreator();
      break;
  }
}

/* =========================================================
   21. CLOCK
   ========================================================= */

function updateClock() {
  const time = getMadridTime();
  const date = getMadridDate();

  if ($("clock")) $("clock").textContent = time;
  if ($("date")) $("date").textContent = date;
  if ($("footer-clock")) $("footer-clock").textContent = time;
}

/* =========================================================
   22. REPORT TABS
   ========================================================= */

function openReportTab(tab) {
  document.querySelectorAll(".tabs button").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  document.querySelectorAll(".tabbody").forEach(body => {
    body.classList.remove("active");
    body.classList.add("hidden");
  });

  const target = $("tab-" + tab);

  if (target) {
    target.classList.remove("hidden");
    target.classList.add("active");
  }

  if (tab === "archive") renderArchive();
  if (tab === "templates") renderTemplates();
  if (tab === "stats") renderReportStats();
}

/* =========================================================
   23. EVENT LISTENERS
   ========================================================= */

function initializeEvents() {

  $("login-form").addEventListener("submit", event => {
    event.preventDefault();

    const result = authenticate(
      $("login-user").value,
      $("login-code").value
    );

    if (!result.success) {
      $("login-error").textContent = result.message;
      return;
    }

    $("login-error").textContent = "";
    startApplication();
  });

  $("logout").addEventListener("click", () => logout(false));

  document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => navigate(button.dataset.view));
  });

  $("knowledge-search").addEventListener("input", renderKnowledge);
  $("knowledge-filter").addEventListener("change", renderKnowledge);

  $("knowledge-list").addEventListener("click", event => {
    const item = event.target.closest("[data-id]");
    if (item) openKnowledge(item.dataset.id);
  });

  $("knowledge-list").addEventListener("keydown", event => {
    if (event.key !== "Enter") return;

    const item = event.target.closest("[data-id]");
    if (item) openKnowledge(item.dataset.id);
  });

  $("knowledge-back").addEventListener("click", renderKnowledge);

  $("calc-form").addEventListener("submit", event => {
    event.preventDefault();

    const expression = $("calc-input").value;

    try {
      const result = calculateExpression(expression);
      renderReasoningResult(expression, result);
      addLog("SYSTEM", "Mathematical calculation completed.");
    } catch (error) {
      $("calc-output").textContent = `ERROR: ${error.message}`;
    }
  });

  $("chat-form").addEventListener("submit", event => {
    event.preventDefault();

    const input = $("chat-input");
    sendChatMessage(input.value);
    input.value = "";
  });

  $("clear-chat").addEventListener("click", () => {
    if (!confirm("Clear the local conversation history?")) return;

    chatHistory = [];
    saveJSON(STORAGE.conversation, []);
    $("messages").innerHTML = "";
    notify("CONVERSATION CLEARED.");
  });

  $("report-form").addEventListener("submit", event => {
    event.preventDefault();

    const data = {
      category: $("report-category").value,
      title: $("report-title").value.trim(),
      description: $("report-description").value.trim(),
      source: $("report-source").value.trim(),
      template: $("report-template").value
    };

    if (!data.title || !data.source) {
      notify("TITLE AND SOURCE INFORMATION ARE REQUIRED.");
      return;
    }

    const report = createReport(data);

    if (!report) return;

    $("report-status").textContent =
      `Report ${report.id} generated successfully.`;

    $("report-form").reset();

    renderArchive();
    renderStatistics();
    openReport(report.id);
  });

  document.querySelectorAll(".tabs button").forEach(button => {
    button.addEventListener("click", () => {
      openReportTab(button.dataset.tab);
    });
  });

  $("report-search").addEventListener("input", renderArchive);

  $("report-archive").addEventListener("click", event => {
    const open = event.target.closest("[data-report-open]");
    const remove = event.target.closest("[data-report-delete]");

    if (open) openReport(open.dataset.reportOpen);
    if (remove) deleteReport(remove.dataset.reportDelete);
  });

  $("export-report").addEventListener("click", () => {
    if (!currentReport) return;
    window.print();
  });

  $("close-preview").addEventListener("click", () => {
    $("report-preview").classList.add("hidden");
    currentReport = null;
  });

  $("memory-form").addEventListener("submit", event => {
    event.preventDefault();

    const input = $("memory-input");

    if (saveMemory(input.value)) {
      input.value = "";
      renderMemory();
      notify("MEMORY SAVED.");
    }
  });

  $("memory-list").addEventListener("click", event => {
    const button = event.target.closest("[data-memory-delete]");
    if (button) deleteMemory(button.dataset.memoryDelete);
  });

  $("activity-search").addEventListener("input", renderActivity);
  $("activity-filter").addEventListener("change", renderActivity);

  $("save-conversation").addEventListener("click", saveConversationSettings);

  $("save-settings").addEventListener("click", () => {
    if (!isCOS()) {
      notify("ACCESS DENIED.");
      return;
    }

    notify("SYSTEM CONFIGURATION SAVED.");
    addLog("ADMIN", "COS reviewed system configuration.");
  });

  document.addEventListener("click", updateActivity);
  document.addEventListener("keydown", updateActivity);
  document.addEventListener("input", updateActivity);
}

/* =========================================================
   24. APPLICATION INITIALIZATION
   ========================================================= */

function startApplication() {
  $("login-screen").classList.add("hidden");
  $("app").classList.remove("hidden");

  applyPermissions();

  updateClock();
  renderDashboard();
  renderReasoning();
  renderConversation();
  restoreChat();

  runDailyReportCheck();

  navigate("dashboard");

  addLog("SYSTEM", "KANE MAINFRAME initialized.");

  notify(`WELCOME ${getCurrentAccount().name}.`);
}

function initializeApplication() {
  initializeEvents();

  updateClock();

  setInterval(updateClock, 1000);
  setInterval(checkSession, 10000);
  setInterval(runDailyReportCheck, 30000);

  if (restoreSession()) {
    startApplication();
  } else {
    $("login-screen").classList.remove("hidden");
    $("app").classList.add("hidden");
  }
}

/* =========================================================
   25. SYSTEM VALIDATION
   ========================================================= */

function validateSystem() {
  const problems = [];

  if (KNOWLEDGE.length !== 101) {
    problems.push("Knowledge category count is not 101.");
  }

  const allCodes = Object.values(KANE_WEEKLY_CODES).flat();

  if (allCodes.length !== 168) {
    problems.push("Access code count is not 168.");
  }

  if (new Set(allCodes).size !== 168) {
    problems.push("Duplicate access codes detected.");
  }

  if (CREATOR_FACTS.length !== 365) {
    problems.push("Creator fact count is not 365.");
  }

  if (CREATOR_FACTS.some(fact => !fact.includes("Papi Chulo"))) {
    problems.push("A creator fact is missing the required phrase.");
  }

  if (problems.length) {
    console.error("KANE VALIDATION FAILED:", problems);
    return false;
  }

  console.info("KANE SYSTEM VALIDATION PASSED.");
  console.info("Knowledge categories:", KNOWLEDGE.length);
  console.info("Original access codes:", allCodes.length);
  console.info("Creator facts:", CREATOR_FACTS.length);

  return true;
}

/* =========================================================
   26. BOOT
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  validateSystem();
  initializeApplication();
});
