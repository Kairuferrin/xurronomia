# Xurronomía · La historia (Godot) — diseño

**Estado:** aprobado por Kairu el 7/12/2026.
**Autor de las decisiones:** Kairu. Las que son propuesta de Claude están marcadas como *(propuesta)*.

## 1. Intención y el porqué

Xurronomía es un trabajo de clase (Grado en Economía, UB): un food truck de churros en la plaza entre los edificios 690 y 696 de la Facultat d'Economia i Empresa. Ya existe una web 3D (React + three.js) con una simulación de negocio muy completa, publicada en `kairuferrin.github.io/xurronomia`.

Kairu cambia el rumbo: los números ya están cerrados en el informe, y no hace falta afinarlos más. Ahora quiere **una experiencia muy visual que demuestre lo que es capaz de programar y diseñar**. El objetivo no es la dificultad técnica, porque el público no la va a entender, sino el **impacto**:
- que el profesor y la clase piensen «no puedo creer que mi compañero haya hecho esto»;
- que se le quede grabado al profesor, que valora la iniciativa y la implicación, para que en el futuro le tenga en cuenta para proyectos de clase o laborales.

Nadie le ha pedido esto: lo hace para aprender y para ir un paso más allá.

## 2. Para quién y cómo se usa
- **Uso principal: Kairu lo presenta en clase**, desde su propio Mac conectado al proyector, en un momento aparte de la presentación oral. Dura entre 5 y 10 minutos y está por acordar con el profesor. Lo maneja él o un voluntario; la clase mira.
- **Uso secundario: el profesor lo prueba en casa**, en ordenador, con la versión web.
- **La clase está poco implicada:** no tiene que ser un juego de grupo ni quitarle tiempo al profesor, y **no puede parecer poco serio**.

## 3. Qué es: una pequeña historia jugable en tercera persona
Ves y manejas a un estudiante (tu personaje) en la plaza de la facultad. **El entorno reacciona a ti y tú actúas sobre él.** La información del proyecto (precios, horario, sin gluten, idea de negocio y alguna cifra clave) **la cuentan los personajes en sus diálogos**, nunca en paneles.

**La secuencia que describió Kairu:**
1. **Llegas a la plaza.** Hay gente pasando y charlando, y puedes hablar con quien quieras.
2. **El gancho.** Tu personaje piensa en voz alta («tengo ganas de churros», «qué bien huele») y la pantalla te invita, de forma sutil, a acercarte al remolque.
3. **La cola.** Te pones el último. Alguien llega y te pregunta «¿eres el último?», y le contestas.
4. **El pedido.** En la ventanilla, el churrero te saluda, eliges de la carta, pagas y te dan los churros calientes.
5. **El final.** Tus amigos te esperan en el banco. Te sientas, coméis y charláis. Plano final del remolque al atardecer.

**Personalización** («que se comporte diferente según la persona»): en algunos diálogos eliges entre 2 o 3 respuestas, y los personajes reaccionan distinto. Las preguntas tipo «¿qué cliente eres?» (con prisa, ahorrador, capricho…) van **dentro** de los diálogos, no en un cuestionario aparte.

**Ejemplos de diálogos con datos del informe** *(propuesta; los datos son reales del proyecto)*:
- **El de la cola:** «Yo vengo a las 12:00, es cuando sale todo el mundo de clase».
- **El churrero:** «Los sin gluten van en una freidora aparte, con su propio aceite». Y al cobrar: «Con el carnet de la UB tienes un 5 %».
- **Un estudiante al pasar:** «Abren de 8:00 a 12:30 y de 16:00 a 19:00».
- **Los amigos en el banco:** «Con 40 raciones al día ya cubren gastos», «Media ración a 1,40 €, más barato que el café con bollería».

**Al terminar:** en el plano final aparece «Explorar Xurronomía», que abre en el navegador la web actual con la simulación y los números.

## 4. Objetivos, lo que no es y lo que sería un fracaso
**Objetivos**
- Que impresione **en los primeros 30 segundos**.
- Una historia de principio a fin que dure **unos 4–6 minutos** jugándola sin prisa, más lo que el presentador quiera explorar.
- Que se vea **semirrealista** en el Mac de Kairu.
- Que los datos del proyecto salgan con naturalidad en los diálogos.

