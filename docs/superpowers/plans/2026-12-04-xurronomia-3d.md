# Xurronomía 3D: plan de construcción

> **Para agentes:** SUB-SKILL OBLIGATORIA: usar superpowers:subagent-driven-development (recomendado) o superpowers:executing-plans para ejecutar este plan tarea a tarea. Los pasos usan casillas (`- [ ]`) para el seguimiento.

**Objetivo:** construir una web estática con una maqueta 3D interactiva del food truck Xurronomía. Incluye una simulación de un día de venta (clientes, cola, capacidad, escenarios) y paneles económicos conectados en directo.

**Arquitectura:** toda la lógica (datos, economía y simulación) va en TypeScript puro y testeado, sin dependencias de React ni de three.js. Un store `zustand` avanza el reloj y guarda el estado. La escena (react-three-fiber) y la interfaz (React) solo leen el store y le envían acciones. Todos los datos están en un único archivo editable, `src/datos/datos.ts`, y cada valor lleva su etiqueta de origen.

**Tecnologías:** Vite 6 + React 18 + TypeScript · `three`, `@react-three/fiber` 8, `@react-three/drei` 9 · `zustand` 5 · `leaflet` + `react-leaflet` 4 · Vitest + @testing-library/react + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-04-xurronomia-3d-design.md` (leerla antes de cada tarea; las referencias del tipo §7.3 apuntan a sus secciones).

## Restricciones globales

- Todo el texto visible en **español**. Formato numérico español con separador de miles siempre visible: `4.740 €`, `2,13 €` (usar `fmtEur`/`fmtNum` de la Tarea 1; no usar `toFixed` ni `toLocaleString` sueltos).
- Ningún número de negocio escrito a mano en componentes: todo sale de `DATOS` o de las funciones de `economia/` y `sim/`.
- Cada cifra que se muestra lleva su etiqueta de origen (`<Etiqueta fuente=…/>`). Las etiquetas `supuesto` y `por-verificar` deben verse claramente.
- Web estática: sin backend. `vite.config.ts` con `base: './'`, para que `dist/` funcione en cualquier hosting estático.
- Sin descargar recursos externos (modelos, texturas): toda la geometría se genera en código (low-poly). Los únicos recursos remotos son las teselas de OpenStreetMap del mapa, con atribución visible.
- Estilo "maqueta estilizada": paleta de marca marrón churro `#7a3e1d`, crema `#f4e3c3`, rojo `#c0392b` con rayas blancas, chocolate `#5a2d14`; suelo `#c9c3b6`; edificios `#d9d2c4`.
- Debe funcionar en móvil (ancho de 375 px): paneles plegables y controles táctiles (OrbitControls ya los soporta).
- Recursos 3D y bundle: `dist/` de menos de 10 MB.
- No se aplica el −5 % UB sobre el ticket: el ticket de 3,20 € ya lo incluye (§6.5, §7.3).
- Git: el repositorio se inicializa en la Tarea 1. `.gitignore` incluye `node_modules`, `dist`, `.superpowers`.

## Puntos de revisión

1. **Cambiar escenario o equipo con el reloj en marcha** → la simulación se reinicia limpia a las 7:30, sin agentes "fantasma" del escenario anterior. Test en la Tarea 4.
2. **Pestaña en segundo plano o velocidad ×20** → un `dt` real grande no se salta eventos ni rompe el reloj (`dt` limitado a 0,25 s reales por tick) y el minuto nunca pasa de 1170. Test en la Tarea 4.
3. **Fin del día (19:30)** → el reloj se para, se muestra el resumen plan vs. simulación, y al pulsar play se reinicia el día. Test en la Tarea 4.
4. **Sliders extremos** (0 raciones/día, ticket mínimo) → beneficio negativo bien formateado y "no recupera la inversión" en lugar de `Infinity`/`NaN`. Test en la Tarea 6.
5. **Navegador sin WebGL** → mensaje claro y acceso a todas las secciones de lectura (la web sigue siendo útil sin el 3D). Test en la Tarea 5.

---

## Estructura de archivos

```
package.json, vite.config.ts, tsconfig.json, index.html, .gitignore, README.md
src/
  main.tsx, App.tsx, estilos.css
  datos/tipos.ts            tipos Fuente, Dato, EscenarioDef, Competidor…
  datos/datos.ts            DATOS: TODOS los valores con su fuente (único archivo a editar tras la entrevista)
  formato.ts                fmtEur, fmtNum, fmtPct, fmtHora
  economia/modelo.ts        fórmulas del plan (§7.3)
  sim/rng.ts                PRNG con semilla
  sim/demanda.ts            curva por escenario y llegadas en oleadas
  sim/capacidad.ts          equipo → capacidad por hora
  sim/motor.ts              simulación del día (cola, abandono, ventas)
  estado/store.ts           zustand: reloj, escenario, equipo, selección, sección, overrides
  ui/Etiqueta.tsx, ui/BarraSuperior.tsx, ui/PanelEscenario.tsx, ui/PanelDirecto.tsx,
  ui/PanelQueSiPasaria.tsx, ui/ResumenDia.tsx, ui/Ficha.tsx, ui/fichas.ts,
  ui/Seccion.tsx, ui/secciones/{Carta,Numeros,Ubicacion,Competencia,Marketing,Riesgos,Equipo,Fuentes}.tsx
  escena/Escena.tsx, escena/webgl.ts, escena/Plaza.tsx, escena/Edificios.tsx, escena/Remolque.tsx,
  escena/Sol.tsx, escena/Personas.tsx, escena/rutas.ts, escena/Clima.tsx, escena/MarketingEscena.tsx,
  escena/Hotspots.tsx, escena/CamaraIntro.tsx
  mapa/MapaIntro.tsx, mapa/distancia.ts
tests/  (espejo de src/: economia/, sim/, estado/, ui/, mapa/, formato.test.ts, datos.test.ts)
```

---

### Tarea 1: Proyecto, datos y modelo económico

