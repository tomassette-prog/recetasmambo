# Conversión Thermomix → Cecotec Mambo Cooking Total Gourmet

Tabla de equivalencias del motor de conversión (`src/lib/convert.ts`, fuente única de verdad).
Cada fila indica si la equivalencia está **VERIFICADA** contra fuentes oficiales o es un
**ESTÁNDAR RECETAS MAMBO**: una definición canónica del proyecto (los términos Thermomix
correspondientes no existen en el manual de la Mambo, así que el proyecto define su propia
equivalencia, siempre dentro de los límites verificados del manual). Ninguna equivalencia
queda «en el aire»: las notas de conversión son instrucciones definitivas.

> Regla del proyecto: **nunca se inventan datos**. Lo que no se puede convertir con
> garantías se marca con `sin_convertir: true` / `confianza: "baja"` y se revisa a mano.

## Fuentes (consultadas el 2026-11-08)

1. **Manual de usuario oficial Cecotec — «MAMBO COOKING VICTORY / UNIQUE / TOTAL GOURMET»**
   (referencias 04700 / 04701 / 04702; el Total Gourmet incluye las jarras Victory XL y Unique XL).
   PDF oficial: <https://cdn.cecotec.cloud/media/files/mambo-cooking-total-gourmet_user_manual.pdf>
   — secciones citadas: panel de control (pp. 61-64), modos preestablecidos (p. 65),
   «Velocidad y capacidad para cada accesorio» (pp. 66-68), funciones y recomendaciones (pp. 56-58),
   especificaciones técnicas (pp. 72-73). Texto extraído y verificado en todos los bloques de idioma.
2. **Generación anterior «Mambo 8590 / Mambo Cooking Total Gourmet»** (ca. 2021):
   ficha de distribuidor (Fnac, consultada 2026-11-08): 10 velocidades + Turbo + velocidad 0,
   temperatura 37-120 °C, vaso 3,3 L, 1700 W. **NO VERIFICADO** (no se localizó manual oficial de
   esta generación; solo especificaciones de tienda). Todas las equivalencias del motor se limitan
   al rango seguro común de ambas generaciones (velocidades 0-10, temperaturas ≤ 120 °C) salvo
   indicación expresa.
3. **Reverificación 2026-12-01** del PDF oficial del manual (304 pp., todos los idiomas): los
   términos «velocidad cuchara», «espiga», «Varoma» y «giro inverso» **no aparecen** en el manual
   (cero ocurrencias); «giro»/«izquierda» solo aparecen en otros contextos (anillo del accesorio de
   limpieza, gestos de pantalla). Confirma que **no existe tabla oficial de equivalencias** Thermomix
   → Mambo. **Decisión 2026-12-12**: como esas palabras no tienen equivalente oficial, el proyecto
   define el **Estándar Recetas Mambo** (sección inferior) — equivalencias canónicas, dentro de los
   límites verificados del manual, con notas definitivas en cada paso convertido.

## Especificaciones verificadas de la Mambo (manual oficial)

| Parámetro | Valor documentado | Fuente |
|---|---|---|
| Escala de velocidad | 0-10 (jarra Unique XL) · 0-15 (jarra Victory XL) | manual p. 63 |
| Turbo | Máximo **5 segundos** por pulsación y **solo con cuchillas** | manual p. 65 |
| Rango de temperatura | **37-180 °C** | manual p. 64 (todos los idiomas) |
| Potencia calorífica | Niveles 1-15 (Unique XL) · 0-10 (Victory XL). No funciona sin seleccionar temperatura; el manual recomienda la configuración por defecto para cada temperatura | manual p. 64 |
| Límites de tiempo (sin temporizador) | Calentar sin batir: máx. 12 h · Velocidad 1-7: máx. 1 h · Velocidad 8-15: máx. 5 min | manual p. 63 |
| Capacidad | Total 4,5 L · útil 3,2 L | manual pp. 72-73 |
| Vocabulario del manual | «jarra» (no «vaso»), «Cuchara MamboMix», «Mariposa», «Vaporera de dos niveles», «Cestillo de hervir», «Espátula», «Vaso medidor» | manual pp. 47, 66-68 |

