import type { Competidor, Dato, EscenarioDef, EscenarioId, Fuente } from './tipos';

const d = (valor: number, fuente: Fuente, nota?: string): Dato => (nota ? { valor, fuente, nota } : { valor, fuente });

const OSM = 'OpenStreetMap, 4/12/2026';
const pendiente: Dato<string> = { valor: 'pendiente', fuente: 'por-verificar', nota: 'precio por recoger en campo' };

function comp(nombre: string, tipo: Competidor['tipo'], categoria: string, lat: number, lon: number, vende: string): Competidor {
  return { nombre, tipo, categoria, lat, lon, vende, precio: pendiente };
}

const directa = (n: string, lat: number, lon: number, cat = 'Cafetería') =>
  comp(n, 'directa', cat, lat, lon, 'Algo dulce para desayunar o merendar');
const indirecta = (n: string, lat: number, lon: number, cat: string) =>
  comp(n, 'indirecta', cat, lat, lon, 'Alternativa de picoteo');

const escenarios: EscenarioDef[] = [
  {
    id: 'normal', nombre: 'Día normal', racionesDia: d(150, 'proyecto', 'Informe §8'),
    razon: 'Objetivo del plan.', clima: 'sol', transeuntesHora: 120, regalos: 0, extraCosteVenta: 0, semilla: 1,
  },
  {
    id: 'muy-flojo', nombre: 'Día muy flojo', racionesDia: d(30, 'supuesto'),
    razon: 'Por debajo del equilibrio (40): el negocio pierde ≈420 €/mes si todo el mes fuera así. Un inversor necesita ver también el escenario malo.',
    clima: 'sol', transeuntesHora: 50, regalos: 0, extraCosteVenta: 0, semilla: 2,
  },
  {
    id: 'poca-gente', nombre: 'Poca gente', racionesDia: d(50, 'supuesto'),
    razon: 'Algo por encima del equilibrio: el peor caso que aún da beneficio.',
    clima: 'sol', transeuntesHora: 70, regalos: 0, extraCosteVenta: 0, semilla: 3,
  },
  {
    id: 'mucha-afluencia', nombre: 'Mucha afluencia', racionesDia: d(220, 'supuesto'),
    razon: 'Eventos o bienvenida de septiembre; limitado por la capacidad.',
    clima: 'sol', transeuntesHora: 200, regalos: 0, extraCosteVenta: 0, semilla: 4,
  },
  {
    id: 'lluvia', nombre: 'Lluvia', racionesDia: d(40, 'supuesto', 'informe §8; la entrevista dice que con lluvia no se vende nada, pero en la facultad la gente viene igual a clase'),
    razon: 'Según la churrería entrevistada, con lluvia no se vende nada. En la facultad la gente viene igual a clase y hay toldo y oferta de "día de lluvia", así que suponemos 40. Con la oferta (chocolate y vaso gratis) el margen baja a 1,85 €, así que este día pierde dinero: ≈ −220 €/mes si todo el mes fuera así (con 46 raciones quedaría en 0). Es un día suelto, no un mes entero.',
    clima: 'lluvia', transeuntesHora: 40, regalos: 0, extraCosteVenta: 0.28, semilla: 5,
  },
  {
    id: 'calor', nombre: 'Calor', racionesDia: d(70, 'supuesto', 'informe §8; la entrevista dice que con calor la gente no quiere churros'),
    razon: 'Según la churrería entrevistada, con calor la gente no quiere churros. Lo compensa en parte el churro relleno frío de la carta de temporada. Es un día suelto, no un mes entero.',
    clima: 'calor', transeuntesHora: 65, regalos: 0, extraCosteVenta: 0, cartaEspecial: 'temporada', semilla: 6,
  },
  {
    id: 'examenes', nombre: 'Exámenes', racionesDia: d(120, 'supuesto'),
    razon: 'Menos clases, pero gente estudiando en la facultad; es el valor más incierto.',
    clima: 'sol', transeuntesHora: 100, regalos: 0, extraCosteVenta: 0, cartaEspecial: 'kit-examenes', semilla: 7,
  },
  {
    id: 'lanzamiento', nombre: 'Lanzamiento', racionesDia: d(200, 'supuesto', 'más 150 churros gratis'),
    razon: 'Campaña de "churro gratis por seguirnos"; los churros regalados cuestan solo food cost + envase.',
    clima: 'sol', transeuntesHora: 180, regalos: 150, extraCosteVenta: 0, semilla: 8,
  },
];