**Archivos:**
- Crear: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.gitignore`, `src/main.tsx`, `src/App.tsx` (placeholder "Xurronomía"), `src/datos/tipos.ts`, `src/datos/datos.ts`, `src/formato.ts`, `src/economia/modelo.ts`
- Tests: `tests/formato.test.ts`, `tests/datos.test.ts`, `tests/economia/modelo.test.ts`

**Interfaces:**
- Produce:
  - `type Fuente = 'proyecto'|'derivado'|'supuesto'|'entrevista'|'medido'|'observado'|'por-verificar'`
  - `interface Dato<T = number> { valor: T; fuente: Fuente; nota?: string }`
  - `type EscenarioId = 'normal'|'muy-flojo'|'poca-gente'|'mucha-afluencia'|'lluvia'|'calor'|'examenes'|'lanzamiento'`
  - `interface EscenarioDef { id: EscenarioId; nombre: string; racionesDia: Dato; razon: string; clima: 'sol'|'lluvia'|'calor'; transeuntesHora: number; regalos: number; extraCosteVenta: number; cartaEspecial?: 'temporada'|'kit-examenes'; semilla: number }`
  - `interface Competidor { nombre: string; tipo: 'directa'|'indirecta'; categoria: string; lat: number; lon: number; vende: string; precio?: Dato<string> }`
  - `DATOS` (forma en el paso 3)
  - `fmtEur(n: number, decimales?: 0|2): string`, `fmtNum(n: number, decimales?: number): string`, `fmtPct(n: number): string`, `fmtHora(minuto: number): string`
  - `margenPorVenta(precioCobradoConIva: number, precioListaConIva?: number): number`
  - `gastosFijosMes(): number`, `puntoEquilibrio(margen: number): number`
  - `interface PlanMensual { ventasMes: number; margenMes: number; beneficio: number; inversorMes: number; socioMes: number; mesesRecuperacionInversor: number|null; mesesGenerarInversion: number|null }`
  - `planMensual(racionesDia: number, margen: number): PlanMensual`
  - `eurHoraSocio(socioMes: number, personasPorTurno: number): number`

- [ ] **Paso 1: Crear el proyecto Vite.** `npm create vite@latest . -- --template react-ts` (en la carpeta del proyecto, sin borrar `docs/`). Instalar: `npm i three @react-three/fiber@8 @react-three/drei@9 zustand leaflet react-leaflet@4` y `npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @types/three @types/leaflet`. Añadir `"test": "vitest run"` en `package.json`, `base: './'` y `test: { environment: 'jsdom', setupFiles: ['tests/setup.ts'] }` en `vite.config.ts` (`tests/setup.ts` importa `@testing-library/jest-dom/vitest`). Hacer `git init` y crear `.gitignore`.

- [ ] **Paso 2: Escribir los tests que fallan**

```ts
// tests/formato.test.ts
expect(fmtEur(4740)).toBe('4.740 €');
expect(fmtEur(2.129, 2)).toBe('2,13 €');
expect(fmtEur(-370.5)).toBe('−371 €');          // signo menos tipográfico U+2212
expect(fmtNum(6478)).toBe('6.478');
expect(fmtPct(0.023)).toBe('2,3 %');
expect(fmtHora(450)).toBe('07:30'); expect(fmtHora(1170)).toBe('19:30');

// tests/economia/modelo.test.ts
expect(margenPorVenta(3.20)).toBeCloseTo(2.129, 3);
expect(margenPorVenta(3.20 * 0.8, 3.20)).toBeCloseTo(1.547, 3);   // −20 %: food cost fijo en €
expect(margenPorVenta(1.40)).toBeCloseTo(0.818, 3);               // media ración
expect(margenPorVenta(6.50)).toBeCloseTo(4.527, 3);               // pack 18
expect(gastosFijosMes()).toBeCloseTo(1647.2, 2);
expect(puntoEquilibrio(margenPorVenta(3.20))).toBe(39);
const p = planMensual(150, margenPorVenta(3.20));
expect(p.beneficio).toBeCloseTo(4739.3, 0);
expect(p.inversorMes).toBeCloseTo(947.9, 0);
expect(p.socioMes).toBeCloseTo(758.3, 0);
expect(p.mesesRecuperacionInversor!).toBeCloseTo(20.0, 1);
expect(p.mesesGenerarInversion!).toBeCloseTo(4.0, 1);
expect(planMensual(30, margenPorVenta(3.20)).beneficio).toBeCloseTo(-370.5, 0);
expect(planMensual(0, margenPorVenta(3.20)).mesesRecuperacionInversor).toBeNull();
expect(eurHoraSocio(758.3, 2)).toBeCloseTo(15.8, 1);
expect(eurHoraSocio(758.3, 3)).toBeCloseTo(10.53, 1);