### Velocidad máxima por accesorio (manual pp. 66-68)

| Accesorio | Uso documentado | Velocidad máx. |
|---|---|---|
| Cuchillas / Cuchillas S | Cortar, triturar | 15 (Victory) / 10 (Unique) |
| Cuchara MamboMix | Amasar masa (pan, pizza…), remover (SlowMambo) | 3 (máx. 2000 g de masa en Victory / 2500 g en Unique) |
| Mariposa | Mezclar, batir claras o nata | 4 |
| Sauté Blade (Unique) | Mezclar, remover | 3 |
| Double Wisk (Unique) | Batir claras y nata | 4 |
| Cestillo de hervir | Cocinar al vapor dentro de la jarra | 3 |
| Vaporera de dos niveles | Cocinar al vapor | sin velocidad |
| Espátula | Remover/limpiar (accesorio incluido) | manual |

Advertencias del manual: no usar la Cuchara MamboMix y el cestillo a la vez (p. 68);
no usar la Mariposa a la vez que la espátula ni por encima de velocidad 4 (p. 55).

### Funciones con cifras oficiales (manual pp. 56-58)

| Función | Programa documentado |
|---|---|
| Hervir | 120 °C, potencia calorífica 10 |
| Baño María | Jarra con 2 L de agua, sin velocidad, 120 °C, potencia 10 (bajar a 9 al hervir) |
| Mantener caliente | 45 °C (sólidos) · 60 °C (con líquido) |
| Fermentar | 50 °C, velocidad 0 |
| Recalentar | 87 °C, potencia calorífica 7 |
| Rallar | Velocidad 10 durante pocos segundos (ingredientes ≤ mitad de la jarra) |
| Montar (claras/nata) | Con la Mariposa |
| Amasar | Con la Cuchara MamboMix (no corta la masa) |
| SlowMambo | Cuchara MamboMix; remueve «como si se hiciera con una cuchara» |
| Velocidad cero | Cocinar sin movimiento (jarra destapada, remover a mano) |

## Equivalencias Thermomix → Mambo aplicadas por el motor

| Thermomix | Mambo | Estado | Notas |
|---|---|---|---|
| Velocidad 0-10 | Velocidad 0-10 (misma escala) | VERIFICADO | Ambas escalas comparten 0-10; la jarra Victory XL llega a 15 pero no se usa. |
| Turbo | Turbo (≤ 5 s por pulsación, solo cuchillas) | VERIFICADO | Si el paso pide más de 5 s se marca `confianza: "media"` con nota «repetir en pulsos». «N golpes/pulsos de turbo» son N pulsaciones de Turbo (sin tiempo programado, `confianza: "media"`). |
| Temperaturas 37-120 °C | Mismo valor | VERIFICADO | Dentro del rango 37-180 °C de la Mambo y del 37-120 °C de la generación anterior. |
| «sin temperatura» | Sin calor (sin temperatura ni potencia) | VERIFICADO | `temperatura_c: null`, nota «Sin calor». |
| «a temperatura ambiente» | Sin calor (se refiere al ingrediente) | VERIFICADO | No se lee como programación de temperatura. |
| Potencia calorífica (sin equivalente en Thermomix) | `potencia_calorifica: null` (configuración por defecto) | VERIFICADO | El manual recomienda la configuración por defecto para cada temperatura; no se inventa ningún nivel. |
| «temperatura Varoma» (≈ 115 °C) | **120 °C en la jarra, SIN accesorio** | ESTÁNDAR RECETAS MAMBO | La Mambo no tiene modo Varoma; 120 °C es su temperatura de referencia de hervor/vapor (manual). **La Vaporera NO se infiere nunca de la temperatura**: solo se usa si el texto sitúa el accesorio («el Varoma», «el recipiente Varoma», «al vapor»). |
| «velocidad Varoma» | Cuchara MamboMix, velocidad 1 | ESTÁNDAR RECETAS MAMBO | Remover suave; la Mambo no tiene velocidad Varoma. |
| «velocidad cuchara» | Cuchara MamboMix, velocidad 1 | ESTÁNDAR RECETAS MAMBO | Equivalencia funcional verificada (remover sin cortar, SlowMambo); la cifra «1» es la definición del proyecto (el accesorio admite hasta 3). |
| «modo espiga» / «velocidad espiga» | Cuchara MamboMix, velocidad 3 | ESTÁNDAR RECETAS MAMBO | Amasado sin cortar; 3 es el máximo documentado para la Cuchara MamboMix. |
| «giro a la izquierda» / giro inverso | Cuchara MamboMix (función SlowMambo) | ESTÁNDAR RECETAS MAMBO | La Mambo no tiene giro inverso; la Cuchara MamboMix remueve sin cortar, que es el efecto buscado. |
| «con la espátula» (accesorio de remover) | Cuchara MamboMix | ESTÁNDAR RECETAS MAMBO | La espátula de Thermomix no es compatible con la Mambo; la Cuchara MamboMix es el accesorio de remover equivalente. |

