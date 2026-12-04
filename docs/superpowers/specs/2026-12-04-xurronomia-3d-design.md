# Xurronomía 3D: diseño de la web interactiva

**Fecha:** 4 de diciembre de 2026 · **Autor del proyecto:** Kairu · **Estado:** aprobado por Kairu el 4/12/2026

## 1. Qué es y por qué

Xurronomía es el food truck de churros de un trabajo de grupo del Grado en Economía (Facultat d'Economia i Empresa, UB). El grupo ya tiene un informe de presupuesto y una presentación oral. **Esta web es un proyecto personal de Kairu**: el resto del grupo no participa ni la revisa.

La web es una **maqueta 3D interactiva y "viva"** del negocio. Quien la abre, sobre todo el profesor o un compañero con ojos de inversor, debe poder **imaginarse cómo funcionaría el negocio en la vida real**: dónde está, cómo llega la gente, cuándo se forma cola, cuánto se vende y cuánto se gana en distintas situaciones.

- **No es para la exposición oral.** Se comparte como enlace para que cada uno la mire con calma en casa. No hay límite de tiempo, y "cuanto más completa, mejor".
- **Éxito:** al cerrar la pestaña, quien la ha visto entiende el negocio (ubicación, carta, costes, capacidad, riesgos y rentabilidad) y percibe un nivel de detalle y rigor muy por encima de lo habitual en un trabajo de clase.

## 2. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
1. Mostrar en 3D el food truck en su sitio (entre los edificios 690 y 696), con gente pasando, comprando y haciendo cola.
2. Dejar que el visitante cambie la situación con botones (hora punta, mucha o poca gente, lluvia, calor, exámenes, lanzamiento) y vea en directo cómo cambian la escena y los números.
3. Dejar que haga clic en objetos (freidoras, carta, caja, remolque, bombona, equipo, vaso con QR, toldo) para ver la información económica que hay detrás de cada uno.
4. Permitir el "qué pasaría si…": cambiar raciones al día, ticket medio, personas por turno, etc., y ver beneficio, punto de equilibrio, reparto inversor/socios y plazo de recuperación.
5. Ser honesta con los datos: cada cifra lleva su origen (dato del proyecto, supuesto, entrevista, medido u observado).

**No-objetivos**
- No es una réplica fotorrealista ni exacta de los edificios: los edificios 690 y 696 son una aproximación estilizada.
- No incluye el food truck de crepes (es el proyecto ficticio de otro grupo).
- No tiene pedidos reales, cuentas de usuario, servidor ni base de datos. Es una web estática.
- No modela a cada socio como persona concreta: modela **puestos de trabajo** con su ritmo.
- No edita el informe ni las diapositivas del grupo (eso es una tarea aparte; ver §11).

**Anti-objetivos (sería un fracaso aunque funcione)**
- Presentar como hechos datos inventados.
- Una web pesada que no carga o va a tirones en un portátil normal o en un móvil.
- Números en la web que contradigan los del informe sin explicar por qué.

## 3. Restricciones

- **Idioma:** español.
- **Dispositivos:** pensada sobre todo para ordenador, pero tiene que funcionar en móvil (controles táctiles y paneles plegables).
- **Hosting:** estático y gratuito (ver §10).
- **Recursos de terceros:** solo con licencia libre (CC0 o equivalente), con los créditos en la web.
- **Rendimiento:** carga inicial razonable en una conexión doméstica; el objetivo orientativo es menos de ~10 MB de recursos 3D.
- **Datos:** todos en un único archivo de configuración editable, para que Kairu pueda actualizarlos tras la entrevista y el trabajo de campo (§8) sin tocar el código.

## 4. Enfoques considerados

| Enfoque | Ventajas | Inconvenientes | Decisión |
|---|---|---|---|
| **A · Three.js + React** (react-three-fiber) | La escena 3D y los paneles comparten el mismo estado. Muchas secciones, tablas y sliders son fáciles de hacer. Ligera y funciona en móvil. | Requiere organizar bien el estado y el rendimiento. | **Elegido por Kairu** |
| B · Three.js sin React | Más ligera. | Con tantos paneles y tablas, la interfaz a mano se vuelve frágil y lenta de cambiar. | Descartado |
| C · Unity o Godot exportado a web | Mejores herramientas para personajes y luces. | Decenas de MB, carga lenta, mal rendimiento en móvil y paneles de datos incómodos. | Descartado |
| Spline u otra herramienta 3D sin código | Bonito y rápido. | No permite una simulación con colas, capacidad y números en directo. | Descartado |

**Pila técnica (propuesta de Claude dentro del enfoque A):** Vite + React + TypeScript, `@react-three/fiber` y `@react-three/drei` para el 3D, un store ligero (por ejemplo `zustand`) para el estado de la simulación, y Leaflet (`react-leaflet`) con teselas de OpenStreetMap para el mapa 2D.

## 5. Estilo visual (decidido)

**Maqueta estilizada (low-poly):** formas sencillas, colores cálidos y luz de sol que se mueve con la hora del día, como una maqueta de arquitecto. La claridad importa más que el realismo: debe verse de un vistazo si hay cola, si llueve o si la persiana está bajada.

- **Hecho en código por Claude:** el remolque con la marca Xurronomía (rotulación, toldo de rayas, pizarra), los edificios 690 y 696, bancos, árboles y suelo de la plaza.
- **Personas:** personajes low-poly animados (andar, esperar, comer) de paquetes CC0, por ejemplo Quaternius o Kenney. Quien construya la web verifica la licencia concreta de cada paquete.
- **Paleta de marca:** marrón churro, crema y rojo con rayas blancas en el toldo (según el boceto aprobado). Quien construya la web puede ajustarla mientras se mantenga cálida y legible.

## 6. Experiencia del visitante

### 6.1 Entrada
1. Al abrir el enlace aparece un **mapa 2D** de Barcelona que hace zoom hasta Diagonal 690–696, con chinchetas de la competencia (§7.6).
2. Transición a la escena 3D: la cámara "baja" hasta la plaza entre el 690 y el 696. Quien construya la web elige cómo hacer la transición.
3. Se puede saltar la intro.

### 6.2 Pantalla principal (boceto aprobado)
- **Escena 3D a pantalla completa**, con la cámara orbitando (arrastrar, zoom, girar) y límites para que no se pierda.
- **Barra superior:** marca + accesos a las secciones (Escena · Carta · Números · Ubicación · Competencia · Marketing · Riesgos · Equipo · Fuentes y supuestos) + reloj de la simulación ("Martes 08:42").
- **Panel de escenario (izquierda):** botones de escenario, velocidad del tiempo, pausa/play/avance rápido y saltos a las 8:00 y a las 16:00.
- **Panel "Hoy, en directo" (derecha):** raciones vendidas, ingresos (IVA incluido), margen acumulado, barra hacia el punto de equilibrio y el objetivo, **cola actual y ventas perdidas**.
- **Fichas emergentes:** al hacer clic en un objeto, la cámara se acerca y se abre una ficha.
- En móvil, los paneles se pliegan en pestañas o en un cajón inferior.

### 6.3 Objetos interactivos
| Objeto | Ficha |
|---|---|
| Freidora normal | Precio, capacidad (pendiente §8), aceite y cuello de botella. |
| Freidora sin gluten | 640 €, freidora y utensilios exclusivos, posible sello de la Associació Celíacs de Catalunya, riesgo de contaminación cruzada. |
| Pizarra / carta | Precios con IVA y, para cada producto, el desglose: precio sin IVA (÷1,10), food cost (20 % del precio sin IVA), envase (0,15 €), datáfono (0,05 €) y margen resultante. Muestra la "cotización del día". |
| Caja / datáfono | Descuento UB del 5 %, tarjeta de sellos "Acciones Xurronomía" (10 sellos = "dividendo") y coste del datáfono. |
| Remolque | Inversión de ≈19.000 € desglosada (§7.1). |
| Bombona + generador | Gastos fijos mensuales (§7.2). |
| Personas del equipo | Puesto que ocupa cada una y cómo funcionan los turnos. |
| Vaso con QR | Instagram/TikTok, pedidos anticipados e Índice Xurronomía. |
| Toldo | Solo con lluvia: explica la respuesta al riesgo y la oferta de "día de lluvia". |

### 6.4 Simulación viva
- **Reloj:** el día simulado cubre al menos de 7:30 a 19:30. Abierto de 8:00 a 11:00 y de 16:00 a 19:00. Fuera de ese horario la persiana está bajada y pasa gente, pero no compra.
- **Luz:** el sol se mueve con la hora.
- **Clientes:** cada visitante es un agente que pasa por la plaza. Una parte decide comprar según la curva de demanda del escenario; los que compran hacen cola, son atendidos según la capacidad (§7.5) y se van comiendo o se sientan en los bancos. Si la cola supera el umbral de abandono, parte de la gente se va → **ventas perdidas**.
- **Escenarios** (§7.4): cambian la demanda, la cantidad de gente que pasa, el clima y los elementos de marketing visibles.
- **Marketing en escena:** carteles, vasos con QR, cartel de "−20 %" durante la última media hora de cada turno (10:30–11:00 y 18:30–19:00, aplicando el margen reducido), "cotización del día" en la pizarra y, en "Lanzamiento", alguien repartiendo vales y churros gratis.
- **Clima:** con lluvia hay partículas de lluvia, toldo desplegado, paraguas o menos gente y bancos vacíos. Con calor la luz es más intensa y la pizarra muestra la carta de temporada (churro relleno frío).

### 6.5 Panel "qué pasaría si…"
Sliders que recalculan todo al momento:
- Raciones al día (el escenario fija el valor inicial).
- No hay slider de "% con carnet UB": el ticket medio de 3,20 € **ya incluye** el descuento del 5 % (informe §3). Si se añadiera, se descontaría dos veces. Lo que se puede mover es el ticket medio.
- Personas por turno (1–4) y puesto de cada una.
- Opcional: precio medio, food cost y canon UB, porque son los supuestos más discutibles.

Resultados: margen por venta, punto de equilibrio, beneficio mensual "si todo el mes fuera así", parte del inversor (20 %), parte de cada socio (80 % ÷ 5), meses lectivos para que el inversor recupere los 19.000 € y **€/hora por socio** (§7.5).

## 7. Modelo económico y datos

Cada dato lleva una **etiqueta de origen**: `proyecto` (cifra del informe del grupo), `derivado` (cálculo a partir de cifras del proyecto), `supuesto` (valor de partida sin verificar), `entrevista` (de la churrería de temporada), `medido` (cronometrado por Kairu) u `observado` (precios recogidos en campo, con fecha). En la web, los `supuesto` se ven claramente marcados y se explican en "Fuentes y supuestos".

### 7.1 Inversión (`proyecto`): ≈19.000 €
Vehículo 10.585 · Maquinaria 4.056 (incluye freidora sin gluten de 640) · Stock inicial 400 · Marca 500 · Trámites 200 · Colchón de 2 meses 3.295.
Inversor: aporta ≈19.000 € a cambio del 20 %.

### 7.2 Gastos fijos (`proyecto`): ≈1.648 €/mes
Canon UB 400 (`supuesto`) · Autónomos 5 × 88,64 · Seguros 83 · Butano 390 (supone 1 bombona/día, `supuesto`) · Gasolina del generador 211 · Gestoría 60 · Limpieza 60. 20 días de apertura al mes, de septiembre a junio.

### 7.3 Margen por venta (`derivado`)
- Ticket medio 3,20 € IVA incl. (`supuesto` sin fuente, informe §3). **Ya tiene en cuenta que casi todos los clientes pagan con el −5 % UB**, así que el descuento no se vuelve a aplicar. → 2,91 € sin IVA (IVA 10 %).
- Costes variables: food cost del 20 % del precio sin IVA = 0,58 € (`supuesto` con fuente parcial: Qamarero da un 20–28 % para cafeterías, informe §6), envase 0,15 € por venta y datáfono 0,05 €.
- **Margen: 2,13 €** (`proyecto`). **Punto de equilibrio** = gastos fijos ÷ (20 × margen) = **39 raciones/día**. Las cifras del informe no cambian.
- El food cost se mantiene en euros cuando hay descuentos. Con el −20 %: 2,91 × 0,8 − 0,78 ≈ **1,55 €**.
- Una "ración" del modelo = una venta al ticket medio, como en el informe.
- **Margen por producto en la carta (`derivado`):** se aplica la misma fórmula a cada precio de la carta. Como los precios de la carta son sin descuento, la ficha indica que con el carnet UB se paga un 5 % menos.

Ejemplo con 150 raciones/día (`proyecto`, informe §8): beneficio ≈ 4.740 €/mes, inversor ≈ 950 €/mes (recupera en ≈20 meses lectivos ≈ 2 cursos), cada socio ≈ 760 €/mes, y el negocio genera los 19.000 € en ≈4 meses lectivos. Esto último no es lo que tarda el inversor en recuperar su dinero, y la web lo distingue.

Referencia de mercado (informe §8): churrerías reales venden 200–400 raciones/día (El Español), así que las 150 son una cifra prudente.
Mercado potencial: la facultad tiene 6.478 estudiantes (Wikipedia, 2026; `por verificar`). 150 raciones/día equivalen a ≈2,3 % de ellos al día: es una métrica útil para el inversor en la sección Ubicación.

### 7.4 Escenarios (todos `supuesto` salvo el día normal)
| Botón | Raciones/día | Razonamiento que se muestra |
|---|---|---|
| Día normal | 150 (`proyecto`) | Objetivo del plan. |
| Día muy flojo | 30 | **Por debajo del equilibrio (39):** el negocio pierde ≈370 €/mes si todo el mes fuera así. Un inversor necesita ver también el escenario malo. |
| Poca gente | 50 | Algo por encima del equilibrio: el peor caso que aún da beneficio. |
| Mucha afluencia | 220 | Eventos o bienvenida de septiembre; limitado por la capacidad. |
| Lluvia | 90 | Pasa menos gente y los bancos están mojados; toldo y oferta de "día de lluvia". |
| Calor | 100 | Menos ganas de frito; lo compensa en parte el churro relleno frío. |
| Exámenes | 120 | Menos clases, pero gente estudiando en la facultad; es el valor más incierto. |
| Lanzamiento | 200 + churros gratis | Campaña de "churro gratis por seguirnos"; los churros regalados cuestan solo food cost + envase. |

**Detalle de "Lanzamiento" (`supuesto`):** es un único día, no un mes. Las 200 raciones son **de pago**, y aparte se regalan 150 churros sueltos (1 por seguidor nuevo). Cada churro regalado cuesta ≈0,08 € de food cost (2,50 € ÷ 1,10 × 20 % ÷ 6) más 0,02 € de servilleta (`supuesto`): unos 15 € en total. Los regalos **solo se dan en las horas flojas (10–11 y 18–19)**, porque consumen capacidad de freidora y de caja, y el churro se canjea al día siguiente enseñando que se sigue la cuenta (así el seguidor no se va al momento). En lugar de "si todo el mes fuera así", este escenario muestra el **coste total de la campaña** y los seguidores conseguidos.

**Oferta "día de lluvia" (propuesta revisada, `supuesto`):** un vaso de chocolate gratis con cada ración. No cambia el precio, pero sí el coste: ≈0,18 € de food cost del chocolate (1,00 € de diferencia en la carta ÷ 1,10 × 20 %) más el vaso (coste `supuesto`). En el escenario Lluvia, el margen por venta baja en esa cantidad. Se anuncia en stories cuando llueve.

**Kit de exámenes (propuesta revisada):** ración + chocolate + churro relleno por 4,50 € (por separado, 5,00 €), solo en enero y junio. Aparece en la carta del escenario Exámenes.

**"Hora punta" no es un tipo de día:** salta el reloj a la hora de más demanda. Curva por horas del día normal (`supuesto`; lo ideal es ajustarla a los cambios de clase reales):

| 8–9 | 9–10 | 10–11 | 16–17 | 17–18 | 18–19 |
|---|---|---|---|---|---|
| 35 | 25 | 15 | 30 | 25 | 20 |

Los demás escenarios escalan esta misma curva de forma proporcional.

### 7.5 Capacidad y equipo (`supuesto`, pendiente de entrevista y medición)
Modelo por **puestos de trabajo**. El ritmo del sistema lo marca el puesto más lento.

| Puesto | Parámetro inicial |
|---|---|
| Freír | carga de ~24 churros cada ~3 min por freidora (≈80 raciones/h) |
| Cobrar / tomar pedido | ~30 s por cliente |
| Emplatar / chocolate | ~20 s por pedido |
| Apoyo (Instagram, cola, reposición) | reduce los tiempos de los otros puestos |

- **Valores por defecto (decisión de Claude):** 2 personas por turno (como en el plan del grupo), 1 freidora normal + 1 freidora sin gluten. La freidora sin gluten solo fríe pedidos sin gluten (porcentaje de pedidos sin gluten `supuesto`, por ejemplo 5 %) y no suma capacidad a los pedidos normales.
- **Llegadas en oleadas:** dentro de cada hora, la demanda se concentra en los cambios de clase (picos de unos 10–15 min; horario `supuesto` hasta conocer el real). Así, "Mucha afluencia" genera colas reales aunque la media por hora esté por debajo de la capacidad, que es lo que pasa en la realidad.
- Si una persona ocupa varios puestos, sus tiempos se suman (por ejemplo, con 2 personas, una fríe y la otra cobra y emplata: ~50 s ≈ 70 clientes/h).
- **Espacio:** caben como máximo 3 personas dentro del remolque; la 4.ª trabaja fuera (vales, cola, contenido). El límite de 3 es `supuesto`.
- **Abandono:** parámetro "longitud de cola a partir de la cual la gente se va" (valor inicial `supuesto` a decidir por quien construya, por ejemplo 10).
- **Curva de aprendizaje** (opcional): las primeras semanas los tiempos son más largos (factor `supuesto`).
- **€/hora por socio:** 120 h de apertura al mes × personas por turno ÷ 5 socios = horas por socio. Beneficio por socio ÷ horas = €/h. Con 2 personas: ≈48 h y ≈15,8 €/h; con 3: ≈72 h y ≈10,5 €/h (con 150 raciones/día).
- **Datos del informe para la capacidad (§4):** fogón de churrería 640 € y dosificadora 597 €, sacados del presupuesto de un TFG de la Universidad de Zaragoza (2017), sin modelo ni capacidad. Freidora sin gluten de 640 € (`supuesto`, mismo precio). Generador Pramac P3000i. Remolque nuevo de 3,5 × 2 × 2 m (anuncio de Wallapop) con agua, fregadero y campana. Las medidas confirman que tiene sentido un máximo de 2–3 personas dentro.
- **% de pedidos sin gluten:** no hay ningún dato. 5 % `supuesto`. No incluye las horas de preparación y limpieza.

### 7.5 bis · "Plan" frente a "simulación" (decisión de Claude)
Hay dos capas de números, siempre etiquetadas para que no se confundan:
- **Plan:** fórmulas de §7.3 aplicadas a las raciones/día del slider. Son las cifras del informe y las que aparecen en "Números". **No incluyen el −20 % de la última media hora** (decisión de Kairu): ese descuento se presenta como campaña para vender lo que sobra y solo se aplica en la simulación, con una nota que explica su efecto (≈17 raciones/día a 1,55 € en vez de 2,13 €, unos 200 €/mes menos en el día normal). Si el slider supera la capacidad máxima del equipo configurado, se avisa: "con este equipo, el máximo es X raciones/día".
- **Simulación ("Hoy, en directo"):** lo que venden de verdad los agentes en el día simulado, incluidas las ventas perdidas por cola. Las llegadas usan una semilla fija, así que el mismo escenario da siempre el mismo resultado. Con el día normal y la capacidad por defecto, la simulación debe quedar en 150 ± unas pocas raciones. Al final del día simulado se muestra la comparación "plan vs. simulación" y su explicación: la diferencia es precisamente lo que enseña la capacidad.

### 7.6 Ubicación y competencia
- **Sitio:** entre los edificios 690 y 696 de Av. Diagonal, dentro del recinto, con acuerdo o concesión de la UB (la ordenanza de Barcelona prohíbe la venta ambulante en la vía pública). Hay bancos y mucho paso de estudiantes.
- **Competencia en el mapa** (OpenStreetMap, consultado el 4/12/2026, distancias aproximadas):
  - **Directa** (algo dulce para desayunar o merendar): Cafetería de la Facultat d'Economia 690 (~70 m, competidor principal, que también aparece en la escena 3D como parte del edificio), Paul (~210 m), Macxi Pa (~200 m), Dunkin' (~310 m) y bares de otras facultades (ETSAB, Física i Química, Biologia, FIB, Farmàcia).
  - **Indirecta:** Condis, Badul-a-que, Alimentació Pons, Frankfurt Pedralbes, Al Taglio, Honest Food, Heymei, Campus Pedralbes y máquinas de vending.
  - **Mensaje clave:** no aparece ninguna churrería en unos 800 m (pendiente de confirmar en Google Maps).
- **Sección Competencia:** tabla comparativa de precios (café, bollería y la opción dulce más barata) rellenada con datos `observado` con fecha. Hasta tenerlos, se muestra "pendiente" y nunca precios inventados.

## 8. Datos pendientes (los aporta Kairu)
1. **Entrevista a la churrería de temporada** (lista de 20 preguntas ya preparada): capacidad, tiempos, personas por puesto, curva por horas, efecto de la lluvia y el calor, umbral de abandono, butano, permisos y canon. Es una churrería más grande y de Navidad, así que sus cifras se escalan a un remolque de 2–3 personas.
2. **Medición propia** con cronómetro (en casa o en la churrería en hora punta).
3. **Trabajo de campo de precios** de la competencia directa.
4. **Confirmar en Google Maps** que no hay ninguna churrería cerca.
5. Horario real de cierre de la facultad y horas de cambio de clase.

La web se construye con los valores `supuesto` y se actualizan en el archivo de datos cuando lleguen.

## 9. Secciones de lectura
Carta · Números (inversión, gastos fijos, margen, equilibrio, reparto, recuperación, con el panel "qué pasaría si…") · Ubicación (mapa, ordenanza, concesión) · Competencia · Marketing (redes, Índice Xurronomía, cotización del día, campañas y acciones fuera de redes) · Riesgos (los 7 riesgos del proyecto con su respuesta, enlazados al escenario correspondiente cuando lo hay) · Equipo (5 socios con certificado de manipulador, turnos, exámenes, reflexión sobre la capacidad) · **Fuentes y supuestos** (todas las etiquetas, créditos CC0 y atribución de OpenStreetMap).

## 10. Publicación
Hosting estático gratuito (GitHub Pages o Netlify) con un enlace público para compartir. Necesita una cuenta de Kairu: se decide al final.

## 11. Fuera de este proyecto
- El informe **no** hay que corregirlo por el descuento UB: el ticket de 3,20 € ya lo incluye.
- El informe no tiene análisis de competencia. Añadir una sección con la tabla de competidores es tarea aparte, del grupo o de Kairu en el otro chat.

## Anexo A · Contenido del proyecto (`proyecto`, del contexto que dio Kairu)

**Nombre y eslogan:** Xurronomía, "La mejor inversión entre clase y clase".

**Calendario y horario:** todo el curso, de septiembre a junio (unos 20 días al mes); en verano, ferias y fiestas mayores. Abierto de 8:00 a 11:00 (desayuno) y de 16:00 a 19:00 (merienda); cerrado a mediodía.

**Carta (IVA incl.):** media ración (3 churros) 1,40 € · ración (6) 2,50 € · ración + chocolate 3,50 € · churro relleno 1,50 € (fríos en primavera) · pack de 18 churros 6,50 € · churros sin gluten de freidora exclusiva al mismo precio · −5 % con el carnet UB · ticket medio supuesto 3,20 €.

**Equipo:** 5 socios, todos con certificado de manipulador. 2 personas por turno según el horario de clases; en exámenes cubre quien no tenga examen. Los socios no tienen sueldo fijo y se reparten el beneficio.

**Riesgos y respuestas:**
1. Que otro food truck venda churros → somos especialistas y pedimos exclusividad a la UB. *(En la web se habla de forma genérica, sin el truck de crepes.)*
2. Colas en hora punta → una persona fríe y otra cobra, la masa va preparada y se puede pedir por Instagram. → escenario Hora punta.
3. Lluvia → toldo y oferta de "día de lluvia". → escenario Lluvia.
4. Calor → carta de temporada. → escenario Calor.
5. Que falte un socio → turnos y calendario compartido. → slider de personas por turno.
6. Contaminación con gluten → freidora y utensilios exclusivos; posible sello de la Associació Celíacs de Catalunya.
7. Que suban el gas o el aceite. *(Propuesta de Claude: añadir los sliders de butano y food cost al "qué pasaría si…".)*

**Marketing:** Instagram y TikTok; "Índice Xurronomía" (versión de broma del Índice Big Mac) y "cotización del día" en stories. Campañas: churro gratis por seguir la cuenta en el lanzamiento, tarjeta de sellos "Acciones Xurronomía" (10 sellos = "dividendo"), kit de exámenes y −20 % la última media hora. Fuera de redes: remolque rotulado y pizarra, vasos con QR, carteles, vales en la bienvenida de septiembre, Google Maps y estudiantes embajadores.

**Conceptos de marketing (revisados):**
- *Cotización del día (XRN):* **no** se calcula con las ventas reales, porque un "▼" rojo es mala publicidad y además da información a la competencia. Se calcula con algo que no compromete, los votos en stories al relleno del día (en la web, votos simulados). Cuando baja, aparece "XRN en mínimos: compra en el dip" con −10 % en el relleno del día, así que un día flojo se convierte en una promoción.
- *Índice Xurronomía:* se cuenta en churros: "con lo que cuesta un café en [competidor], te llevas X churros". Usa solo precios `observado` con fecha y sin hablar mal de nadie; hasta tenerlos, aparece "pendiente". (Alternativa no elegida: comparar el precio de una ración en distintas ciudades, que es la versión más parecida al Índice Big Mac.)

## 12. Lo que se deja a quien construya
Estructura del código, transición mapa → 3D, controles de cámara, paquetes CC0 concretos, cómo hacer la simulación de agentes (siempre que respete §6.4 y §7), diseño de las fichas y secciones dentro del estilo aprobado, y comportamiento en móvil.
