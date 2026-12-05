# Xurronomía

Web interactiva del proyecto de economía "Xurronomía, la mejor inversión entre clase y clase": una churrería ambulante (food truck) de churros junto a la facultad. Incluye un mapa de entrada, una escena 3D con clientes y clima, una simulación del día (8 escenarios, velocidades ×1/×5/×20 y resumen a las 19:30), un panel "qué pasaría si…" y secciones de lectura (Carta, Números, Ubicación, Competencia, Marketing, Riesgos, Equipo, Fuentes y supuestos).

Es una web estática: no necesita servidor ni base de datos.

## Cómo verla en tu ordenador

Necesitas tener [Node.js](https://nodejs.org) instalado. En una terminal, dentro de la carpeta del proyecto:

```
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173 en el navegador
```

Otros comandos útiles:

- `npm test`: comprueba que los cálculos siguen bien.
- `npm run build`: genera la versión final en la carpeta `dist/`.
- `npm run preview`: prueba esa versión final en local.

## Cómo editar los datos

Todos los números del proyecto están en un solo archivo: `src/datos/datos.ts`. Cada dato tiene tres partes:

```
d(150, 'supuesto', 'nota opcional')
```

Es decir, `valor`, `fuente` y una `nota`. Cuando tengas un dato real, cambia el valor y la fuente. Las fuentes posibles son:

- `entrevista`: te lo dijo la churrería de temporada.
- `medido`: lo mediste tú (cronómetro, conteo...).
- `observado`: lo viste en el campo (por ejemplo, un precio).
- `supuesto`: estimación mientras no hay dato (es lo que hay ahora).
- `proyecto`: viene del informe del grupo.

Ejemplo: si la churrería te dice que una freidora saca 40 raciones por hora, busca ese dato, cambia el número y pon `'entrevista'`. En la web, la etiqueta de ese dato cambiará sola (sección "Fuentes y supuestos").

**Precios de la competencia.** Cada competidor se define en `datos.ts` con una línea, y todos usan ahora `precio: pendiente`. Para poner el precio real de uno, sustituye `pendiente` por:

```
precio: { valor: '1,50 €', fuente: 'observado', nota: 'visto el 15/01/2027' }
```

Cuando haya precios observados, el Índice Xurronomía (sección Competencia) los usará solo.

Después de cambiar algo, guarda el archivo; con `npm run dev` abierto la web se actualiza sola. Ejecuta `npm test` por si algún cálculo dependía de ese número.

## Cómo publicarla gratis

Necesitas una cuenta tuya en el servicio elegido (yo no puedo crearla por ti).

Primero, genera la versión final: `npm run build`. Se crea la carpeta `dist/`.

**Opción A: Netlify Drop (la más fácil)**
1. Entra en <https://app.netlify.com/drop> (te pedirá crear una cuenta o iniciar sesión).
2. Arrastra la carpeta `dist/` a la página.
3. Te da un enlace público para compartir.

**Opción B: GitHub Pages**
1. Crea una cuenta en <https://github.com> y un repositorio nuevo.
2. Sube el contenido de la carpeta `dist/` al repositorio (botón "Add file > Upload files").
3. En el repositorio: Settings > Pages > "Deploy from a branch" > rama `main`, carpeta `/ (root)` > Save.
4. En unos minutos aparece el enlace público.

La web usa rutas relativas, así que funciona en cualquier subcarpeta.

## Datos pendientes

1. **Entrevista a la churrería de temporada** (lista de 20 preguntas): capacidad, tiempos, personas por puesto, curva por horas, efecto de la lluvia y el calor, umbral de abandono, butano, permisos y canon. Sus cifras se escalan a un remolque de 2 a 3 personas.
2. **Medición propia** con cronómetro (en casa o en la churrería en hora punta).
3. **Trabajo de campo de precios** de la competencia directa.
4. **Confirmar en Google Maps** que no hay ninguna churrería cerca.
5. **Recuento propio de gente que pasa por el remolque** por franjas: la curva horaria y el embudo de demanda son supuestos.

Mientras tanto, la web usa valores marcados como `supuesto`.

## Créditos

- Mapa y datos de ubicación: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), con [Leaflet](https://leafletjs.com).
- Modelos 3D y recursos CC0 según se detalla en la sección "Fuentes y supuestos" de la propia web.
- Hecho con React, three.js y Vite.