**Regla Varoma (temperatura ≠ accesorio)**: en Thermomix «Varoma» designa tanto un modo de
temperatura (≈ 115 °C) como el recipiente de cocción al vapor. El motor los separa:
`temperatura Varoma` / `Varoma` suelto → 120 °C en la jarra; `el Varoma` / `recipiente Varoma` /
`al vapor` → accesorio Vaporera de dos niveles. Un paso puede contener ambos (p. ej. «colocamos
el Varoma, 20 minutos, temperatura Varoma» → Vaporera + 120 °C).
| Mariposa | Mariposa (máx. velocidad 4) | VERIFICADO | «Montar: … gracias a su mariposa». |
| «espátula» (raspar) | Espátula | VERIFICADO | Accesorio incluido en la caja. |
| «con la espátula colocada/puesta» (accesorio de remover de Thermomix) | Cuchara MamboMix | ESTÁNDAR RECETAS MAMBO | En Mambo el accesorio de remover es la Cuchara MamboMix (la espátula de Thermomix no es compatible). |
| «velocidad progresiva 5-7-9» (también «velocidad 5-7-9» sin la palabra «progresiva» y «progresivo» en masculino) | Rampa manual 5 → 7 → 9 | VERIFICADO (limitación) | La Mambo no tiene velocidad progresiva programable (no figura en el manual); el texto indica el ajuste manual y se guarda `velocidad_progresiva: [5, 7, 9]`. |
| Medias velocidades («3 1/2», «1/2», «4 y medio») | Entero más cercano (4, 1, 5) | NO VERIFICADO | La Mambo solo admite velocidades enteras; se redondea al entero más cercano y se marca `confianza: "media"` conservando el valor original en la nota y en el texto («velocidad 4 (antes velocidad 3 1/2)»). |
| «velocidad máxima» | Velocidad 10 | ESTÁNDAR RECETAS MAMBO | Máximo de la escala común 0-10 (jarra Unique XL). «A máxima velocidad» (adjetivo delante, p. ej. de un microondas) NO se interpreta como velocidad de la robot. |
| «sin tiempo» / «sin programar tiempo» / «sin temporizador» | Ejecución sin temporizador (`tiempo_minutos: null`) | VERIFICADO (limitación) | Equivale al uso sin temporizador de la Mambo (con los límites de uso continuo del manual); `confianza: "media"` y nota «Sin tiempo fijo». Ídem para «unos segundos hasta que…» (tiempo guiado por el punto descrito). |
| «a la misma velocidad» / «a la misma temperatura» | Sin equivalencia automática | — | Remiten a un paso anterior; el motor no arrastra parámetros entre pasos, así que el paso se marca `sin_convertir: true` con nota explicativa. Revisión humana. |
| Varoma (recipiente) / cocinar al vapor | Vaporera de dos niveles · Cestillo de hervir (máx. vel. 3) | VERIFICADO | Accesorios y límites del manual. |
| «precalentamos el horno…», «horneamos…» | Paso de horno (`tipo_paso: "horno"`), sin parámetros de robot | VERIFICADO | El horno no es la Mambo: `velocidad: null`, `temperatura_c: null`; la temperatura del horno queda en la nota y el tiempo sí cuenta en el total. |
| Tiempos: segundos / minutos / horas / rangos | Minutos (decimales para segundos), `tiempo_minutos` + `tiempo_max_minutos` en rangos | VERIFICADO | «20 segundos» → 0,33 min; «2-3 minutos» → 2-3 min; «4 o 5 minutos» → 4-5 min; «un par de horas» → 120 min (`confianza: "media"`, nota «aproximado»). |
| Límites de tiempo por velocidad | Se respetan y se avisa | VERIFICADO | Velocidad 8+ más de 5 min o velocidades 1-7 más de 1 h → `confianza: "baja"` + nota (nunca se recorta el tiempo en silencio). |