**Lo que no es**
- No es un juego multijugador ni con móviles.
- No usa reconocimiento facial ni cámara. Esa idea quedó descartada.
- No tiene versión para móvil.
- No es un simulador de números: eso ya lo hace la web actual.
- No es un mundo abierto grande: es una sola plaza.

**Lo que sería un fracaso aunque funcione**
- Personajes con movimientos raros o «personas inquietantes». Por eso van estilizados.
- Que parezca un juego infantil o una broma.
- Que se cuelgue o vaya a tirones durante la presentación.
- Que tarde mucho en arrancar delante de la clase.
- Que el profesor no reconozca el proyecto de negocio detrás.

## 5. Restricciones
- **Motor:** Godot 4, la última versión estable en el momento de instalarlo. La instalación necesita el permiso de Kairu; se descarga de godotengine.org.
- **Versión principal:** aplicación para **macOS** con el renderizador **Forward+**, el de máxima calidad.
- **Versión secundaria:** **exportación web para ordenador**, con el renderizador **Compatibility**, en el mismo GitHub Pages bajo una subruta (por ejemplo `/historia/`). Se acepta que se vea peor y que tenga un aviso: «se ve mejor en la presentación». Debe exportarse **sin hilos** (single-threaded) porque GitHub Pages no permite configurar las cabeceras de aislamiento.
- **Controles:** teclado y ratón (WASD o flechas para moverse, ratón para la cámara, E o clic para interactuar). Opcionalmente, mando de consola. *(propuesta)*
- **Idioma:** castellano. Algún cartel o detalle en catalán, como en la facultad real. *(propuesta)*
- **Recursos de arte:** solo con licencia libre (CC0 o similar) y apuntados en un archivo de créditos. Nada de recrear juegos existentes: «tipo GTA» describe un nivel de acabado, no copiar su aspecto, personajes ni música.
- **Datos:** salen del informe y de la web actual (precios, horario, punto de equilibrio…), con las mismas cifras.
- **Repositorio:** el proyecto Godot vive en una carpeta nueva del mismo repositorio (por ejemplo `historia/`), que es público. Los recursos CC0 se pueden publicar.

## 6. Enfoques que se consideraron
1. **Añadirlo encima de la web React actual.** Descartado: la escena está pensada como simulador visto desde arriba, y meter un personaje en tercera persona obligaba a rehacer media escena.
2. **Una experiencia nueva en React y three.js, en el mismo proyecto.** Era la recomendación inicial de Claude, porque mantiene un solo enlace y funciona en el navegador.
3. **Un motor de videojuegos.** **Elegido por Kairu.** Con la condición de presentar desde su propio ordenador, desaparecen los inconvenientes del peso y los móviles, y se gana calidad gráfica y herramientas de personajes y animación.
   - Dentro del 3 se eligió **Godot frente a Unity**: es gratis y ligero, y sus escenas y scripts son de texto, así que Claude puede construir casi todo. Unity depende mucho de trabajar a mano en su editor y pide cuenta e instalación grande.

## 7. Lo que ya está decidido sobre el cómo
- Godot 4 con GDScript.
- Aplicación de Mac con Forward+ para presentar, y web con Compatibility como extra.
- Tercera persona: la cámara sigue al personaje por detrás. Opcionalmente, un plano corto para un detalle (por ejemplo, la freidora). *(propuesta)*
- **Estilo visual:** entorno semirrealista (materiales PBR con texturas reales, cielo HDRI de atardecer, niebla, sombras suaves, oclusión ambiental y algo de resplandor en las luces) con **personajes estilizados y buenas animaciones** (caminar, hablar, ponerse en la cola, sentarse y comer).
- **Paleta y marca:** las de la web y del logo elegido (chocolate `#5A2D14`, crema `#F4E3C3`, rojo `#C0392B`, dorado `#F4C27A`, monograma «X» de dos churros).
- **El remolque:** el diseño de la web actual (techo curvo, faldón chocolate, franja roja, toldo de rayas, rótulo XURRONOMÍA, guirnalda de bombillas), rehecho con más calidad.
- **El lugar:** la plaza entre el 690 y el 696, inspirada en la real (edificios, bancos, árboles, el bar de la facultad), sin pretender que sea una réplica exacta.

