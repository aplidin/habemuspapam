# HABEMUS PAPAM: Después de León XIV

Simulador estratégico, diplomático y pastoral del Pontificado. PWA jugable 100 % sin conexión.

**Estado: juego completo** — los tres actos y el epílogo, de la Sede Vacante al juicio de la historia.

## Puesta en marcha

```bash
npm install
npm run dev        # desarrollo en http://localhost:5173
npm run build      # typecheck estricto + build de producción con Service Worker
npm run preview    # sirve dist/ (aquí se prueba el modo avión y la instalación PWA)
npm test           # tests del motor (contenido, estado inicial, guardado, import/export)
npm run icons      # regenera los iconos PNG desde public/favicon.svg
npm run build:online  # genera dist-online/ para la versión alojada (sin Service Worker)
```

El Service Worker solo se genera en `build`; el modo sin conexión se prueba con `preview`.
Para publicar bajo un subdirectorio: `BASE_PATH=/mi-ruta/ npm run build`.

## Estructura

```
src/
  engine/              Motor: sin React y sin textos narrativos
    types/             Modelo de datos (PlayerProfile, WorldState, SaveGame…)
    state/             Fundación de una partida nueva
    save/              IndexedDB, ranuras, validación, exportar/importar .json
    rules/             Reglas puras: creación del cardenal, afinidades, discurso
    narrative/         Indicadores diegéticos (número → juicio en palabras)
  data/                Contenido: cardenales, regiones, Curia, glosario, textos
  store/               Estado global (Zustand + persistencia asíncrona en IndexedDB)
  ui/
    components/        Botón, diálogo, término de glosario, ranura, fumata…
    screens/           Pantalla de título y Antecámara
    hooks/
tests/                 Vitest + fake-indexeddb
scripts/               Generación de iconos
```

Regla de arquitectura: `engine/` nunca importa de `data/` ni de `ui/`. El contenido
entra al motor como parámetro (`GameContent`), y los componentes leen textos de `data/`.

## Guardado

- Tres ranuras en IndexedDB (`habemus-papam-saves`), una partida por clave.
- `useGameStore.getState().autosave()` es el punto único de autoguardado: el motor de
  turnos lo llamará al cerrar cada turno.
- Exportar descarga `habemus-papam_ranura-N_AAAA-MM-DD.json`. Importar valida el archivo
  campo a campo antes de escribir nada.
- `schemaVersion` en cada partida (hoy 7). `engine/save/migrations.ts` lleva las partidas
  antiguas al modelo actual al leerlas o importarlas; cada cambio de modelo añade un paso.

## Glosario

En cualquier texto de `data/`, `[[id|texto visible]]` o `[[id]]` crea un término
interactivo (cursor, toque o teclado). Las entradas viven en `src/data/glossary.ts`.

## Nota sobre el contenido

Los 18 cardenales y los titulares de la Curia son personajes de ficción.

## Fase 1: cómo se juega

1. **Informe de la Sede Vacante** → 2. **Creación del cardenal** (identidad, trayectoria,
talentos, lenguas) → 3. **Congregaciones Generales** (discurso en tres pasajes, lengua y
duración) → 4. **Vísperas del Cónclave** (reacción de bloques y cardenales).

Todo el contenido es editable sin tocar el motor: trayectorias y edades en
`src/data/creation.ts`, pasajes del discurso y sus efectos en `src/data/speech.ts`.

## Fase 2: el Cónclave

Cada jornada: **escrutinio** (depositas tu papeleta) → **fumata** → **noche en Santa Marta**
(dos conversaciones: escuchar, pedir el voto, recomendar a otro, ofrecer un pacto, o rezar)
→ **madrugada** (cada líder reconsidera a quién votar).

- Hacen falta 89 de 133 votos. Desde el escrutinio 8 solo cuentan los dos más votados; en
  el 11 el Colegio cierra filas, así que todo cónclave termina.
- Los pactos atan votos y dejan `pactumDebt` para el Acto II. Superar 65 de ambición
  percibida hunde tu candidatura.
- Si gana otro cardenal, «Asumir el espíritu del elegido» continúa la partida en su piel.
- Reglas numéricas en `src/data/rules.ts`; nombres pontificios, lemas, residencias y
  bendiciones en `src/data/accession.ts`.
- Las votaciones usan un generador con semilla (`rngSeed`): cada partida es reproducible.

## Fase 3A: el Escritorio Pontificio