export const DATOS = {
  negocio: {
    diasMes: d(20, 'proyecto'),
    ticketMedio: d(3.2, 'supuesto', 'incluye el −5 % UB; informe §3'),
    iva: d(0.1, 'proyecto'),
    foodCost: d(0.2, 'supuesto', 'Qamarero 20–28 % cafeterías'),
    envase: d(0.15, 'proyecto'),
    datafono: d(0.05, 'proyecto'),
    inversionInversor: d(19000, 'proyecto'),
    fogon: d(640, 'proyecto', 'fogón de churrería; presupuesto de un TFG de la Universidad de Zaragoza (2017), sin modelo ni capacidad'),
    freidoraSG: d(640, 'supuesto', 'incluida en la maquinaria'),
    descuentoUB: d(0.05, 'proyecto', 'ya incluido en el ticket medio'),
    sellosDividendo: d(10, 'proyecto'),
    partInversor: d(0.2, 'proyecto'),
    socios: d(5, 'proyecto'),
    horasAperturaDia: d(7.5, 'proyecto', '8:00–12:30 y 16:00–19:00'),
    refMercadoRacionesDia: { valor: '200–400', fuente: 'proyecto', nota: 'El Español; informe §8' } as Dato<string>,
  },
  inversion: {
    partidas: [
      { nombre: 'Vehículo', dato: d(10585, 'proyecto', 'remolque nuevo 3,5 × 2 × 2 m, Wallapop') },
      { nombre: 'Maquinaria', dato: d(4056, 'proyecto', 'fogón 640 € y dosificadora 597 € de un TFG de la Univ. de Zaragoza 2017; freidora sin gluten 640 € supuesto; generador Pramac P3000i') },
      { nombre: 'Stock inicial', dato: d(400, 'proyecto') },
      { nombre: 'Marca', dato: d(500, 'proyecto') },
      { nombre: 'Trámites', dato: d(200, 'proyecto') },
      { nombre: 'Colchón 2 meses', dato: d(3400, 'proyecto', '2 meses de gastos fijos (2 × 1.700 €); informe §7') },
    ],
  },
  gastosFijos: {
    partidas: [
      { nombre: 'Canon UB', dato: d(400, 'supuesto', 'referencias: licencia de vía pública de un churrero (El Español) y canon mínimo del 5 % de la facturación que la UB pide a las cafeterías de sus facultades (licitación 2023/83, sin comprobar aquí); no es una tarifa para el remolque') },
      { nombre: 'Autónomos', dato: d(443.2, 'proyecto', '5 × 88,64') },
      { nombre: 'Seguros', dato: d(83, 'proyecto', 'el informe redondea a 83 € (exacto 83,33 €); con el redondeo los gastos fijos dan 1.700 €, como en el informe') },
      { nombre: 'Butano', dato: d(390, 'supuesto', '1 bombona/día; precio de la bombona 19,50 € (fuente Demócrata)') },
      { nombre: 'Gasolina del generador', dato: d(264, 'proyecto', '1,1 L/h × 7,5 h × 20 días × 1,60 €/L') },
      { nombre: 'Gestoría', dato: d(60, 'proyecto') },
      { nombre: 'Limpieza', dato: d(60, 'proyecto') },
    ],
    refCanonPct: d(0.05, 'proyecto', 'canon mínimo sobre la facturación que la UB pide a las cafeterías de sus facultades (licitación 2023/83); referencia, no tarifa del remolque'),
  },
  carta: {
    productos: [
      { id: 'media', nombre: 'Media ración', churros: 3, precio: d(1.4, 'proyecto') },
      { id: 'racion', nombre: 'Ración', churros: 6, precio: d(2.5, 'proyecto') },
      { id: 'racion-chocolate', nombre: 'Ración + chocolate', churros: 6, precio: d(3.5, 'proyecto') },
      { id: 'relleno', nombre: 'Churro relleno', churros: 1, precio: d(1.5, 'proyecto'), nota: 'frío en primavera' },
      { id: 'pack', nombre: 'Pack', churros: 18, precio: d(6.5, 'proyecto') },
    ],
    notaSinGluten: 'Churros sin gluten de freidora exclusiva, al mismo precio.',
    notaDescuentoUB: '−5 % con el carnet UB.',
    kitExamenes: {
      precio: d(4.5, 'supuesto', 'propuesta; por separado 5,00 €; solo en enero y junio'),
      sueltos: d(5, 'derivado'),
      contenido: 'Ración + chocolate + churro relleno',
      meses: 'enero y junio',
    },
  },
  escenarios,
  curvaHoraria: {
    franjas: [[480, 540], [540, 600], [600, 660], [660, 750], [960, 1020], [1020, 1080], [1080, 1140]] as [number, number][],
    valores: [30, 10, 20, 30, 30, 10, 20],
    fuente: 'supuesto' as Fuente,
    nota: 'basada en los cambios de clase; sin recuento propio ni horas punta en Google Maps',
  },
  oleadas: {
    minutos: [600, 720, 990, 1110],
    horaPunta: 720,
    duracionMin: 15,
    fraccion: 0.6,
    fuente: 'supuesto' as Fuente,
    nota: 'cambios de clase hacia las 10:00, 12:00, 16:30 y 18:30 (franjas de grado de la web de la UB); el mayor cruce es a las 12:00',
  },
  horario: {
    abre: [[480, 750], [960, 1140]] as [number, number][],
    diaInicio: 450,
    diaFin: 1170,
    fuente: 'proyecto' as Fuente,
    nota: 'el edificio abre de 7:45 a 22:00 de lunes a viernes (Google Maps)',
  },
  descuentoFinal: {
    pct: 0.2,
    ventanas: [[1110, 1140]] as [number, number][],
    fuente: 'proyecto' as Fuente,
    nota: 'campaña; solo se aplica en la simulación. Solo al cierre del día: de 12:00 a 12:30 coincidiría con la oleada más grande y regalaría margen a quien compraría igual',
  },
  lluvia: {
    costeChocolate: d(0.18, 'derivado', '1,00 € de diferencia en la carta ÷ 1,10 × 20 %'),
    costeVaso: d(0.1, 'supuesto'),
  },
  lanzamiento: {
    regalos: d(150, 'supuesto', '1 por seguidor nuevo'),
    costeRegalo: d(0.1, 'supuesto', '0,08 derivado (food cost) + 0,02 supuesto (servilleta)'),
    ventanas: [[540, 600], [1020, 1080]] as [number, number][],
    notaVentanas: 'en las horas más flojas de la curva (9:00–10:00 y 17:00–18:00)',
  },
  capacidad: {
    churrosPorCarga: d(24, 'entrevista', 'con una cambrera de 1 kg salen unos 20–30 churros; las hay de 1 y 2 kg'),
    minPorCarga: d(5, 'entrevista', 'cada carga tarda 5 min'),
    churrosPorRacion: d(6, 'supuesto', 'una ración tiene 6; la entrevista (15–20 kg/h para 100 personas, 20–30 churros/kg) da 3–6 churros por cliente, así que 6 es el extremo prudente'),
    segCobrar: d(30, 'supuesto', 'la entrevista habla de 5–10 min por cliente, pero con 2 personas despachando a 100 clientes/h salen ≈72 s por cliente: los 5–10 min parecen el tiempo total con espera'),
    segEmplatar: d(20, 'supuesto', 'ver tiempo de cobrar'),
    factorApoyo: d(0.8, 'supuesto', 'pendiente de entrevista'),
    maxDentro: d(3, 'supuesto', 'pendiente de entrevista'),
    umbralAbandono: d(10, 'supuesto', 'en la entrevista la gente normalmente no se va de la cola (rambla, sin prisa); en la facultad sí hay hora de clase, por eso se mantiene un umbral'),
    factorAprendizaje: d(1.5, 'supuesto', 'cuánto más lento se va: supuesto. Cuánto dura sí es de la entrevista: al menos 3 meses con alguien que enseñe a menudo; todas las masas son complicadas'),
    pctSinGluten: d(0.05, 'supuesto', 'pendiente de entrevista'),
    pctPack: d(0.05, 'supuesto', 'parte de los clientes que piden el pack de 18; no hay datos de la mezcla de ventas'),
    racionesPorPack: d(3, 'derivado', '18 churros ÷ 6 por ración: un pack ocupa la freidora como 3 raciones'),
    factorServicioRegalo: d(1 / 3, 'supuesto', 'un regalo se atiende en un tercio del tiempo de una venta: no hay cobro'),
    factorFreirMultitarea: d(0.5, 'supuesto', 'quien fríe y además cobra o emplata solo atiende la freidora la mitad del tiempo'),
  },
  facultad: {
    comunidad: d(9000, 'proyecto', 'Informe de Gestió 2023 de la facultad: "més de 9.000 membres" (estudiantes, profesorado y PAS)'),
    estudiantes: d(6500, 'proyecto', 'grado, aprox.; Informe de Gestió 2023'),
    postgrado: d(1577, 'proyecto', 'Informe de Gestió 2023'),
    profesores: d(621, 'proyecto', 'Informe de Gestió 2023'),
    gruposAde1: { valor: 'mañana 6 · mediodía 7 · tarde 3', fuente: 'proyecto', nota: '1º de ADE, primer semestre; contados a ojo en el PDF de horarios' } as Dato<string>,
    ubicacion: { lat: 41.3855, lon: 2.1138 },
  },
  curso: {
    /** Días con lluvia ≥ 1 mm por mes natural; se pasan a días lectivos × 20/30. */
    fuenteLluvia: { fuente: 'observado' as Fuente, nota: 'AEMET, valores climatológicos normales de Barcelona Aeropuerto (0076), periodo 1981–2010, días con precipitación ≥ 1 mm' },
    meses: [
      { id: 'sep', nombre: 'Septiembre', lluviaMes: 5.2, calor: d(5, 'supuesto', 'máxima media 26,0 °C (AEMET)'), examenes: d(0, 'supuesto'), lanzamiento: 1 },
      { id: 'oct', nombre: 'Octubre', lluviaMes: 6.3, calor: d(0, 'supuesto'), examenes: d(0, 'supuesto'), lanzamiento: 0 },
      { id: 'nov', nombre: 'Noviembre', lluviaMes: 5.1, calor: d(0, 'supuesto'), examenes: d(0, 'supuesto'), lanzamiento: 0 },
      { id: 'dic', nombre: 'Diciembre', lluviaMes: 4.4, calor: d(0, 'supuesto'), examenes: d(0, 'supuesto'), lanzamiento: 0 },
      { id: 'ene', nombre: 'Enero', lluviaMes: 3.7, calor: d(0, 'supuesto'), examenes: d(10, 'supuesto', 'exámenes del primer semestre'), lanzamiento: 0 },
      { id: 'feb', nombre: 'Febrero', lluviaMes: 4.0, calor: d(0, 'supuesto'), examenes: d(0, 'supuesto'), lanzamiento: 0 },
      { id: 'mar', nombre: 'Marzo', lluviaMes: 4.5, calor: d(0, 'supuesto'), examenes: d(0, 'supuesto'), lanzamiento: 0 },
      { id: 'abr', nombre: 'Abril', lluviaMes: 5.1, calor: d(0, 'supuesto'), examenes: d(0, 'supuesto'), lanzamiento: 0 },
      { id: 'may', nombre: 'Mayo', lluviaMes: 4.7, calor: d(2, 'supuesto', 'máxima media 21,1 °C (AEMET)'), examenes: d(0, 'supuesto'), lanzamiento: 0 },
      { id: 'jun', nombre: 'Junio', lluviaMes: 3.6, calor: d(5, 'supuesto', 'máxima media 24,9 °C (AEMET)'), examenes: d(10, 'supuesto', 'exámenes del segundo semestre'), lanzamiento: 0 },
    ],
    mesesAprendizaje: d(3, 'entrevista', 'al menos 3 meses aprendiendo; si no hay formación en verano, son septiembre, octubre y noviembre'),
  },
  entrevista: {

    fecha: '5/12/2026',
    quien: 'churrería de temporada (Navidad) en una rambla, con 5–6 personas trabajando',
    respuestas: [
      { tema: 'Producción', texto: 'Con una cambrera de 1 kg salen unos 20–30 churros; cada carga tarda 5 min. En una hora, para 100 personas, se gastan 15–20 kg de masa.' },
      { tema: 'Equipo en hora punta', texto: 'Seis personas: dos en cocina (masa), dos friendo y dos despachando.' },
      { tema: 'Masa', texto: 'Es lo que más cuesta de elaborar: con solo dos personas se va más lento.' },
      { tema: 'Clientes', texto: 'Una persona mayor que pregunta mucho puede tardar 10 min; un joven, 5 min o menos. La gente aguanta la cola, normalmente no se va.' },
      { tema: 'Horas', texto: 'A las 19:00 es cuando más gente hay; a mediodía (13:00–16:00) pueden pasar 4–5 horas sin hacer nada.' },
      { tema: 'Clima', texto: 'Con lluvia no se hace nada, y con calor la gente tampoco quiere churros.' },
      { tema: 'Aprendizaje', texto: 'Al menos 3 meses si alguien te instruye con frecuencia; todas las masas son complicadas.' },
      { tema: 'Energía', texto: 'Todo eléctrico: el butano es peligroso y no lo usan.' },
    ],
    fuente: 'entrevista' as Fuente,
  },
  embudo: {
    presentes: d(0.7, 'supuesto', 'parte de la comunidad que está en la facultad un día lectivo'),
    pasan: d(0.5, 'supuesto', 'de los presentes, los que pasan por delante del remolque'),
    compran: d(0.05, 'supuesto', '1 de cada 20 que pasan'),
  },
  competidores: [
    directa("Cafetería Facultat d'Economia 690", 41.38549, 2.11382),
    directa('Paul', 41.38699, 2.11253, 'Panadería-cafetería'),
    directa('Macxi Pa', 41.3872, 2.11305, 'Panadería-cafetería'),
    directa("Dunkin'", 41.38564, 2.11823, 'Cafetería'),
    directa('ETSABar', 41.3843, 2.11356, 'Bar de facultad'),
    directa('Bar de Física i Química', 41.38446, 2.11683, 'Bar de facultad'),
    directa('Bar de Biologia', 41.38509, 2.11905, 'Bar de facultad'),
    directa('Bar de la FIB', 41.38942, 2.11324, 'Bar de facultad'),
    directa('Bar de Farmàcia', 41.38474, 2.1217, 'Bar de facultad'),
    indirecta('Condis', 41.38647, 2.11339, 'Supermercado'),
    indirecta('Badul-a-que', 41.38739, 2.11375, 'Tienda'),
    indirecta('Alimentació Pons', 41.38678, 2.11258, 'Alimentación'),
    indirecta('Frankfurt Pedralbes', 41.38705, 2.11262, 'Comida rápida'),
    indirecta('Al Taglio BCN', 41.38719, 2.11297, 'Comida rápida'),
    indirecta('Honest Food', 41.38727, 2.11332, 'Comida rápida'),
    indirecta('Heymei', 41.38659, 2.11266, 'Comida rápida'),
    indirecta('Campus Pedralbes', 41.38653, 2.11269, 'Comida rápida'),
    indirecta('Vending', 41.38639, 2.11265, 'Máquinas expendedoras'),
  ] as Competidor[],
  competenciaFuente: { fuente: 'observado' as Fuente, nota: OSM },
  riesgos: [
    { id: 'competidor', riesgo: 'Que otro vendedor de churros se instale en el campus', respuesta: 'Somos especialistas y pedimos exclusividad a la UB.', fuente: 'proyecto' as Fuente },
    { id: 'colas', riesgo: 'Colas en hora punta', respuesta: 'Una persona fríe y otra cobra, la masa va preparada y se puede pedir por Instagram.', escenario: 'mucha-afluencia' as EscenarioId, fuente: 'proyecto' as Fuente },
    { id: 'lluvia', riesgo: 'Lluvia', respuesta: 'Toldo y oferta de "día de lluvia".', escenario: 'lluvia' as EscenarioId, fuente: 'proyecto' as Fuente },
    { id: 'calor', riesgo: 'Calor', respuesta: 'Carta de temporada.', escenario: 'calor' as EscenarioId, fuente: 'proyecto' as Fuente },
    { id: 'socio', riesgo: 'Que falte un socio', respuesta: 'Turnos y calendario compartido.', fuente: 'proyecto' as Fuente },
    { id: 'gluten', riesgo: 'Contaminación con gluten', respuesta: 'Freidora y utensilios exclusivos; posible sello de la Associació Celíacs de Catalunya.', fuente: 'proyecto' as Fuente },
    { id: 'gas', riesgo: 'Seguridad del gas (butano)', respuesta: 'La churrería entrevistada no usa butano por seguridad. Lo mantenemos (pasar a eléctrico exigiría un generador mucho mayor o la luz de la facultad) con estas medidas: bombona fuera del remolque y protegida, instalación revisada por un instalador autorizado, ventilación y detector de gas, y seguro que cubra el gas. Falta confirmar que la UB permite butano en el recinto.', coste: { valor: 'pendiente', fuente: 'por-verificar', nota: 'informe §9: coste pendiente' } as Dato<string>, fuente: 'proyecto' as Fuente },
    { id: 'aprendizaje', riesgo: 'Aprender a hacer churros', respuesta: 'Según la entrevista se tarda al menos 3 meses en aprender, y las masas son lo más difícil. Nos formamos en verano para abrir en septiembre ya entrenados: el lanzamiento no puede coincidir con el aprendizaje (prueba "Lanzamiento" con la casilla de aprendizaje marcada).', escenario: 'lanzamiento' as EscenarioId, coste: { valor: 'pendiente', fuente: 'por-verificar', nota: 'informe §9: coste pendiente' } as Dato<string>, fuente: 'proyecto' as Fuente },
    { id: 'costes', riesgo: 'Que suban el gas o el aceite', respuesta: 'Sliders de butano y food cost en el panel "qué pasaría si…".', fuente: 'supuesto' as Fuente },
  ] as { id: string; riesgo: string; respuesta: string; escenario?: EscenarioId; coste?: Dato<string>; fuente: Fuente }[],
  marketing: {
    redes: { texto: 'Instagram y TikTok.', fuente: 'proyecto' as Fuente },
    campanas: [
      'Churro gratis por seguir la cuenta en el lanzamiento.',
      'Tarjeta de sellos "Acciones Xurronomía" (10 sellos = "dividendo").',
      'Kit de exámenes.',
      '−20 % la última media hora del día (18:30–19:00).',
    ],
    fueraDeRedes: [
      'Remolque rotulado y pizarra',
      'Vasos con QR',
      'Carteles',
      'Vales en la bienvenida de septiembre',
      'Google Maps',
      'Estudiantes embajadores',
    ],
    xrn: {
      nombre: 'Cotización del día (XRN)',
      dip: d(0.1, 'supuesto', 'descuento en el relleno del día cuando XRN baja; el informe dice −10 %'),
      texto: 'No se calcula con las ventas reales (un "▼" rojo es mala publicidad y da información a la competencia), sino con los votos en stories al relleno del día (en la web, votos simulados). Cuando baja aparece "XRN en mínimos: compra en el dip" con −10 % en el relleno del día, así que un día flojo se convierte en una promoción.',
      fuente: 'proyecto' as Fuente,
    },
    indice: {
      nombre: 'Índice Xurronomía',
      texto: 'Versión de broma del Índice Big Mac, contada en churros: "con lo que cuesta un café en [competidor], te llevas X churros". Usa solo precios observados con fecha y sin hablar mal de nadie; hasta tenerlos, aparece "pendiente".',
      fuente: 'proyecto' as Fuente,
    },
  },
  equipo: {
    nombre: 'Xurronomía',
    eslogan: 'La mejor inversión entre clase y clase',
    socios: 5,
    personasPorTurno: 2,
    texto: '5 socios, todos con certificado de manipulador. 2 personas por turno según el horario de clases; en exámenes cubre quien no tenga examen. Los socios no tienen sueldo fijo y se reparten el beneficio.',
    calendario: 'Todo el curso, de septiembre a junio (unos 20 días al mes); en verano, ferias y fiestas mayores. Abierto de lunes a viernes de 8:00 a 12:30 (desayuno y cambio de clase de mediodía) y de 16:00 a 19:00 (merienda): 7,5 horas al día.',
    fuente: 'proyecto' as Fuente,
  },
};