// tests/datos.test.ts
// recorre DATOS recursivamente: todo objeto con clave `valor` tiene `fuente` válida
// la suma de DATOS.inversion.partidas = 19036 (fuente 'proyecto'); 8 escenarios; curvaHoraria suma 150
```

- [ ] **Paso 3: Ejecutar** `npm test`. Esperado: FALLA (módulos inexistentes).

- [ ] **Paso 4: Implementar `tipos.ts`, `formato.ts` y `datos.ts`.** `formato.ts` usa `Intl.NumberFormat('es-ES', { useGrouping: 'always' })` y sustituye `-` por `−`. `DATOS` contiene, con exactamente estos valores y fuentes (copiados de la spec §7 y del Anexo A):
  - `negocio`: diasMes 20 (proyecto), ticketMedio 3,20 (supuesto, "incluye el −5 % UB; informe §3"), iva 0,10, foodCost 0,20 (supuesto, "Qamarero 20–28 % cafeterías"), envase 0,15, datafono 0,05, inversionInversor 19000, partInversor 0,20, socios 5, horasAperturaDia 6, refMercadoRacionesDia "200–400" (proyecto, El Español).
  - `inversion.partidas`: Vehículo 10585 ("remolque nuevo 3,5 × 2 × 2 m, Wallapop"), Maquinaria 4056 ("fogón 640 € y dosificadora 597 € de un TFG de la Univ. de Zaragoza 2017; freidora sin gluten 640 € supuesto; generador Pramac P3000i"), Stock inicial 400, Marca 500, Trámites 200, Colchón 2 meses 3295.
  - `gastosFijos.partidas`: Canon UB 400 (supuesto, "referencia: licencia de vía pública de un churrero, El Español"), Autónomos 443,20 (5 × 88,64), Seguros 83, Butano 390 (supuesto: 1 bombona/día; precio de la bombona 19,50 € con fuente Demócrata), Gasolina del generador 211, Gestoría 60, Limpieza 60.
  - `carta`: media ración 1,40 (3 churros) · ración 2,50 (6) · ración + chocolate 3,50 (6) · churro relleno 1,50 (1, "frío en primavera") · pack 6,50 (18) · nota sin gluten mismo precio · nota −5 % UB · `kitExamenes` 4,50 (supuesto, propuesta; sueltos 5,00; enero y junio).
  - `escenarios` (racionesDia, fuente, clima, transeuntesHora, regalos, extraCosteVenta, cartaEspecial, semilla 1…8): normal 150 proyecto sol 120 · muy-flojo 30 supuesto sol 50 · poca-gente 50 supuesto sol 70 · mucha-afluencia 220 supuesto sol 200 · lluvia 90 supuesto lluvia 60 extraCosteVenta 0,28 · calor 100 supuesto calor 90 temporada · examenes 120 supuesto sol 100 kit-examenes · lanzamiento 200 supuesto sol 180 regalos 150. `razon` = el texto de la tabla §7.4 de la spec.
  - `curvaHoraria`: horas [8,9,10,16,17,18], valores [35,25,15,30,25,20] (supuesto).
  - `oleadas`: minutoInicio 0, duracionMin 15, fraccion 0,6 (supuesto, "cambios de clase; horario real pendiente").
  - `horario`: abre [[480,660],[960,1140]], diaInicio 450, diaFin 1170.
  - `descuentoFinal`: pct 0,20, ventanas [[630,660],[1110,1140]] (proyecto: campaña; solo se aplica en la simulación).
  - `lluvia`: costeChocolate 0,18 (derivado), costeVaso 0,10 (supuesto) → suman el extraCosteVenta 0,28.
  - `lanzamiento`: regalos 150, costeRegalo 0,10 (0,08 derivado + 0,02 supuesto), ventanas [[600,660],[1080,1140]].
  - `capacidad` (todos supuesto, "pendiente de entrevista"): churrosPorCarga 24, minPorCarga 3, churrosPorRacion 6, segCobrar 30, segEmplatar 20, factorApoyo 0,8, maxDentro 3, umbralAbandono 10, factorAprendizaje 1,5, pctSinGluten 0,05, segEntregaRegalo 10.
  - `facultad`: estudiantes 6478 (por-verificar, "Wikipedia 2026"); ubicacion lat 41.3855, lon 2.1138.
  - `competidores` (OpenStreetMap, 4/12/2026; precio `pendiente`): directa: Cafetería Facultat d'Economia 690 (41.38549, 2.11382), Paul (41.38699, 2.11253), Macxi Pa (41.3872, 2.11305), Dunkin' (41.38564, 2.11823), ETSABar (41.3843, 2.11356), Bar de Física i Química (41.38446, 2.11683), Bar de Biologia (41.38509, 2.11905), Bar de la FIB (41.38942, 2.11324), Bar de Farmàcia (41.38474, 2.1217); indirecta: Condis (41.38647, 2.11339), Badul-a-que (41.38739, 2.11375), Alimentació Pons (41.38678, 2.11258), Frankfurt Pedralbes (41.38705, 2.11262), Al Taglio BCN (41.38719, 2.11297), Honest Food (41.38727, 2.11332), Heymei (41.38659, 2.11266), Campus Pedralbes (41.38653, 2.11269), Vending (41.38639, 2.11265).
  - `riesgos` (7, Anexo A, con `escenario?: EscenarioId` enlazado: colas→mucha-afluencia, lluvia→lluvia, calor→calor), `marketing` (redes, campañas, fuera de redes, XRN, índice; Anexo A), `equipo` (Anexo A).

- [ ] **Paso 5: Implementar `economia/modelo.ts`.** `margenPorVenta`: `cobrado/(1+iva) − foodCost·lista/(1+iva) − envase − datafono`. `puntoEquilibrio`: `ceil(gastosFijosMes()/(diasMes·margen))`. `planMensual`: ventasMes = r·20; reparto inversor 20 %, socio = 80 % / 5. Los meses de recuperación y de generar la inversión son `null` si el beneficio ≤ 0. `eurHoraSocio`: `socioMes / (horasAperturaDia·diasMes·personas/socios)`.

- [ ] **Paso 6: Ejecutar** `npm test`. Esperado: PASA todo.

- [ ] **Paso 7: Commit** `git add -A && git commit -m "feat: proyecto, datos con fuentes y modelo económico"`

---

### Tarea 2: Demanda y llegadas

**Archivos:** crear `src/sim/rng.ts`, `src/sim/demanda.ts` · test `tests/sim/demanda.test.ts`

**Interfaces:**
- Consume: `DATOS`, `EscenarioDef`.
- Produce: `mulberry32(semilla: number): () => number`; `curvaEscenario(esc: EscenarioDef): number[]` (6 enteros); `interface Llegada { id: number; minuto: number; tipo: 'cliente'|'regalo'; sinGluten: boolean }`; `generarLlegadas(esc: EscenarioDef, semilla?: number): Llegada[]` (ordenadas por minuto).

- [ ] **Paso 1: Tests que fallan**

```ts
expect(curvaEscenario(esc('normal'))).toEqual([35,25,15,30,25,20]);
expect(curvaEscenario(esc('mucha-afluencia')).reduce(sum)).toBe(220);   // reparto proporcional con mayor resto
expect(curvaEscenario(esc('muy-flojo')).reduce(sum)).toBe(30);
const ll = generarLlegadas(esc('normal'));
expect(ll.filter(l => l.tipo === 'cliente')).toHaveLength(150);
expect(ll.every(l => abierto(l.minuto))).toBe(true);                     // dentro de [480,660) o [960,1140)
const h8 = ll.filter(l => l.minuto >= 480 && l.minuto < 540);
expect(h8.filter(l => l.minuto < 495).length).toBe(21);                  // round(35 · 0,6) en la oleada
expect(generarLlegadas(esc('normal'))).toEqual(ll);                      // determinista
const lz = generarLlegadas(esc('lanzamiento'));
expect(lz.filter(l => l.tipo === 'regalo')).toHaveLength(150);
expect(lz.filter(l => l.tipo === 'regalo').every(l => (l.minuto>=600&&l.minuto<660)||(l.minuto>=1080&&l.minuto<1140))).toBe(true);
```

- [ ] **Paso 2: Ejecutar** `npm test -- demanda`. Esperado: FALLA.
- [ ] **Paso 3: Implementar.** Por cada hora: `round(n·fraccion)` llegadas uniformes en `[h·60+minutoInicio, +duracionMin)` y el resto uniformes en la hora. `sinGluten` = rng() < 0,05. Los regalos se reparten a partes iguales entre las dos ventanas. Ids consecutivos.
- [ ] **Paso 4: Ejecutar.** Esperado: PASA.
- [ ] **Paso 5: Commit** `feat: curva de demanda y llegadas en oleadas`

---

### Tarea 3: Capacidad y motor de simulación

**Archivos:** crear `src/sim/capacidad.ts`, `src/sim/motor.ts` · tests `tests/sim/capacidad.test.ts`, `tests/sim/motor.test.ts`

**Interfaces:**
- Consume: `generarLlegadas`, `Llegada`, `margenPorVenta`, `DATOS`.
- Produce:
  - `type Puesto = 'freir'|'cobrar'|'emplatar'|'apoyo'`; `type Equipo = Puesto[][]` (un array por persona)
  - `equipoPorDefecto(n: 1|2|3|4): Equipo` → 1: `[['freir','cobrar','emplatar']]`; 2: `[['freir'],['cobrar','emplatar']]`; 3: `[['freir'],['cobrar'],['emplatar']]`; 4: el de 3 + `[['apoyo']]`
  - `validarEquipo(e: Equipo): string|null` (error en español o null)
  - `interface Capacidad { freidoraHora: number; atencionHora: number; totalHora: number; cuello: 'freidora'|'atencion' }`
  - `capacidadHora(e: Equipo, opts?: { aprendizaje?: boolean }): Capacidad`
  - `interface EventoSim { tipo: 'llega'|'abandona'|'empieza'|'atendido'; id: number; minuto: number; regalo: boolean }`
  - `interface EstadoSim { minuto: number; cola: number[]; atendiendo: number|null; vendidas: number; regalados: number; perdidas: number; ingresos: number; margen: number; colaMax: number }`
  - `interface Simulacion { avanzar(hastaMinuto: number): EventoSim[]; estado(): EstadoSim; capacidad: Capacidad; esperadas: number }`
  - `crearSimulacion(esc: EscenarioDef, equipo: Equipo, opts?: { aprendizaje?: boolean }): Simulacion`
  - `simularDia(esc, equipo, opts?): EstadoSim`

- [ ] **Paso 1: Tests que fallan**

```ts
// capacidad
const c2 = capacidadHora(equipoPorDefecto(2));
expect(c2.atencionHora).toBeCloseTo(72, 1);           // 3600 / (30+20)
expect(c2.freidoraHora).toBeCloseTo(84.2, 1);         // 24/3·60/6 / 0,95
expect(c2.totalHora).toBeCloseTo(72, 1); expect(c2.cuello).toBe('atencion');
const c1 = capacidadHora(equipoPorDefecto(1));
expect(c1.freidoraHora).toBeCloseTo(42.1, 1); expect(c1.cuello).toBe('freidora');
expect(capacidadHora(equipoPorDefecto(3)).totalHora).toBeCloseTo(84.2, 1);
expect(capacidadHora(equipoPorDefecto(4)).atencionHora).toBeCloseTo(150, 0);  // 30·0,8 = 24 s
expect(capacidadHora(equipoPorDefecto(2), { aprendizaje: true }).totalHora).toBeCloseTo(48, 1);
expect(validarEquipo([['freir'],['cobrar'],['emplatar'],['cobrar']])).toMatch(/fuera/);  // la 4.ª persona solo puede hacer apoyo
expect(validarEquipo([['cobrar','emplatar']])).toMatch(/freír/);