Catorce semanas de seis bloques de tiempo. Cada firma, nombramiento, oración o descanso
gasta un bloque; al cerrar la semana vencen los dosieres sin respuesta, la Curia deja su
huella en las métricas, los acreedores del Cónclave reclaman y el cuerpo pasa factura.

- **Dosieres**: 20 en `src/data/dossiers.ts`, cada uno con opciones, plazo y coste de
  ignorarlo. Añadir uno es añadir un objeto a esa lista.
- **Curia**: confirmar, relevar (el nuevo titular necesita rodaje) o dejar en provisional
  (pierde lealtad cada semana). Reglas en `src/data/desk.ts`.
- **Deudas**: las promesas de cargo se cumplen confirmando o nombrando al acreedor; el
  resto se honran o se rompen con una firma.

## Fase 3B: mundo, audiencias, encíclica y crisis

Todo el contenido está en `src/data/worldDesk.ts`.

- **Mapa regional**: un gesto por región y semana (carta, legado o seminarios), cuya fuerza
  depende de un talento del Papa.
- **Audiencias privadas**: un visitante por semana, con dos actitudes posibles, y la opción
  de llamar a un cardenal (mejora el trato y, si es prefecto, su lealtad).
- **Primera encíclica**: tema → borrador (6 sesiones) → quién la redacta → alcance →
  promulgación. El efecto del tema se multiplica por el talento y por el alcance elegido.
- **Gran crisis** (semanas 5 a 10): tres vías (diplomática, pública, canónica), una jugada
  por semana. La vía que alcance el umbral decide el desenlace; si ninguna madura, ruptura.
  Para añadir otra crisis basta otro `CrisisDef`.

## Acto III, parte 1: el pontificado por trimestres

Reglas en `src/engine/rules/pontificate.ts`; contenido en `src/data/pontificate.ts`.

- **Asunto del trimestre**: se genera a partir de lo que peor va (una región o una métrica)
  aplicando una de las plantillas de `matters`. Para añadir asuntos, añade plantillas.
- **Envejecimiento**: la salud tiene un techo que baja con cada año, hay achaques cuya
  probabilidad crece con la edad, y con poca salud o mucha edad se pierden bloques.
- **Curia Regente**: con cuatro bloques o menos, una Curia desleal gobierna en nombre del
  Papa; una leal lo sostiene. La fragilidad, a cambio, da autoridad espiritual.
- **Viajes apostólicos**: tres bloques y salud; a la vuelta, tres preguntas de prensa.
- **Consistorios**: uno al año, hasta cuatro capelos de una lista de 22 candidatos.

## Acto III, parte 2: sínodos, renuncia y epílogo

Reglas en `src/engine/rules/assembly.ts` y `epilogue.ts`; contenido en `src/data/legacy.ts`.

- **Sínodos**: cuatro pasos comunes (consulta, documento, asamblea, clausura), uno por
  trimestre. Cada decisión suma o resta audacia; el fruto del tema se multiplica por ella y
  la audacia tiene su propio coste. Añadir un tema es añadir un `AssemblyDef`.
- **Concilio Ecuménico**: los mismos pasos a doble coste y con salud; uno por pontificado.
  Si se clausura con la comunión por debajo del umbral, divide en vez de renovar.
- **Renuncia**: disponible con paz interior suficiente.
- **Epílogo**: el cónclave siguiente pondera a los líderes heredados (que envejecen) y a los
  cardenales creados; la crónica se compone de líneas elegidas por el estado final; la causa
  de canonización depende de una coherencia moral que el jugador nunca ve.

## Identidad visual

- `src/ui/art/Scene.tsx`: una ilustración vectorial por escena, enmarcada en un arco. Van
  dentro del código, así que funcionan sin conexión. Cada pantalla elige la suya con la
  propiedad `escena` de `GameScreen`.
- `src/ui/theme.ts`: color de cada bloque y tintas de las ilustraciones.
- `Medallion` identifica a cada cardenal por sus iniciales y el color de su bloque;
  `MetricList` muestra el estado de la Iglesia con icono y juicio en palabras.

## Cardenales: retrato, escudo y ficha

