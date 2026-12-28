// generado por npm run kit:types, no editar
// Fuente: lib/sections/estandar.ts del panel. Para cambiarlo, cambia la sección allá y vuelve a correr el comando.
// Los datos viejos pueden no traer un campo agregado después: léelos con ?? "" o ?? [] donde importe.

/** Perfil y redes. Tu nombre, una frase, quién eres, tu foto y tus redes. */
export type Perfil = {
  /** Nombre artístico */
  name: string;
  /** Frase corta. Sale bajo tu nombre. Ej. Ilustración y personajes */
  tagline: string;
  /** Sobre ti */
  bio: string;
  /** Foto o avatar */
  avatar: string | null;
  /** Banner */
  banner: string | null;
  /** Correo de contacto. Opcional. Vacío = no se muestra. */
  email: string;
  /** Redes */
  socials: {
    /** Red. Ej. Instagram, X, VGen */
    name: string;
    /** Enlace */
    url: string;
  }[];
};

/** Galería. Tus trabajos, en el orden en que salen en la web. */
export type Galeria = {
  /** Título de la sección */
  title: string;
  /** Imágenes */
  items: {
    /** Imagen */
    src: string | null;
    /** Descripción. Qué se ve en la imagen. La leen los lectores de pantalla. */
    alt: string;
    /** Pie de foto */
    caption: string;
    /** Categoría. Ej. fullbody, chibi. Sirve para filtrar. */
    tag: string;
  }[];
};

/** Servicios y precios. Lo que ofreces, cuánto cuesta y qué incluye. */
export type Servicios = {
  /** Título de la sección */
  title: string;
  /** Introducción */
  intro: string;
  /** Moneda. Ej. USD, CLP */
  currency: string;
  /** Servicios */
  items: {
    /** Ocultar. No sale en la web, pero queda guardado. */
    hidden: boolean;
    /** Nombre. Ej. Half-body */
    name: string;
    /** Precio desde. Vacío = no se muestra precio. */
    price: number | null;
    /** Descripción */
    description: string;
    /** Qué incluye */
    includes: string[];
    /** Ejemplos */
    examples: (string | null)[];
    /** Enlace para pedir. Opcional. Ej. tu VGen. */
    orderUrl: string;
  }[];
  /** Extras */
  extras: {
    /** Nombre. Ej. personaje adicional */
    name: string;
    /** Precio */
    price: number | null;
  }[];
};

/** Adoptables. Tus personajes en adopción: dibujos, precio y si siguen disponibles. */
export type Adoptables = {
  /** Título de la sección. Vacío = el que trae tu web. */
  title: string;
  /** Subtítulo */
  subtitle: string;
  /** Cómo adoptar */
  howTo: string;
  /** Moneda. Ej. USD, CLP */
  currency: string;
  /** Adoptables */
  items: {
    /** Nombre. Vacío = "adoptable 1", "adoptable 2"… */
    name: string;
    /** Estado */
    status: "available" | "reserved" | "adopted";
    /** Precio. Vacío = no se muestra precio. */
    price: number | null;
    /** Descripción */
    description: string;
    /** Qué incluye */
    includes: string[];
    /** Enlace para adoptar. Opcional. Ej. VGen o Toyhouse. */
    link: string;
    /** Imágenes. La primera es la portada. */
    images: (string | null)[];
  }[];
};

/** Estado de comisiones. Si estás tomando comisiones y cuántos cupos quedan. */
export type Estado = {
  /** Comisiones abiertas */
  open: boolean;
  /** Cupos disponibles. Vacío = no se muestra. */
  slots: number | null;
  /** Mensaje. Ej. Vuelvo a abrir en marzo. */
  message: string;
  /** Enlace para pedir. Opcional. Formulario, VGen u otro. */
  formUrl: string;
};

/** Términos (TOS). Las reglas de tus comisiones, por puntos. */
export type Tos = {
  /** Título de la sección */
  title: string;
  /** Última actualización */
  updated: string | null;
  /** Puntos */
  items: {
    /** Título */
    title: string;
    /** Texto */
    text: string;
  }[];
};

/** Preguntas frecuentes. Las preguntas que siempre te hacen, con su respuesta. */
export type Faq = {
  /** Título de la sección */
  title: string;
  /** Preguntas */
  items: {
    /** Pregunta */
    q: string;
    /** Respuesta */
    a: string;
  }[];
};