## 8. Lo que queda en manos de quien lo construya
- **Recursos CC0 concretos** (personajes, animaciones, texturas, HDRI, sonidos). Antes de descargar nada se le pasa a Kairu la lista, con fuente, licencia y peso, para que la apruebe.
- **Cómo funcionan por dentro** los diálogos, la cola y la gente que pasea, con tal de que se cumpla la secuencia de la sección 3.
- **Texto exacto de los diálogos**, dentro de lo indicado y con datos reales. Se le enseña a Kairu antes de darlo por cerrado.
- **Sonido:** ambiente de plaza, freidora, pasos y música suave *(propuesta: sin voces grabadas; los diálogos van en texto con un sonido corto al hablar)*.
- **Modo presentador** *(propuesta)*: teclas ocultas para reiniciar, saltar a un momento de la historia (por ejemplo, directamente a la cola) y ocultar la interfaz. Así Kairu controla el tiempo en clase.
- **Rendimiento:** 60 fps estables en el Mac de Kairu a la resolución del proyector.

## 9. Respuestas a la revisión del constructor
**Decidido por Kairu: animaciones de Mixamo.**
- Los paquetes CC0 casi nunca traen «sentarse» ni «comer». Por eso, las animaciones (caminar, estar de pie, hablar con gestos, esperar en la cola, sentarse, comer…) salen de **Mixamo** (Adobe), cuya licencia permite usarlas en proyectos, también públicos.
- **Las descarga Kairu con su cuenta de Adobe.** Quien construye le pasa una lista exacta: nombre de cada animación, ajustes (por ejemplo, «In Place» para caminar) y formato. Claude no entra en cuentas ajenas.
- Los personajes pueden ser CC0 estilizados o de Mixamo. Se unen con las animaciones en **Blender** (gratuito; se instala con el permiso de Kairu) o con el reajuste de esqueletos de Godot, lo que dé mejor resultado.
- En el archivo de créditos se anota la licencia de cada recurso (CC0 o Mixamo).

**Ya respondidas por el proyecto**
- **El código, los datos y la marca están en el repositorio** (`kairuferrin/xurronomia`).
  - **Carta, precios, horario y punto de equilibrio:** `src/datos/datos.ts`.
  - **Diseño del remolque:** `src/escena/Remolque.tsx` y `src/escena/rotulos.ts`.
  - **Logo:** `public/favicon.svg`.
  - **Cifras ya comprobadas:** `src/economia/modelo.ts`.
- **La carta del juego es la carta real:**

  | Producto | Precio |
  |---|---|
  | Media ración (3 churros) | 1,40 € |
  | Ración (6 churros) | 2,50 € |
  | Ración + chocolate | 3,50 € |
  | Churro relleno | 1,50 € |
  | Pack de 18 | 6,50 € |

  Además: sin gluten al mismo precio y −5 % con el carnet UB.
- **El ordenador de la presentación:** MacBook Air con chip **M4**, 16 GB de RAM y pantalla de 2560 × 1664, **sin ventilador**. El proyector no se conoce: se asume **1920 × 1080**.

**Decisiones que deja tomadas Claude (corregibles)**
- **El pago:** es una interacción corta. Eliges en la carta, eliges «tarjeta UB» o no (−5 %), pagas y el churrero entrega. Con animación sencilla y sonido de datáfono.
- **La gente de la plaza:**
  - **Con diálogo propio, 6 personajes:** el churrero, la persona de la cola, dos estudiantes que pasan y dos o tres amigos en el banco.
  - **De ambiente, 12–20 personas:** pasean, charlan en grupos y hacen cola, sin diálogo largo. Basta con una frase corta al acercarse.
- **Cuánto cambian las elecciones:** cambian la reacción y la frase siguiente, el pedido y la conversación del banco. **No hay finales distintos ni consecuencias de juego.** Así hay variedad sin multiplicar el guion.
- **La versión web:** tiene la historia completa, de principio a fin, con menos calidad (sombras y efectos reducidos). Se acepta que tarde más en cargar.
- **Presupuesto gráfico:** como el MacBook Air no tiene ventilador y baja el rendimiento si se calienta, habrá **dos niveles de calidad** («presentación» y «máxima»). Se evitan los efectos más caros (iluminación global dinámica) si no llegan a 60 fps durante 10 minutos seguidos.