- `src/data/heraldry.ts`: para cada cardenal, iglesia en Roma, lema en latín, trayectoria, rasgos del retrato y blasón. `dossierOf(id)` devuelve la ficha escrita o, para los cardenales creados en consistorio, una estable derivada de su id.
- `src/ui/art/Portrait.tsx` y `src/ui/art/CoatOfArms.tsx`: dibujos vectoriales paramétricos (capelo de quince borlas por lado, cruz y blasón).
- `Medallion` muestra el retrato; con `ficha` abre `CardinalSheet`, cuyo estado vive en `src/ui/sheet.ts` y no se guarda.
- Todos los cardenales, rostros y escudos son de ficción.

## Escudo pontificio

- `engine/types/heraldry.ts`: vocabulario heráldico (`ArmsSpec`, `PapalArms`) y `isLegibleArms`.
- El escudo se compone en la Sala de las Lágrimas (`ArmsDesigner`) y viaja en `AccessionChoices.escudo`; se guarda en `player.escudo`. Si el jugador asume a otro cardenal, parte del blasón de ese cardenal.
- `CoatOfArms` con `papal` dibuja las llaves cruzadas y la tiara o la mitra.
- Guardado v8: las partidas anteriores migran con `escudo: null` y siguen sin escudo.

## Signos del primer saludo y mapa

- `content.accession.signos`, `sinSignos` y `timbres`: muceta, estola y zapatos rojos, y lo que dice del Papa la tiara o la mitra de su escudo. Se eligen en la Sala de las Lágrimas y se guardan en `player.signos` (guardado v9).
- `src/ui/art/WorldMap.tsx`: mapa de las siete regiones (geometría real de Natural Earth, generada con `node scripts/generate-map.mjs` en `worldPaths.ts`), coloreado por lo que más preocupa en cada una. Lo usan el informe inicial, «El mundo desde Roma» (Acto II) y los viajes apostólicos (Acto III).

## Hacienda

- `engine/types/economy.ts`, `engine/rules/economy.ts`, `data/economy.ts`: presupuesto (cuatro partidas en tres niveles), cartera de inversiones e inmuebles.
- `ledgerFor` calcula las cuentas del periodo; `settleEconomy` las cierra dentro de `closeWeek` y `closeQuarter`. Las reservas son la métrica `finanzasObolo` expresada en millones (`millonesPorPunto`).
- `EconomyModule` es la pestaña «Hacienda» de los Actos II y III. Guardado v10.

## Prensa y despachos

- `engine/types/info.ts`, `engine/rules/info.ts`, `data/info.ts`: `buildEdition` compone L'Osservatore Romano al cerrar cada periodo (titulares, editorial, notas y `silencios`, lo que el diario calla). `dispatchFor` da el despacho de una nunciatura; el presupuesto de nunciaturas fija cuántos se descifran y leer uno refuerza lo que se haga en esa región.
- `OsservatoreModule` (pestaña Breviario) y `DispatchModule` (pestañas Mundo y Viajes). Guardado v11.

## Gobierno de las personas

- `engine/types/governance.ts`, `engine/rules/governance.ts`, `data/governance.ts`: reuniones con prefectos (diagnóstico, propuesta sesgada y tres respuestas), cardenales díscolos (corrección privada, amonestación pública o tolerar) y la fraternidad rebelde (monición, visita, comisariado, diálogo y excomunión; cisma si Roma calla).
- Nueva métrica `claridadDoctrinal`. `settleGovernance` se ejecuta en cada cierre, antes del diario, que recoge sus sucesos. `GovernanceModule` va en las pestañas Audiencias (Acto II) y Curia (Acto III). Guardado v12.

## Campañas de prueba

`tests/campaign.test.ts` juega doce partidas completas (cuatro estrategias por tres semillas) con todas las capas a la vez, comprueba que nada se sale de rango ni rompe el guardado y deja un informe de equilibrio en `/tmp/habemus/campaign.txt`, junto con dos partidas de muestra para probar la interfaz.

## Casa Pontificia

- `engine/types/household.ts`, `engine/rules/household.ts`, `data/household.ts`: dinero personal del Papa y donaciones privadas, papamóvil y dispositivo de seguridad (con riesgo de atentado), revisión médica, confesiones, ejercicios espirituales y asesores laicos.
- Los asesores contratados muestran, en dosieres y asuntos, hacia dónde moverá cada opción los indicadores que entienden (`AdvisorForecast`).
- `HouseholdModule` va en la pestaña Breviario de los Actos II y III. La seguridad y los asesores son líneas del libro de cuentas. Guardado v14.

## Menú de desarrollo

