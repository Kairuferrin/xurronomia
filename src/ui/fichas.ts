import { DATOS } from '../datos/datos';
import type { Fuente } from '../datos/tipos';
import { eurHoraSocio, gastosFijosMes, margenPorVenta, planActual } from '../economia/modelo';
import { fmtEur, fmtNum, fmtPct } from '../formato';
import { capacidadHora, type Puesto } from '../sim/capacidad';
import { xurro, type ObjetoId } from '../estado/store';

export interface Fila { etiqueta: string; valor: string; fuente?: Fuente; nota?: string }
export interface Contenido { titulo: string; filas: Fila[]; texto?: string }

const N = DATOS.negocio;
const C = DATOS.capacidad;
const NOMBRE_PUESTO: Record<Puesto, string> = { freir: 'freír', cobrar: 'cobrar', emplatar: 'emplatar', apoyo: 'apoyo' };

const sumar = (xs: { dato: { valor: number } }[]) => xs.reduce((a, p) => a + p.dato.valor, 0);

export const fichas: Record<ObjetoId, () => Contenido> = {
  freidora: () => {
    const { equipo, aprendizaje } = xurro();
    const cap = capacidadHora(equipo, { aprendizaje });
    return {
      titulo: 'Freidora',
      filas: [
        { etiqueta: 'Precio', valor: fmtEur(N.fogon.valor), fuente: N.fogon.fuente, nota: N.fogon.nota },
        { etiqueta: 'Churros por carga', valor: fmtNum(C.churrosPorCarga.valor), fuente: C.churrosPorCarga.fuente, nota: C.churrosPorCarga.nota },
        { etiqueta: 'Minutos por carga', valor: fmtNum(C.minPorCarga.valor), fuente: C.minPorCarga.fuente, nota: C.minPorCarga.nota },
        { etiqueta: 'Capacidad de la freidora', valor: `${fmtNum(cap.freidoraHora)} raciones/h`, fuente: 'derivado', nota: 'carga y minutos de la entrevista; churros por ración y sin gluten, supuestos' },
        { etiqueta: 'Cuello de botella ahora', valor: cap.cuello === 'freidora' ? 'la freidora' : 'cobrar y emplatar', fuente: 'derivado' },
      ],
      texto: 'Según la entrevista, con una cambrera de 1 kg salen 20–30 churros y cada carga tarda 5 min. Con una sola freidora para churros normales (la sin gluten no se puede compartir), la freidora es el cuello de botella: poner más gente a cobrar no sube la capacidad. La churrería entrevistada pone a dos personas friendo en hora punta. Ojo: ellos trabajan todo eléctrico y no usan butano; el plan usa fogón de butano.',
    };
  },
  'freidora-sg': () => ({
    titulo: 'Freidora sin gluten',
    filas: [
      { etiqueta: 'Precio', valor: fmtEur(N.freidoraSG.valor), fuente: N.freidoraSG.fuente, nota: N.freidoraSG.nota },
      { etiqueta: 'Ventas sin gluten', valor: fmtPct(C.pctSinGluten.valor), fuente: C.pctSinGluten.fuente, nota: C.pctSinGluten.nota },
    ],
    texto: 'Freidora y utensilios exclusivos, posible sello de la Associació Celíacs de Catalunya. Riesgo: contaminación cruzada si se mezclan utensilios o aceite.',
  }),
  pizarra: () => {
    const filas: Fila[] = DATOS.carta.productos.map((p) => ({
      etiqueta: `${p.nombre} (${fmtEur(p.precio.valor, 2)}) · margen`,
      valor: fmtEur(margenPorVenta(p.precio.valor), 2),
      fuente: 'derivado',
      nota: p.nota,
    }));
    const ref = 1 + N.iva.valor;
    filas.push(
      { etiqueta: 'IVA incluido en el precio', valor: fmtPct(N.iva.valor), fuente: N.iva.fuente, nota: `precio sin IVA = precio ÷ ${fmtNum(ref, 2)}` },
      { etiqueta: 'Food cost (sobre precio sin IVA)', valor: fmtPct(N.foodCost.valor), fuente: N.foodCost.fuente, nota: N.foodCost.nota },
      { etiqueta: 'Envase por venta', valor: fmtEur(N.envase.valor, 2), fuente: N.envase.fuente },
      { etiqueta: 'Datáfono por venta', valor: fmtEur(N.datafono.valor, 2), fuente: N.datafono.fuente },
    );
    return { titulo: 'Pizarra: la carta', filas, texto: `${DATOS.carta.notaSinGluten} ${DATOS.carta.notaDescuentoUB} La cotización del día (XRN) también aparece aquí.` };
  },
  caja: () => ({
    titulo: 'Caja y datáfono',
    filas: [
      { etiqueta: 'Descuento carnet UB', valor: fmtPct(N.descuentoUB.valor), fuente: N.descuentoUB.fuente, nota: N.descuentoUB.nota },
      { etiqueta: 'Coste del datáfono por venta', valor: fmtEur(N.datafono.valor, 2), fuente: N.datafono.fuente },
      { etiqueta: 'Sellos para el "dividendo"', valor: fmtNum(N.sellosDividendo.valor), fuente: N.sellosDividendo.fuente },
    ],
    texto: `Tarjeta de sellos "Acciones Xurronomía": ${fmtNum(N.sellosDividendo.valor)} sellos = "dividendo".`,
  }),
  remolque: () => ({
    titulo: 'Remolque: inversión',
    filas: [
      ...DATOS.inversion.partidas.map((p) => ({ etiqueta: p.nombre, valor: fmtEur(p.dato.valor), fuente: p.dato.fuente, nota: p.dato.nota })),
      { etiqueta: 'Total', valor: fmtEur(sumar(DATOS.inversion.partidas)), fuente: 'derivado' as Fuente },
    ],
    texto: `Inversor: aporta ≈${fmtEur(N.inversionInversor.valor)} a cambio del ${fmtPct(N.partInversor.valor)}.`,
  }),
  bombona: () => ({
    titulo: 'Bombona y generador: gastos fijos',
    filas: [
      ...DATOS.gastosFijos.partidas.map((p) => ({ etiqueta: p.nombre, valor: `${fmtEur(p.dato.valor)}/mes`, fuente: p.dato.fuente, nota: p.dato.nota })),
      { etiqueta: 'Total', valor: fmtEur(gastosFijosMes()), fuente: 'derivado' as Fuente },
    ],
    texto: `${fmtNum(N.diasMes.valor)} días de apertura al mes, de septiembre a junio.`,
  }),
  equipo: () => {
    const st = xurro();
    const { equipo } = st;
    const { esc, plan } = planActual(st);
    const eurH = eurHoraSocio(plan.socioMes, equipo.length);
    return {
      titulo: 'Equipo',
      filas: [
        ...equipo.map((p, i) => ({
          etiqueta: `Persona ${i + 1}`,
          valor: p.map((x) => NOMBRE_PUESTO[x]).join(' + '),
        })),
        { etiqueta: `€/hora por socio (${esc.nombre})`, valor: `${fmtEur(eurH, 2)}/h`, fuente: 'derivado' },
      ],
      texto: DATOS.equipo.texto,
    };
  },
  'vaso-qr': () => ({
    titulo: 'Vaso con QR',
    filas: [
      { etiqueta: 'Redes', valor: DATOS.marketing.redes.texto, fuente: DATOS.marketing.redes.fuente },
      { etiqueta: 'Pedidos anticipados', valor: 'por Instagram', fuente: 'proyecto', nota: 'la masa va preparada y se evitan colas' },
      { etiqueta: DATOS.marketing.indice.nombre, valor: 'pendiente', fuente: 'por-verificar', nota: 'faltan precios observados' },
    ],
    texto: DATOS.marketing.indice.texto,
  }),
  toldo: () => ({
    titulo: 'Toldo: día de lluvia',
    filas: [
      { etiqueta: 'Coste del chocolate regalado', valor: fmtEur(DATOS.lluvia.costeChocolate.valor, 2), fuente: DATOS.lluvia.costeChocolate.fuente, nota: DATOS.lluvia.costeChocolate.nota },
      { etiqueta: 'Coste del vaso', valor: fmtEur(DATOS.lluvia.costeVaso.valor, 2), fuente: DATOS.lluvia.costeVaso.fuente },
    ],
    texto: 'Con lluvia se despliega el toldo y se ofrece un vaso de chocolate gratis con cada ración. No cambia el precio, pero sí el margen. Se anuncia en stories.',
  }),
  'bar-facultad': () => {
    const bar = DATOS.competidores[0];
    return {
      titulo: 'Bar de la facultad',
      filas: [
        { etiqueta: 'Tipo', valor: 'competidor principal', fuente: DATOS.competenciaFuente.fuente, nota: DATOS.competenciaFuente.nota },
        { etiqueta: 'Qué vende', valor: bar.vende },
        { etiqueta: 'Precio', valor: bar.precio?.valor ?? 'pendiente', fuente: bar.precio?.fuente ?? 'por-verificar', nota: bar.precio?.nota },
      ],
      texto: `${bar.nombre}: la alternativa más cercana para un desayuno o una merienda.`,
    };
  },
};