/** Contacto. Tu formulario de contacto: textos, tipos de mensaje y por dónde te escriben. */
export type Contacto = {
  /** Título de la sección. Vacío = el que trae tu web. */
  title: string;
  /** Subtítulo */
  subtitle: string;
  /** Nota. Sale bajo el formulario. Ej. Respondo en 1 o 2 días. */
  note: string;
  /** Tipos extra de mensaje. Además de tus servicios. Ej. Just a question, Collab. Estos llegan por tus redes. */
  extraTypes: string[];
  /** Casilla de términos. Ej. I've read the TOS. Vacío = sin casilla. */
  tosLabel: string;
  /** ID numérico de X. Con él, el botón de X abre el chat con el mensaje ya escrito. Vacío = abre tu perfil. */
  xUserId: string;
  /** Mostrar mi correo. El de Perfil y redes, como una forma más de escribirte. */
  showEmail: boolean;
};

/** Aviso del stream. Muestra en tu web si estás en vivo en YouTube, con el título y un botón para verte. */
export type Stream = {
  /** Tu canal de YouTube. Ej. https://www.youtube.com/@tucanal */
  channel: string;
  /** Avisar también cuando no estás en vivo. Una línea chica con el enlace a tu canal. Sin marcar, el aviso solo sale en vivo. */
  showOffline: boolean;
};

/** Reseñas. Las reseñas que te dejan: las que copias de VGen u otro lado y, con Entregas, las que aprueban tus clientes. */
export type Resenas = {
  /** Título de la sección. Vacío = el que trae tu web. */
  title: string;
  /** Subtítulo */
  subtitle: string;
  /** Reseñas copiadas. Copiadas a mano de VGen u otro sitio. Cuentan para el promedio. */
  items: {
    /** Nombre del cliente */
    name: string;
    /** Corazones */
    hearts: number | null;
    /** Reseña. Vacía = cuenta para el promedio, pero no se muestra. */
    text: string;
    /** Fecha */
    date: string | null;
    /** De dónde. Ej. VGen. Vacío = no se muestra. */
    source: string;
  }[];
};

/** Schedule (textos). Textos de la página de schedule. La queue se edita aparte. */
export type Schedule = {
  /** Fines de semana libres. Marca sábados y domingos como día libre en el calendario. */
  weekendsOff: boolean;
  /** Título de la página */
  title: string;
  /** Subtítulo */
  subtitle: string;
  /** Texto del botón (arriba en la web) */
  buttonLabel: string;
  /** Texto si no hay comisiones activas */
  emptyQueue: string;
};

/** Las secciones estándar por clave. Una sección aparece solo si el módulo está activo en /admin. */
export type StandardSections = {
  perfil: Perfil;
  galeria: Galeria;
  servicios: Servicios;
  adoptables: Adoptables;
  estado: Estado;
  tos: Tos;
  faq: Faq;
  contacto: Contacto;
  stream: Stream;
  resenas: Resenas;
  schedule: Schedule;
};

/** Una comisión de la queue (módulo "schedule"). */
export type Commission = {
  /** Cliente. @ o alias público. Vacío = "Client". */
  client: string;
  /** Tipo. Ej. Half-Body, Bust-Up */
  type: string;
  /** Etapa. "delivered" la saca de la queue. */
  stage: "waiting-payment" | "ready-to-start" | "sketch" | "lineart" | "color" | "rendering" | "delivered";
  /** Fecha estimada de entrega */
  due: string | null;
  /** Mes en que se agregó. Ej. 2026-10 */
  month: string;
};

/** Un día del calendario (módulo "schedule"). */
export type CalendarDay = {
  /** Fecha AAAA-MM-DD */
  day: string;
  /** Lo que trabajaste */
  activities: {
    /** Cliente. Vacío = "Client". */
    client: string;
    /** Actividad. Ej. Sketch, Lineart, Color */
    text: string;
  }[];
  /** Día libre */
  dayOff: boolean;
  /** Nota del día libre. Opcional. Ej. Vacaciones. */
  note: string;
};

/** Lo que devuelve GET /api/public/<sitio> (lib/public.ts del panel). */
export type PanelSite = {
  site: { id: string; name: string };
  /** Solo trae las secciones con módulo activo; las a medida de una web (no estándar) llegan sin tipo. */
  sections: Partial<StandardSections> & Record<string, unknown>;
  /** Vacía si el módulo "schedule" está apagado. */
  queue: Commission[];
  /** Vacío si el módulo "schedule" está apagado. */
  calendar: CalendarDay[];
  /** Opciones extra de cada módulo encendido, las que declara la web en su manifiesto (léelas con option()). */
  options?: Record<string, Record<string, unknown>>;
  /** Solo con el módulo "preview" y si eligió una: la imagen al compartir la web (og:image), ya recortada. */
  shareImage?: { url: string; width: number; height: number };
  /** Solo con el módulo "colores": las 11 claves de theme.json (#RRGGBB). */
  colors?: Record<string, string>;
  /** Reseñas aprobadas y públicas. */
  reviews: { shown: { name: string; hearts: number; text: string; date: string }[]; average: number; count: number };
};
