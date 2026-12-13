export const CONTACT = {
  brand: 'Codex Lab',
  city: 'Maracaibo, Zulia',
  whatsappRaw: '+58 4246273671',
  whatsappDisplay: '+58 424-627-3671',
  whatsappNumber: '584246273671',
  instagramUrl: 'https://instagram.com/',
  instagramHandle: '@codexlab.ve',
  email: '', // Dejado vacío según requerimiento
};

export function getWhatsAppLink(customMessage) {
  const defaultMsg =
    'Hola, equipo de Codex Lab, quiero solicitar mi diagnóstico operativo gratuito de 15 minutos.';
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${text}`;
}

export const NAV_LINKS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'nosotros', label: 'Quiénes Somos' },
  { id: 'servicios', label: 'Qué Hacemos' },
  { id: 'diferenciadores', label: 'Por Qué Codex Lab' },
  { id: 'proceso', label: 'Proceso' },
  { id: 'soluciones', label: 'Soluciones' },
];

export const HERO_DATA = {
  badge: 'Ingeniería de Software · Maracaibo, Zulia',
  headline: 'Software a la medida que elimina el desorden operativo de tu negocio.',
  subtitle:
    'En Codex Lab transformamos procesos manuales, hojas de Excel rotas y tareas repetitivas en sistemas rápidos, seguros y diseñados para trabajar incluso si falla el internet.',
  ctaLabel: 'Solicitar Diagnóstico Gratuito',
  microText: 'Reunión de 15 minutos en Maracaibo o por videollamada. Sin compromiso.',
  telemetryChips: [
    { label: 'Modo Local', value: 'Offline-Ready' },
    { label: 'Monedas', value: 'USD · Bs · Tasa BCV' },
    { label: 'Enfoque', value: '100% a la medida' },
  ],
};

export const MARQUEE_ITEMS = [
  'SIN EXCEL ROTO',
  'OPERACIÓN OFFLINE',
  'MULTIMONEDA USD / BS',
  'AUTOMATIZACIÓN REAL',
  'IA APLICADA',
  'SOPORTE DIRECTO EN MARACAIBO',
  'SIN LICENCIAS ABUSIVAS',
];

export const ABOUT_DATA = {
  eyebrow: '01 // Quiénes Somos',
  title: 'Ingeniería enfocada en la rentabilidad de tu empresa.',
  paragraph:
    'En Codex Lab somos una consultora de desarrollo de software especializada en resolver los problemas operativos que frenan a los negocios día a día. No vendemos sistemas genéricos llenos de funciones que nadie usa; diseñamos herramientas eficientes que reemplazan procesos manuales, ahorran horas de trabajo a tu equipo y cierran las fugas de dinero y clientes.',
  beforeAfter: {
    beforeTitle: 'Operación manual tradicional',
    beforeItems: [
      'Hojas de Excel desactualizadas o con fórmulas rotas',
      'Cierres de caja lentos con tasas de cambio mezcladas',
      'Trabajo detenido cada vez que falla el internet',
      'Fugas de inventario y cobros olvidados',
    ],
    afterTitle: 'Sistema a la medida Codex Lab',
    afterItems: [
      'Datos centralizados, auditables y en tiempo real',
      'Conversión multimoneda automática y exacta',
      'Opera en local sin internet y sincroniza al reconectar',
      'Alertas automáticas de stock, cobros y ventas',
    ],
  },
};

export const SERVICES_DATA = {
  eyebrow: '02 // Qué Hacemos',
  title: 'Cuatro pilares diseñados para ordenar y escalar tu operación.',
  subtitle:
    'Sin jerga técnica innecesaria: tecnología práctica construida alrededor de cómo realmente trabaja tu empresa.',
  items: [
    {
      id: 'diagnostico',
      code: '01',
      icon: 'analytics',
      title: 'Diagnóstico y Análisis Operativo',
      description:
        'Evaluamos cómo opera tu negocio hoy para detectar cuellos de botella, tareas duplicadas y puntos exactos donde la tecnología puede ahorrarte tiempo y dinero.',
      tag: 'Claridad antes de programar',
      span: 'wide',
    },
    {
      id: 'medida',
      code: '02',
      icon: 'code',
      title: 'Desarrollo de Software a la Medida',
      description:
        'Creamos sistemas internos adaptados 100% a tus reglas de negocio (control de inventario, cuentas por cobrar multimoneda, órdenes de trabajo, paneles gerenciales).',
      tag: 'Tu flujo, tus reglas',
      span: 'tall',
    },
    {
      id: 'automatizacion',
      code: '03',
      icon: 'automation',
      title: 'Automatización de Procesos',
      description:
        'Eliminamos el trabajo tedioso y los errores humanos. Automatizamos reportes, alertas de stock bajo, recordatorios de cobro y sincronización de datos.',
      tag: 'Cero tareas repetitivas',
      span: 'normal',
    },
    {
      id: 'ia',
      code: '04',
      icon: 'ai',
      title: 'Integración de Inteligencia Artificial Aplicada',
      description:
        'Incorporamos IA práctica en tu operación para analizar datos, clasificar información, generar resúmenes ejecutivos o asistir a tu equipo de forma controlada y segura.',
      tag: 'IA práctica y segura',
      span: 'normal',
    },
  ],
};

export const WHY_US_DATA = {
  eyebrow: '03 // Por Qué Codex Lab',
  title: 'Software pensado para la realidad operativa de Maracaibo.',
  subtitle:
    'Atacamos de frente las frustraciones que frenan a los comercios, distribuidoras y talleres cada semana.',
  items: [
    {
      id: 'offline',
      icon: 'offline',
      title: 'Operación sin interrupciones (Modo Offline)',
      description:
        'Diseñamos sistemas capaces de seguir operando en local aunque falle el internet en tu zona.',
    },
    {
      id: 'multicurrency',
      icon: 'currency',
      title: 'Adaptados a la realidad local',
      description:
        'Manejo nativo de múltiples monedas (bolívares, divisas, tasas del día) sin fórmulas rotas.',
    },
    {
      id: 'nolockin',
      icon: 'unlock',
      title: 'Sin ataduras ni licencias abusivas',
      description:
        'El software se construye para tu flujo de trabajo real, no al revés.',
    },
    {
      id: 'support',
      icon: 'support',
      title: 'Soporte directo y cercano',
      description:
        'Hablas directamente con los ingenieros que construyeron tu sistema, sin tickets eternos ni bots.',
    },
  ],
};

export const PROCESS_DATA = {
  eyebrow: '04 // Cómo Trabajamos',
  title: 'Un método claro en 4 pasos, sin sorpresas ni proyectos a medias.',
  subtitle:
    'Avanzas con visibilidad total desde la primera semana y con inversión fija por hitos.',
  steps: [
    {
      number: '01',
      title: 'Diagnóstico (Gratis)',
      description:
        'Escuchamos tu problema y analizamos tu operación actual para identificar dónde se fuga tiempo y dinero.',
      deliverable: 'Sesión de 15 min · Sin compromiso',
    },
    {
      number: '02',
      title: 'Propuesta Clara',
      description:
        'Te entregamos un plan con alcance exacto, tiempos de entrega e inversión fija por hitos.',
      deliverable: 'Alcance + Cronograma + Inversión fija',
    },
    {
      number: '03',
      title: 'Desarrollo y Avances',
      description:
        'Construimos el sistema por etapas para que veas resultados reales desde las primeras semanas.',
      deliverable: 'Entregas funcionales semanales',
    },
    {
      number: '04',
      title: 'Entrega y Respaldo',
      description:
        'Instalamos, capacitamos a tu equipo y te acompañamos con soporte técnico continuo.',
      deliverable: 'Puesta en marcha + Soporte directo',
    },
  ],
};

export const USE_CASES_DATA = {
  eyebrow: '05 // Soluciones Tipo',
  title: 'Ejemplos concretos de sistemas que podemos construir para tu negocio.',
  subtitle:
    'Cada solución se adapta al 100% a tus procesos internos, permisos de usuarios y reglas comerciales.',
  cases: [
    {
      id: 'inventario-cxc',
      sector: 'Comercios y Distribuidoras',
      title: 'Control de Inventario y Cuentas por Cobrar Multimoneda',
      description:
        'Control exacto de existencias por depósito, alertas de stock mínimo, créditos en divisas y cobros en bolívares a la tasa del día sin descuadres.',
      metrics: ['Alertas de stock bajo', 'Saldos en USD / Bs', 'Funciona sin internet'],
      whatsappMsg:
        'Hola, Codex Lab, me interesa una solución de Control de Inventario y Cuentas por Cobrar Multimoneda para mi negocio.',
      previewType: 'inventory',
    },
    {
      id: 'ordenes-trabajo',
      sector: 'Talleres y Contratistas',
      title: 'Panel de Órdenes de Trabajo y Cotizaciones',
      description:
        'Seguimiento desde la cotización hasta la entrega final: asignación de técnicos, materiales consumidos, historial del cliente y estatus en tiempo real.',
      metrics: ['Cotizaciones en PDF/WhatsApp', 'Control de repuestos', 'Historial por cliente'],
      whatsappMsg:
        'Hola, Codex Lab, me interesa un Panel de Órdenes de Trabajo y Cotizaciones para mi empresa.',
      previewType: 'orders',
    },
    {
      id: 'dashboard-gerencial',
      sector: 'Gerencia y Dirección',
      title: 'Dashboard Gerencial de Ventas y Cierre de Caja en Tiempo Real',
      description:
        'Visualiza ingresos, márgenes, cuentas vencidas y cierre de caja diario desde tu laptop o teléfono sin esperar reportes manuales al final de la semana.',
      metrics: ['Cierre de caja en minutos', 'Métricas en tiempo real', 'Resúmenes ejecutivos'],
      whatsappMsg:
        'Hola, Codex Lab, me interesa un Dashboard Gerencial de Ventas y Cierre de Caja para mi negocio.',
      previewType: 'dashboard',
    },
  ],
};

export const FAQ_DATA = {
  eyebrow: '06 // Preguntas Frecuentes',
  title: 'Respuestas claras antes de dar el primer paso.',
  items: [
    {
      q: '¿Qué pasa si se cae el internet o falla la conexión en mi local?',
      a: 'Nuestros sistemas pueden diseñarse con arquitectura Offline-First: tu equipo sigue facturando, registrando inventario u órdenes en local, y todo se sincroniza automáticamente en cuanto vuelve la conexión.',
    },
    {
      q: '¿Tengo que pagar mensualidades eternas por usuario?',
      a: 'No trabajamos con licencias abusivas por cada empleado nuevo que agregues. Definimos un alcance claro con inversión fija por hitos para que el sistema trabaje para tu empresa, no al revés.',
    },
    {
      q: '¿Cuánto tiempo toma ver resultados reales?',
      a: 'No te hacemos esperar meses a ciegas. Trabajamos por etapas cortas para que puedas probar avances reales en las primeras semanas y empezar a ordenar los procesos críticos cuanto antes.',
    },
    {
      q: '¿Y si mi equipo no es técnico o está acostumbrado solo a Excel?',
      a: 'Diseñamos interfaces limpias, directas y pensadas para el día a día del comercio real. Además, incluimos capacitación práctica para tu equipo y soporte directo con los ingenieros.',
    },
  ],
};

export const FINAL_CTA_DATA = {
  eyebrow: 'Siguiente Paso',
  title: '¿Cuánto tiempo y dinero pierde tu negocio cada semana por procesos manuales?',
  text: 'Agenda una evaluación operativa de 15 minutos con nuestro equipo. Te diremos con honestidad si necesitas un software a la medida o si puedes resolverlo de forma más simple.',
  ctaLabel: 'Agendar Diagnóstico por WhatsApp',
  microText: 'Respuesta directa por WhatsApp · Maracaibo, Zulia, o por videollamada',
};