Diez toques seguidos (en seis segundos) sobre el icono del breviario abren la «Sacristía secreta» (`CheatMenu`): modo dios, trucos sueltos y ajuste manual de indicadores. Los trucos están en `engine/rules/cheats.ts`; el modo dios se recuerda en `localStorage` (`store/devStore.ts`) y se aplica tras cada `commit`.

## Jugar sin servidor y subir a GitHub

- **Un solo archivo**: `npm run build:offline` deja `dist-offline/index.html` con todo dentro (código, estilos, tipografías e imágenes). Se abre con doble clic, sin servidor ni conexión; las partidas se guardan en el navegador con el que se abra.
- **GitHub**: sube el contenido de esta carpeta a un repositorio (`git init && git add . && git commit -m "Habemus Papam" && git branch -M main && git remote add origin <url> && git push -u origin main`). El flujo `.github/workflows/pages.yml` lo publica en GitHub Pages si activas Pages con origen «GitHub Actions».

## Vercel

`vercel.json` deja el proyecto listo: Vercel detecta Vite, ejecuta `npm run build` y sirve `dist`. Basta con importar el repositorio de GitHub en vercel.com; cada `git push` a `main` vuelve a publicar.

## El despacho como interfaz

El escritorio de los cien días y el pontificado ya no usan pestañas: `src/ui/art/DeskScene.tsx` dibuja el despacho y `src/ui/components/PapalDesk.tsx` coloca encima un botón por objeto. Cada uno abre su trabajo a pantalla completa:

- **Ordenador**: correo (`MailClient.tsx`, deducido por `src/engine/rules/inbox.ts`), hacienda e IOR, la cuenta personal del Papa con su tarjeta, y seguridad.
- **Cartas**: dosieres lacrados o el asunto del trimestre. **Cuaderno**: la encíclica o el Sínodo.
- **Mapa**: el mundo, los despachos y los viajes. **Silla**: audiencias, prefectos, correcciones y asesores.
- **Diario**: L'Osservatore Romano. **Crucifijo**: oración, breviario, confesión, ejercicios y revisión médica.
- **Puerta**: la Curia romana y, en el pontificado, el Colegio cardenalicio.
- **Teléfono blanco**: la línea con los jefes de Estado y, en los cien días, la crisis internacional.
- **Letrero con el nombre del Papa**: diez toques seguidos abren el menú de desarrollo.
- **Chimenea de la Sixtina** (pantallas de escrutinio y fumata negra): diez toques abren dos trucos para salir elegido.

## El banco: saneamiento de la hacienda

La aplicación «Hacienda» del ordenador es la banca en línea del IOR (`src/ui/screens/desk/EconomyModule.tsx`): saldo, autonomía, evolución de reservas, ingresos y gastos por periodo y desglose del libro, con pestañas de presupuesto, inversión, inmuebles y saneamiento. Las reglas están en `src/engine/rules/economy.ts` y las cifras en `src/data/economy.ts`:

- **Medidas de saneamiento** (`toggleReform`): auditoría externa, cierre de cuentas opacas, congelación de plantilla, entradas de los Museos y campaña del Óbolo. Una por periodo, un bloque de tiempo, con efecto al activarla, al retirarla y mientras dura.
- **Línea de crédito** (`borrow`, `repay`): tramos con intereses en el libro.
- **Fondo de pensiones** (`fundPensions`): pago único que reduce el gasto para siempre.
- **Historial** de los últimos doce cierres para las gráficas. Versión del guardado: 15.

## El teléfono blanco

Diplomacia directa con el poder civil (`src/engine/rules/phone.ts`, cifras y fichas en `src/data/phone.ts`, pantalla en `src/ui/screens/desk/PhoneModule.tsx`). Los países son reales; los mandatarios y los episodios son inventados.

- **Llamar**: una llamada por periodo, un bloque de tiempo. Tres posturas: firmeza, negociar (con probabilidad según el trato, el Secretario de Estado y si se leyó el despacho del nuncio) y gesto.
- **Compromisos**: un acuerdo vence a las pocas semanas y el mandatario cumple o incumple.
- **Llamadas entrantes**: solo cuando la libertad religiosa de una región es grave. El teléfono tiembla y suena (`src/ui/hooks/useRing.ts`, sonido generado, silenciable); no descolgar antes del cierre se paga.
- Versión del guardado: 16.

## Cuándo escribe un prefecto

