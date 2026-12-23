// Lo que solo la dueña puede contestar. Mientras un dato esté vacío, la página
// NO enseña esa sección (ni un "muy pronto"): basta con llenarlo aquí.
// No inventar nada: se copia lo que ella mande.

interface Persona {
  nombre: string;
  /** qué hace, en una línea */
  papel: string;
  /** ruta en /public */
  foto: string;
}

interface Negocio {
  /** foto de ellas en su lugar de trabajo, horizontal; ruta en /public */
  fotoEquipo: { src: string; alt: string } | null;
  /** la historia, un párrafo por elemento */
  historia: string[];
  personas: Persona[];
  /** ej. "Lunes a viernes, de 10 a 18 h" */
  horario: string | null;
  /** dirección o zona, y si es con cita */
  ubicacion: string | null;
  redes: { nombre: string; url: string }[];
  /** Preguntas frecuentes que ella ya contestó: largos, envíos, forma de pago,
      si se tiñen o planchan, y cambios. */
  preguntas: { pregunta: string; respuesta: string }[];
}

export const NEGOCIO: Negocio = {
  fotoEquipo: null,
  historia: [],
  personas: [],
  horario: null,
  ubicacion: null,
  redes: [],
  preguntas: [],
};