## Metadatos de calidad por paso

| Campo | Valores | Significado |
|---|---|---|
| `confianza` | `alta` | Todo lo programable aparece explícito en el texto y se mapea 1:1. |
| | `media` | Hay alguna aproximación documentada (redondeo de medias velocidades, accesorio inferido de la acción, rampas manuales, tiempos aproximados como «un par de horas», usos sin temporizador). |
| | `baja` | Algo no se ha podido convertir o se sale de los límites documentados. Requiere revisión humana. |
| `sin_convertir` | `true` | El parser no pudo extraer parámetros que el texto prometía (p. ej. «batimos» sin tiempo/velocidad). Implica `confianza: "baja"`. |
| `tipo_paso` | `robot` / `horno` / `manual` | Dónde se ejecuta el paso. |
| `velocidad_progresiva` | `[5, 7, 9]` | Rampa de velocidad no programable; se conserva íntegra. |
| `notas_conversion` | texto | Motivo de cada aproximación, avisos de límites y acciones manuales. |

## Reglas de texto (es-ES)

El texto de los pasos se reescribe con el vocabulario del manual de la Mambo:
`vaso` → `jarra`, `temperatura Varoma` / `Varoma` suelto → `120 °C` (sin accesorio),
`el Varoma` / `recipiente Varoma` / `al vapor` → `Vaporera de dos niveles`,
`velocidad cuchara` → `Cuchara MamboMix, velocidad 1`,
`giro a la izquierda` → `con la Cuchara MamboMix (función SlowMambo)`, `bocal` → `abertura de la tapa`,
`sin temperatura` → `sin calor`, `180º` → `180 °C`, `velocidad 5-7-9` → `subiendo la velocidad de
forma progresiva 5, 7 y 9 (ajústala a mano…)`, `hasta que se apague la luz del Varoma` →
`hasta que la jarra alcance los 120 °C (la Mambo no tiene luz de Varoma…)`.

Las aproximaciones conservan su valor original en el texto para que la marca de confianza
sobreviva a re-conversiones: `velocidad 3 1/2` → `velocidad 4 (antes velocidad 3 1/2)`,
`velocidad 4 y medio` → `velocidad 5 (antes velocidad 4 y medio)`, `velocidad Varoma` →
`velocidad 1 (antes velocidad Varoma)`. Se eliminan entidades HTML (`&amp;#8230;` → `…`) y se
repara el mojibake UTF-8/Latin-1 (`DifÃ­cil` → `Difícil`).

La reescritura es **idempotente**: volver a convertir un paso ya convertido conserva los mismos
parámetros de máquina **y las marcas de confianza** (el parser reconoce sus propias formas
reescritas — «Cuchara MamboMix, velocidad 1/3», «función SlowMambo», «(antes velocidad …)» — de
modo que las aproximaciones reales (medias velocidades, rampas, tiempos abiertos) nunca se «lavan»
a `confianza: "alta"` al re-ejecutar el pipeline). Las equivalencias del Estándar Recetas Mambo
sí son `confianza: "alta"` por definición. Cubierto por tests.

## Cálculo del tiempo total

`tiempo_total_min` = suma de los tiempos reales de todos los pasos (robot + horno + manuales
con tiempo indicado), redondeada a minutos enteros. Los rangos aportan su límite superior.
Los pasos sin tiempo declarado **no** aportan minutos inventados.