Los prefectos ya no piden audiencia todos los periodos. `src/engine/rules/prefects.ts` decide si uno tiene motivo: un suceso en su materia (escándalo o déficit para Economía, una llamada mal resuelta para la Secretaría de Estado, la fraternidad para Doctrina, un cardenal díscolo para Obispos, el hundimiento de las vocaciones para Evangelización), un cambio de signo en su indicador desde el último despacho, o demasiado tiempo sin ser recibido. Tras despachar calla unos periodos y no vuelve a escribir por el mismo suceso. El asunto y la primera línea del correo se redactan a partir de ese motivo. Desde la silla se le puede seguir llamando cuando se quiera. Versión del guardado: 17.

## Encargos de los prefectos

Aceptar la propuesta de un prefecto ya no la aplica al instante: se convierte en un encargo (`src/engine/rules/governance.ts`). El prefecto queda ocupado, rinde cuentas a las dos semanas (o al trimestre siguiente) y el resultado depende de su competencia y su lealtad: logrado (efecto reforzado), a medias (algo más de la mitad) o malogrado (solo quedan los costes, los que él mismo advertía, y pierde lealtad). El informe llega al correo y a la silla, y se archiva con «Enterado».

Cada prefecto tiene cinco propuestas en `src/data/governance.ts`. Algunas solo las plantea si su materia va mal o va bien (`cuando`), y no repite las cuatro últimas que el Papa ha oído. Versión del guardado: 18.

## Constituciones apostólicas

Solo en el pontificado, en el cuaderno del escritorio (`src/engine/rules/constitution.ts`, cifras en `src/data/constitutions.ts`, pantalla en `src/ui/screens/desk/ConstitutionModule.tsx`). El Papa elige materia (Curia o hacienda), alcance (prudente o de fondo) y redactor; el prefecto entrega un texto sólido, aguado o filtrado según su competencia y lealtad; el Papa puede someterlo a consulta de los cardenales, promulgarlo o archivarlo. Una constitución promulgada rige con una fuerza de 0 a 1 que modifica reglas para siempre (`src/engine/rules/laws.ts`): la de la Curia mejora los encargos y reduce el sesgo de los prefectos; la de hacienda abarata la estructura, recorta el rendimiento de la cartera y casi elimina el riesgo de escándalo. Tras promulgarla hay trimestres de resistencia y, con poca autoridad, la ley pierde fuerza. Caben dos por pontificado, con ocho trimestres entre una y otra. Versión del guardado: 19.

## Umbral (pantalla de entrada)

Al abrir el juego se muestra `src/ui/screens/ThresholdScreen.tsx`: las puertas de los aposentos pontificios, lacradas. El botón «Romper el sello» parte el lacre, abre las hojas y da paso al archivo de partidas (`TitleScreen`). Se cruza una vez por sesión: al volver al archivo desde una partida no se repite. Con «reducir movimiento» activado se entra sin animación. Los textos están en `thresholdTexts` (`src/data/texts.ts`).

## Navegación

- **Botón «atrás»** (`src/ui/hooks/backStack.ts`): mientras haya algo abierto, el juego mantiene una entrada propia en el historial. Atrás cierra, por este orden, el diálogo, el mensaje de correo, la aplicación del ordenador y el sitio del despacho; con todo cerrado pregunta si se quiere salir al archivo. `useOverlay` y `Dialog` se registran solos; para otras capas, `useBackLayer(activa, alRetroceder, profundidad)`.
- **Posición en el despacho** (`src/ui/hooks/useDeskNav.ts`): sitio y aplicación abiertos, pestaña del banco y filtro del correo. No forma parte de la partida; se guarda en `localStorage` (`habemus-papam:despacho`). El sitio abierto se recupera al recargar dentro del mismo turno; la pestaña y el filtro, siempre.
- **Tira de sitios**: cada panel del despacho lleva una fila con los demás sitios y sus avisos. La flecha de la cabecera dice adónde vuelve («Despacho» o «Aplicaciones»).
- **Aviso de cierre**: el diálogo de cerrar semana o trimestre lista lo que sigue pendiente (`DeskPending`) con acceso directo.
- **Atajos de teclado**: O ordenador, C correo, H hacienda, L cartas, N cuaderno, D diario, A audiencias, T teléfono, P curia, M mapa, R oración; Intro abre el cierre del periodo desde la escena. No actúan mientras se escribe ni con un diálogo o el correo delante.