// motor
const n = simularDia(esc('normal'), equipoPorDefecto(2));
expect(n.vendidas).toBe(150); expect(n.perdidas).toBe(0);
expect(n.margen).toBeLessThan(150 * 2.129); expect(n.margen).toBeGreaterThan(150 * 1.547);
expect(simularDia(esc('normal'), equipoPorDefecto(2))).toEqual(n);                     // determinista
const m = simularDia(esc('mucha-afluencia'), equipoPorDefecto(2));
expect(m.perdidas).toBeGreaterThan(0); expect(m.vendidas + m.perdidas).toBe(220);
expect(m.colaMax).toBeGreaterThanOrEqual(10);
expect(simularDia(esc('muy-flojo'), equipoPorDefecto(2)).vendidas).toBe(30);
const lz = simularDia(esc('lanzamiento'), equipoPorDefecto(2));
expect(lz.regalados).toBeGreaterThan(0); expect(lz.regalados).toBeLessThanOrEqual(150); expect(lz.vendidas + lz.perdidas).toBe(200);
const ll = simularDia(esc('lluvia'), equipoPorDefecto(2));   // margen por venta fuera de ventana = 2,129 − 0,28
expect(ll.margen / ll.vendidas).toBeLessThan(1.85);
const s = crearSimulacion(esc('normal'), equipoPorDefecto(2));
const ev = s.avanzar(495);
expect(ev.some(e => e.tipo === 'llega')).toBe(true); expect(s.estado().minuto).toBe(495);
expect(s.avanzar(490)).toEqual([]);                                                     // no retrocede
```

- [ ] **Paso 2: Ejecutar** `npm test -- sim`. Esperado: FALLA.
- [ ] **Paso 3: Implementar `capacidad.ts`.** Freidora: `churrosPorCarga/minPorCarga·60/churrosPorRacion/(1−pctSinGluten)` (la freidora sin gluten absorbe ese 5 %), ×0,5 si quien fríe también tiene otro puesto, y 0 si nadie fríe. Atención: por persona con cobrar/emplatar, segundos = suma de sus puestos × (`factorApoyo` si hay alguien en apoyo); la tasa es el mínimo de `3600/seg` entre personas (trabajan en cadena). Con aprendizaje, todos los tiempos (incluido `minPorCarga`) se multiplican por 1,5. `totalHora = min`.
- [ ] **Paso 4: Implementar `motor.ts`.** Cola FIFO de un solo servidor. Tiempo de servicio = `60/totalHora` min (regalo: un tercio de eso). Al llegar alguien: si `cola.length ≥ umbralAbandono` → `abandona` y `perdidas++` (también para regalos, sin contar como venta perdida). Al terminar un servicio: venta con precio cobrado `ticket·(1−0,20)` si el minuto cae en una ventana de `descuentoFinal`, si no `ticket`; `margen += margenPorVenta(cobrado, ticket) − esc.extraCosteVenta`; regalo: `regalados++`, `margen −= costeRegalo`. Después del cierre no llegan clientes nuevos, pero la cola se sigue atendiendo. `avanzar` procesa eventos en orden de minuto hasta `min(hastaMinuto, 1170)` y devuelve los generados.
- [ ] **Paso 5: Ejecutar.** Esperado: PASA. Si `mucha-afluencia` no llega a `colaMax ≥ 10`, revisar el reparto de oleadas, no los tests.
- [ ] **Paso 6: Commit** `feat: capacidad por puestos y motor de simulación`

---

### Tarea 4: Store y reloj

**Archivos:** crear `src/estado/store.ts` · test `tests/estado/store.test.ts`

**Interfaces:**
- Consume: `crearSimulacion`, `equipoPorDefecto`, `Equipo`, `EscenarioId`, `EventoSim`, `EstadoSim`.
- Produce: `useXurro` (hook zustand) y `xurro` (`useXurro.getState` para tests) con:
  - Estado: `escenarioId`, `equipo: Equipo`, `aprendizaje: boolean`, `velocidad: 0|1|5|20` (minutos simulados por segundo real; 0 = pausa; valor inicial 5), `minuto`, `snapshot: EstadoSim`, `eventos: EventoSim[]` (los del último tick), `finDia: boolean`, `seleccion: ObjetoId|null`, `seccion: SeccionId|null`, `introVista: boolean`, `planRaciones: number|null`, `planTicket: number|null`
  - `type ObjetoId = 'freidora'|'freidora-sg'|'pizarra'|'caja'|'remolque'|'bombona'|'equipo'|'vaso-qr'|'toldo'|'bar-facultad'`
  - `type SeccionId = 'carta'|'numeros'|'ubicacion'|'competencia'|'marketing'|'riesgos'|'equipo'|'fuentes'`
  - Acciones: `setEscenario(id)`, `setEquipo(e)`, `setAprendizaje(b)`, `setVelocidad(v)`, `tick(dtSegReal)`, `saltarA(minuto)`, `reiniciarDia()`, `seleccionar(id|null)`, `abrirSeccion(id|null)`, `terminarIntro()`, `setPlan({ raciones?, ticket? })`
  - `estaAbierto(minuto: number): boolean`
  - Una sola instancia `Simulacion` vive en un cierre del store, no en el estado serializable.

- [ ] **Paso 1: Tests que fallan**

```ts
xurro().reiniciarDia(); expect(xurro().minuto).toBe(450);
xurro().setVelocidad(1); xurro().tick(0.25); expect(xurro().minuto).toBeCloseTo(450.25);
xurro().setVelocidad(20); xurro().tick(30);   expect(xurro().minuto).toBeCloseTo(455.25);  // dt limitado a 0,25 s
xurro().saltarA(1200); expect(xurro().minuto).toBe(1170); expect(xurro().finDia).toBe(true);
xurro().tick(0.25); expect(xurro().minuto).toBe(1170);                                       // parado al final
xurro().saltarA(480); expect(xurro().minuto).toBe(480); expect(xurro().finDia).toBe(false); // atrás = recrear sim y avanzar
xurro().saltarA(600); xurro().setEscenario('lluvia');
expect(xurro().minuto).toBe(450); expect(xurro().snapshot.vendidas).toBe(0); expect(xurro().eventos).toEqual([]);
xurro().saltarA(600); xurro().setEquipo(equipoPorDefecto(3)); expect(xurro().minuto).toBe(450);
expect(estaAbierto(700)).toBe(false); expect(estaAbierto(480)).toBe(true); expect(estaAbierto(1140)).toBe(false);
xurro().saltarA(1170); xurro().setVelocidad(5); // con finDia, setVelocidad>0 reinicia el día
expect(xurro().minuto).toBe(450);
```

- [ ] **Paso 2: Ejecutar** `npm test -- store`. Esperado: FALLA.
- [ ] **Paso 3: Implementar** con `create` de zustand. `tick` limita `dt` a 0,25 s, avanza `velocidad·dt` minutos y guarda `eventos` y `snapshot`. Al llegar a 1170 pone `finDia = true` y la velocidad pasa a 0 internamente, recordando la última para el "play".
- [ ] **Paso 4: Ejecutar.** Esperado: PASA.
- [ ] **Paso 5: Commit** `feat: store con reloj y simulación`

---

### Tarea 5: Estructura de la interfaz (barra, paneles, etiqueta, sin WebGL)

**Archivos:** crear `src/ui/Etiqueta.tsx`, `src/ui/BarraSuperior.tsx`, `src/ui/PanelEscenario.tsx`, `src/ui/PanelDirecto.tsx`, `src/ui/ResumenDia.tsx`, `src/ui/Seccion.tsx`, `src/escena/webgl.ts`, `src/escena/Escena.tsx` (de momento un `<Canvas>` con un plano), `src/estilos.css`; modificar `src/App.tsx` · tests `tests/ui/paneles.test.tsx`

**Interfaces:**
- Consume: store (Tarea 4), `DATOS`, `fmt*`, `planMensual`, `puntoEquilibrio`, `margenPorVenta`.
- Produce: `<Etiqueta fuente={Fuente} nota?={string}/>` (chip con color por fuente; `supuesto` en ámbar y `por-verificar` en rojo suave; el `title` contiene la nota); `<Seccion id={SeccionId} titulo={string}>` (panel lateral/modal con cerrar, en móvil a pantalla completa); `soportaWebGL(): boolean`.

- [ ] **Paso 1: Tests que fallan**

```tsx
render(<Etiqueta fuente="supuesto" nota="pendiente de entrevista" />);
expect(screen.getByText('supuesto')).toHaveAttribute('title', 'pendiente de entrevista');

render(<PanelEscenario />);   // 8 botones con los nombres de DATOS.escenarios + "Hora punta"
await user.click(screen.getByRole('button', { name: 'Lluvia' })); expect(xurro().escenarioId).toBe('lluvia');
await user.click(screen.getByRole('button', { name: /Hora punta/ })); expect(xurro().minuto).toBe(480);
await user.click(screen.getByRole('button', { name: '16:00' }));       expect(xurro().minuto).toBe(960);

xurro().saltarA(1170); render(<PanelDirecto />);
expect(screen.getByTestId('vendidas')).toHaveTextContent('150');   // escenario normal
expect(screen.getByText(/equilibrio/i)).toBeInTheDocument();  // barra con 39

xurro().saltarA(1170); render(<ResumenDia />);                // plan vs. simulación
expect(screen.getByTestId('resumen-plan')).toHaveTextContent('150'); expect(screen.getByTestId('resumen-sim')).toHaveTextContent('150');

vi.spyOn(webgl, 'soportaWebGL').mockReturnValue(false); render(<App />);
expect(screen.getByText(/no puede mostrar el 3D/)).toBeInTheDocument();
expect(screen.getByRole('button', { name: 'Números' })).toBeInTheDocument();
```

- [ ] **Paso 2: Ejecutar** `npm test -- paneles`. Esperado: FALLA.
- [ ] **Paso 3: Implementar.** Distribución según el boceto aprobado (`.superpowers/brainstorm/*/content/experiencia.html`): canvas a pantalla completa, barra superior oscura con la marca en `#f4c27a`, secciones y reloj `fmtHora` + día ("Martes"). Panel de escenario a la izquierda (escenarios, pausa/×1/×5/×20, ir a 8:00 y 16:00, "Hora punta" = escenario actual + saltar a 480, selector de personas 1–4 + casilla "primeras semanas (aprendizaje)"). Panel "Hoy, en directo" a la derecha: vendidas, ingresos, margen acumulado, barra hacia 39 y hacia el objetivo del escenario, cola actual, ventas perdidas, capacidad/h y cuello de botella, y aviso "−20 % activo" durante las ventanas. `ResumenDia` aparece con `finDia`. `App` monta el bucle `requestAnimationFrame` → `tick(dt)`. A menos de 768 px los paneles se pliegan en un cajón inferior con pestañas. Si `soportaWebGL()` es falso: mensaje "Tu navegador no puede mostrar el 3D" y la barra de secciones sigue operativa.
- [ ] **Paso 4: Ejecutar.** Esperado: PASA. Verificar a mano: `npm run dev`, abrir en el navegador y comprobar que el reloj avanza y los paneles se actualizan; repetir con el viewport en modo móvil.
- [ ] **Paso 5: Commit** `feat: estructura de interfaz y paneles en directo`

---

### Tarea 6: Panel "qué pasaría si…" y sección Números

**Archivos:** crear `src/ui/PanelQueSiPasaria.tsx`, `src/ui/secciones/Numeros.tsx` · test `tests/ui/numeros.test.tsx`

**Interfaces:** consume `planMensual`, `puntoEquilibrio`, `margenPorVenta`, `eurHoraSocio`, `capacidadHora`, `setPlan`, `DATOS`.

- [ ] **Paso 1: Tests que fallan**

```tsx
render(<PanelQueSiPasaria />);
expect(screen.getByTestId('equilibrio')).toHaveTextContent('39');
expect(screen.getByTestId('beneficio')).toHaveTextContent('4.739 €');
fireEvent.change(screen.getByLabelText('Raciones al día'), { target: { value: '30' } });
expect(screen.getByTestId('beneficio')).toHaveTextContent('−371 €');
fireEvent.change(screen.getByLabelText('Raciones al día'), { target: { value: '0' } });
expect(screen.getByTestId('recuperacion')).toHaveTextContent('No recupera la inversión');
fireEvent.change(screen.getByLabelText('Raciones al día'), { target: { value: '450' } });
expect(screen.getByText(/con este equipo, el máximo es 432/i)).toBeInTheDocument();   // 72/h · 6 h
fireEvent.change(screen.getByLabelText('Ticket medio'), { target: { value: '3' } });
expect(screen.getByTestId('margen')).toHaveTextContent('1,98 €');
render(<Numeros />);
expect(screen.getByText(/19\.036 €/)).toBeInTheDocument();
expect(screen.getByText(/no es lo que tarda el inversor/i)).toBeInTheDocument();
expect(screen.getByText(/2,3 %/)).toBeInTheDocument();   // penetración con 6.478 estudiantes
```

- [ ] **Paso 2: Ejecutar.** Esperado: FALLA.
- [ ] **Paso 3: Implementar.** Sliders: raciones al día (0–450, valor inicial = escenario actual), ticket medio (2,50–4,00, paso 0,05), personas por turno (1–4; usa `setEquipo(equipoPorDefecto(n))`), food cost (15–30 %), canon UB (0–800). Los dos últimos son overrides locales del panel que recalculan el margen y los gastos fijos. Resultados con `data-testid`: margen, equilibrio, beneficio, inversor, socio, recuperacion ("≈ 20 meses lectivos (≈ 2,0 cursos)"), generar, eurHora. Nota fija: "El −20 % de la última media hora no está incluido en el plan: es una campaña para vender lo que sobra y cuesta unos 200 €/mes (ver simulación)". `Numeros`: tablas de inversión y gastos fijos con `Etiqueta` por fila, cálculo del margen paso a paso, punto de equilibrio, reparto, aviso de "4 meses ≠ recuperación del inversor", referencia de 200–400 raciones/día de El Español y penetración `150/6478` (por-verificar). Integra el panel.
- [ ] **Paso 4: Ejecutar.** Esperado: PASA.
- [ ] **Paso 5: Commit** `feat: panel qué pasaría si y sección Números`

---

### Tarea 7: Escena 3D base (plaza, edificios, remolque, sol, cámara)

**Archivos:** crear `src/escena/Plaza.tsx`, `src/escena/Edificios.tsx`, `src/escena/Remolque.tsx`, `src/escena/Sol.tsx`; completar `src/escena/Escena.tsx`.

**Interfaces:**
- Consume: `useXurro` (minuto, escenarioId, estaAbierto).
- Produce: unidades en metros, origen en el centro del remolque, eje +Z hacia la cola. Exportar desde `Remolque.tsx` `PUNTOS = { ventanilla: Vector3; freidora: Vector3; freidoraSG: Vector3; pizarra: Vector3; caja: Vector3; bombona: Vector3; toldo: Vector3; personal: Vector3[] }`, y desde `Edificios.tsx` `PUNTO_BAR: Vector3` (entrada del bar de la facultad). Las Tareas 8–10 los usan.

- [ ] **Paso 1: Implementar.**
  - Plaza de ~60 × 40 m, suelo `#c9c3b6`, caminos, 4 bancos y 6 árboles low-poly.
  - Edificios 690 (x ≈ −24) y 696 (x ≈ +24): bloques de 3–4 plantas con ventanas en rejilla, rótulo con el número y, en el 690, el letrero "Bar" en la planta baja (`PUNTO_BAR`).
  - Remolque de 3,5 × 2 × 2 m sobre ruedas: carrocería crema con borde marrón, ventanilla de servicio abierta en +Z, toldo de rayas rojas y blancas, rótulo "XURRONOMÍA" (drei `<Text>`), persiana que baja cuando `!estaAbierto(minuto)`, interior visible con dos freidoras (una marcada "Sin gluten"), caja/datáfono, pizarra exterior y bombona + generador detrás.
  - `Sol`: `directionalLight` con sombras, cuya posición sigue un arco de 7:30 a 19:30 (por la tarde, luz más cálida) + `hemisphereLight`; cielo con `<Sky>` de drei.
  - Cámara: `OrbitControls` con `minDistance` 6, `maxDistance` 45 y `maxPolarAngle` < π/2.
  - `<Canvas shadows dpr={[1, 2]}>` y `<AdaptiveDpr>`.
- [ ] **Paso 2: Verificar.** `npm run build` sin errores. `npm run dev`, abrir el navegador, hacer captura a las 8:00 y a las 13:00 (persiana bajada) y comprobar que se reconocen el remolque, el toldo, el rótulo, los dos edificios con su número y el letrero "Bar". Repetir en modo móvil (375 × 812) y comprobar que los FPS son fluidos (sin tirones visibles al girar).
- [ ] **Paso 3: Commit** `feat: escena 3D base de la plaza y el remolque`

---

### Tarea 8: Personas (clientes, cola, transeúntes, equipo)

**Archivos:** crear `src/escena/rutas.ts`, `src/escena/Personas.tsx` · test `tests/escena/rutas.test.ts`

**Interfaces:**
- Consume: `eventos` y `snapshot` del store, `PUNTOS`, `DATOS.escenarios[].transeuntesHora`.
- Produce: `posicionCola(indice: number): [number, number, number]` (fila desde `PUNTOS.ventanilla` en +Z, 0,8 m entre personas, gira 90° a partir de la 8.ª); `rutaTranseunte(semilla: number): [number, number, number][]` (cruza la plaza de un edificio al otro o de un lado de la Diagonal al otro); `destinoTrasCompra(id: number): 'banco'|'marcha'`.

- [ ] **Paso 1: Tests que fallan**

```ts
expect(posicionCola(0)).toEqual([PUNTOS.ventanilla.x, 0, PUNTOS.ventanilla.z + 1.2]);
expect(posicionCola(1)[2] - posicionCola(0)[2]).toBeCloseTo(0.8);
expect(new Set(Array.from({ length: 15 }, (_, i) => posicionCola(i).join())).size).toBe(15);  // sin solaparse
expect(rutaTranseunte(3)).toEqual(rutaTranseunte(3));
```

- [ ] **Paso 2: Ejecutar.** Esperado: FALLA. **Paso 3: implementar `rutas.ts`.** **Paso 4: Ejecutar.** Esperado: PASA.
- [ ] **Paso 5: Implementar `Personas.tsx`.** Persona low-poly hecha en código: cápsula como cuerpo y esfera como cabeza, color de ropa aleatorio con semilla y mochila opcional. Animación al andar: balanceo vertical y oscilación. Usar `InstancedMesh` para cuerpos y cabezas (máximo 300 instancias). Ciclo de cada cliente a partir de los eventos: `llega` → camina desde un borde hasta `posicionCola(i)` · avanza cuando la cola se mueve · `atendido` → pasa por la ventanilla, lleva un cono de churros y va al banco o se marcha · `abandona` → mira la cola y se marcha con un icono "💨" breve. Transeúntes: `transeuntesHora` del escenario, a cualquier hora (también con la persiana bajada). Con lluvia, la mitad de los transeúntes llevan paraguas y los bancos quedan vacíos. Equipo: tantas figuras con delantal como personas haya en `PUNTOS.personal`; la 4.ª va fuera, junto a la cola. Interpolar posiciones en `useFrame` para que no haya saltos con la velocidad ×20.
- [ ] **Paso 6: Verificar.** Captura del escenario normal a las 8:05 (oleada: cola visible) y de mucha afluencia a las 8:10 (cola larga y alguien marchándose). Al cambiar de escenario a media mañana no deben quedar personas "congeladas" (punto de revisión 1).
- [ ] **Paso 7: Commit** `feat: personas, cola y transeúntes`

---

### Tarea 9: Clima y marketing en la escena

**Archivos:** crear `src/escena/Clima.tsx`, `src/escena/MarketingEscena.tsx`

**Interfaces:** consumen `escenarioId`, `minuto`, `PUNTOS`, `DATOS.descuentoFinal`, `DATOS.lanzamiento`.

- [ ] **Paso 1: Implementar.**
  - *Lluvia:* partículas (`Points`, ~2000) cayendo, cielo gris, suelo más oscuro y brillante, toldo extendido +1 m, y pizarra con "Día de lluvia: chocolate gratis con tu ración".
  - *Calor:* luz más intensa y cálida, y pizarra con "Carta de temporada: churro relleno frío 1,50 €".
  - *Exámenes:* pizarra con "Kit de exámenes 4,50 €".
  - *Marketing siempre visible:* 2 carteles en los caminos, vasos con QR en el mostrador y la "cotización XRN" en la pizarra (valor que se mueve con semilla; si baja, se lee "XRN en mínimos: compra en el dip −10 % relleno del día").
  - Durante las ventanas de `descuentoFinal`: cartel "−20 % última media hora".
  - *Lanzamiento:* una figura extra repartiendo vales junto a los caminos y, en las ventanas de regalo, un cartel "Churro gratis por seguirnos".
- [ ] **Paso 2: Verificar.** Capturas de lluvia a las 9:00, calor a las 17:00, normal a las 10:40 (cartel −20 %) y lanzamiento a las 10:15. Comprobar que la lluvia no hace bajar visiblemente los FPS en el modo móvil.
- [ ] **Paso 3: Commit** `feat: clima y marketing en la escena`

---

### Tarea 10: Objetos interactivos y fichas

**Archivos:** crear `src/escena/Hotspots.tsx`, `src/ui/fichas.ts`, `src/ui/Ficha.tsx` · test `tests/ui/fichas.test.tsx`

**Interfaces:**
- Consume: `ObjetoId`, `seleccionar`, `PUNTOS`, `PUNTO_BAR`, `DATOS`, `margenPorVenta`, `capacidadHora`, `gastosFijosMes`.
- Produce: `fichas: Record<ObjetoId, () => { titulo: string; filas: { etiqueta: string; valor: string; fuente?: Fuente; nota?: string }[]; texto?: string }>`.

- [ ] **Paso 1: Tests que fallan**

```tsx
expect(fichas['freidora-sg']().filas.some(f => f.valor === '640 €' && f.fuente === 'supuesto')).toBe(true);
expect(fichas.pizarra().filas.find(f => f.etiqueta.startsWith('Media ración'))!.valor).toMatch('0,82 €');
expect(fichas.remolque().filas.at(-1)!.valor).toBe('19.036 €');
expect(fichas.bombona().filas.at(-1)!.valor).toBe('1.647 €');
expect(fichas.toldo().texto).toMatch(/chocolate gratis/);
expect(fichas.freidora().filas.some(f => /pendiente de entrevista/.test(f.nota ?? ''))).toBe(true);
xurro().seleccionar('caja'); render(<Ficha />); expect(screen.getByText(/Acciones Xurronomía/)).toBeInTheDocument();
```

- [ ] **Paso 2: Ejecutar.** Esperado: FALLA.
- [ ] **Paso 3: Implementar `fichas.ts`** con el contenido de la tabla §6.3 de la spec. La pizarra incluye el margen de cada producto; la freidora, la capacidad y el cuello de botella actuales; el equipo, los puestos actuales y los €/h por socio; el bar de la facultad, que es el competidor principal y su precio "pendiente".
- [ ] **Paso 4: Implementar `Hotspots.tsx` y `Ficha.tsx`.** Esfera azul `#2e86de` pulsante con "+" sobre cada punto (el toldo solo con lluvia). Al hacer clic: `seleccionar(id)` y la cámara se acerca al objeto (lerp de 0,8 s de posición y objetivo). `Ficha`: tarjeta junto al objeto en escritorio y hoja inferior en móvil, con `Etiqueta` por fila; Esc o clic fuera la cierran y la cámara vuelve.
- [ ] **Paso 5: Ejecutar** `npm test`. Esperado: PASA. Verificar en el navegador que cada uno de los 10 objetos abre su ficha.
- [ ] **Paso 6: Commit** `feat: objetos interactivos y fichas`

---

### Tarea 11: Secciones de lectura

**Archivos:** crear `src/ui/secciones/{Carta,Ubicacion,Competencia,Marketing,Riesgos,Equipo,Fuentes}.tsx`, `src/mapa/distancia.ts` · test `tests/ui/secciones.test.tsx`

**Interfaces:**
- Consume: `DATOS`, `Seccion`, `Etiqueta`, `setEscenario`, `abrirSeccion`.
- Produce: `distanciaM(a: {lat:number;lon:number}, b: {lat:number;lon:number}): number` (haversine).

- [ ] **Paso 1: Tests que fallan**

```tsx
expect(distanciaM(DATOS.facultad.ubicacion, comp('Paul'))).toBeGreaterThan(150);
expect(distanciaM(DATOS.facultad.ubicacion, comp('Paul'))).toBeLessThan(250);
render(<Competencia />);
expect(screen.getAllByText('pendiente').length).toBeGreaterThan(0);              // sin precios inventados
expect(screen.getByText(/ninguna churrería/i)).toBeInTheDocument();
render(<Riesgos />); expect(screen.getAllByRole('listitem')).toHaveLength(7);
await user.click(screen.getByRole('button', { name: /Ver escenario: Lluvia/ })); expect(xurro().escenarioId).toBe('lluvia');
render(<Fuentes />); expect(screen.getByText(/OpenStreetMap/)).toBeInTheDocument();
expect(screen.queryByText(/crep/i)).toBeNull();                                  // en Riesgos y Competencia tampoco
```

- [ ] **Paso 2: Ejecutar.** Esperado: FALLA.
- [ ] **Paso 3: Implementar.**
  - *Carta:* productos con precio, margen y etiqueta, nota sin gluten, −5 % UB y kit de exámenes.
  - *Ubicación:* texto §7.6 (concesión UB, ordenanza), estudiantes y penetración.
  - *Competencia:* tabla con competidor, tipo, distancia `≈ N m en línea recta`, qué vende, precio (`pendiente`), diferenciación y el mensaje clave "no aparece ninguna churrería en ~800 m (pendiente de confirmar)". Más el Índice Xurronomía "con lo que cuesta un café en X, te llevas N churros", que muestra `pendiente` mientras no haya precio.
  - *Marketing:* redes, XRN, índice, campañas y fuera de redes.
  - *Riesgos:* los 7 riesgos con botón "Ver escenario" cuando lo tienen; el riesgo 1 en genérico ("otro vendedor de churros").
  - *Equipo:* 5 socios, turnos, exámenes y la reflexión de capacidad con €/h según el número de personas.
  - *Fuentes:* leyenda de etiquetas, lista de supuestos pendientes (§8 de la spec), créditos y atribución © OpenStreetMap.
- [ ] **Paso 4: Ejecutar.** Esperado: PASA.
- [ ] **Paso 5: Commit** `feat: secciones de lectura`

---

### Tarea 12: Mapa de entrada y transición a la escena

**Archivos:** crear `src/mapa/MapaIntro.tsx`, `src/escena/CamaraIntro.tsx`; modificar `src/App.tsx` · test `tests/mapa/intro.test.tsx`

**Interfaces:** consume `DATOS.competidores`, `DATOS.facultad.ubicacion`, `distanciaM`, `introVista`, `terminarIntro`.

- [ ] **Paso 1: Tests que fallan**

```tsx
render(<App />);                                               // primera visita: mapa visible
expect(screen.getByRole('button', { name: /Entrar en la churrería/ })).toBeInTheDocument();
await user.click(screen.getByRole('button', { name: /Saltar intro/ }));
expect(xurro().introVista).toBe(true);
// localStorage que lanza excepción → la app sigue funcionando
vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado') });
render(<App />); expect(screen.getByRole('button', { name: /Saltar intro/ })).toBeInTheDocument();
```

(En jsdom, `react-leaflet` se mockea con `vi.mock('react-leaflet', …)` para que solo pinte los hijos.)

- [ ] **Paso 2: Ejecutar.** Esperado: FALLA.
- [ ] **Paso 3: Implementar.**
  - `MapaIntro`: Leaflet a pantalla completa con teselas OSM y atribución. `flyTo` desde Barcelona (zoom 12) hasta la facultad (zoom 17) en unos 3 s. Chincheta de Xurronomía con la marca, chinchetas de competidores (directa en rojo, indirecta en gris) con popup de nombre, qué vende y distancia, y un texto "Entre los edificios 690 y 696 · dentro del recinto, con concesión UB".
  - Botones "Entrar en la churrería" y "Saltar intro". Guardar `introVista` en `localStorage` con try/catch. En la barra, "Ubicación" permite volver al mapa.
  - `CamaraIntro`: al entrar, la cámara baja desde (0, 120, 60) hasta la vista normal en 2,5 s con easing, y el fundido del mapa se solapa con el inicio.
- [ ] **Paso 4: Ejecutar** `npm test`. Esperado: PASA. Verificar en el navegador el recorrido completo mapa → escena en escritorio y en móvil.
- [ ] **Paso 5: Commit** `feat: mapa de entrada y transición`

---

### Tarea 13: Pulido final, build y documentación

**Archivos:** crear `README.md`; ajustes donde haga falta.

- [ ] **Paso 1:** `npm test` → todo PASA. `npm run build` → sin errores. `du -sh dist` → < 10 MB.
- [ ] **Paso 2:** Recorrido manual completo en el navegador, escritorio y móvil (375 × 812): los 8 escenarios + hora punta; velocidades ×1/×5/×20 hasta las 19:30 y resumen del día; cambio de equipo 1–4 y aprendizaje; los 10 objetos; las 8 secciones; el panel "qué pasaría si" en sus extremos; sin errores en la consola (`read_console_messages` con onlyErrors).
- [ ] **Paso 3:** `README.md` en español: cómo arrancar (`npm i`, `npm run dev`), cómo editar los datos (`src/datos/datos.ts`, cambiar `fuente` a `entrevista`/`medido`/`observado` al tener los datos), cómo publicar (subir `dist/` a GitHub Pages o Netlify; pendiente de la cuenta de Kairu).
- [ ] **Paso 4: Commit** `chore: pulido, build y README`
