# Estrategia de Expansión — Mercados, Marcas y Afiliados

Decisión central: **un motor compartido, tres marcas con promesa propia, y expansión por
mercados en el orden España → Portugal → resto, con puertas de salida medibles**. Este
documento es el plan de portafolio; lo táctico de cada web vive en su ROADMAP y el detalle de
canales de ingreso en [MONETIZATION-PLAN.md](./MONETIZATION-PLAN.md).

---

## La decisión en una página

| Pregunta | Respuesta |
|----------|-----------|
| ¿Nos metemos en mercados extranjeros? | **Sí, pero no ahora como web nueva**: primero se valida el modelo multi-robot en España (demanda + afiliados), y Portugal entra cuando haya datos de trimestre. |
| ¿Renombramos recetasmambo? | **No.** Es el buque insignia y el activo de pitch ante Cecotec. La expansión multi-robot va en **marca paralela** (dominio tipo `recetasrobotdecocina.es`, keyword exacta). |
| ¿Una web por robot? | **No.** Una landing por robot dentro de la marca multi-robot. Dominio aparte solo si un nicho explota. |
| ¿De dónde sale el dinero? | **Afiliados de robots y accesorios** (Lidl 5%, Cecotec, SEB, Kenwood, Vorwerk, Amazon) sobre el tráfico de recetas + planificador. Ticket de robot 200-500 € → 10-25 €/venta. |
| ¿Por qué va a funcionar? | Los robots no-Thermomix venden millones y sus ecosistemas de recetas son de **cientos** (MC Francia: 378 oficiales; Kenwood: 100) frente a las 100.000+ de Cookidoo. Ese vacío es el producto. |

---

## Mapa de mercados (datos medidos 02/12/2026)

Demanda = Keyword Planner real del proyecto. Competencia = research de portales y terceros.

| Mercado | Nicho Mambo (búsquedas/mes) | Robots sin ecosistema | Competencia tercera | Decisión |
|---------|------------------------------|------------------------|---------------------|----------|
| 🇪🇸 España | **5.000** (head) + long-tail de platos | cecomix, ironmix, olla GM (50 c/u, competencia baja) | cookabot.com | **FASE 0-1: ahora** |
| 🇦🇷🇨🇱 LATAM (ES) | 10-100 + «thermomix argentina» 1k-10k | MyCook, MC | Prácticamente nula | Reutilizar contenido ES con ajustes |
| 🇵🇹 Portugal | 10-100 | MC (solo oficial), MyCook (solo blog de marca) | **Ninguna independiente** | FASE 2 (Q2-Q3), cuando España multi-robot de datos |
| 🇫🇷 Francia | 10-100 | MC (378 oficiales), Companion (~1.000) | adapte-recette.fr (un blog) | Solo con datos; «recettes thermomix» 10k-100k no es nuestro público |
| 🇩🇪 Alemania | 10-100 | MC (oficial fuerte), Companion (casi nada) | Desconocida | Solo con datos |
| 🇮🇹 Italia | 10-100 | MC (monsieuricette.it, 140 recetas), Companion (2.433 oficial) | Un jugador activo | Observar |

**Lectura clave**: el mercado extranjero de recetas para robots ES grande, pero el de recetas
*Mambo* es diminuto fuera de España. La jugada internacional no es «traducir recetas mambo»:
es «recetas para robots que no son Thermomix», empezando por donde ya tenemos fuerza.

---

## Capa de afiliados (el dinero)

### Alta inmediata (FASE 0)

| Programa | Dónde | Comisión | Para qué |
|----------|-------|----------|----------|
| Lidl ES | afiliados.esdelidl.es (directo) | **5%** | Monsieur Cuisine, accesorios |
| Cecotec ES | cecotec.es/es/information/affiliates (directo, <24 h) | Pedir % (no publicado) | Mambo, accesorios, freidoras |
| Amazon ES | Ya activo (`biohackdose-21`) | Categoría hogar ~3-5% | Respaldo universal |

### Alta por red cuando arranque la marca multi-robot (FASE 1)

| Red | Anunciantes que abarca | Notas |
|-----|------------------------|-------|
| Tradedoubler | Cecotec FR, Groupe SEB (Moulinex/Tefal) ES+PT, Kenwood ES | Una sola red cubre media cartera |
| Awin | Lidl DE/FR (5-10%), Vorwerk DE (5%, cookie 60 días), Kenwood | Umbrales de pago bajos (20-50 €) |
| FlexOffers | Cecotec IT (5,6%) | Para fase italiana si llega |

### Por dónde salen los enlaces (por orden de conversión)

1. **Fichas de robot y modelo** («Recetas para Mambo Touch» → comprar el robot)
2. **Guías de accesorios** (Vaporera, Cuchara MamboMix, cuchillas de repuesto)
3. **Artículos comparativos** («Monsieur Cuisine vs Mambo» — intención de compra pura)
4. **Planificador de menús** (bloque «complementa tu cocina»)
5. Bloque genérico de la home (el actual `AffiliateProducts`): **deuda conocida** — sustituir
   enlaces de búsqueda hardcodeados por enlaces por categoría (ver ROADMAP).

---

## Arquitectura de marcas

| Marca | Promesa | Papel | Estado |
|-------|---------|-------|--------|
| **recetasmambo.com** | «Todo para tu Mambo» | Buque insignia + activo de pitch a Cecotec | Fase 0: dejarla perfecta |
| **Recetas Robot de Cocina** (nuevo) | «Recetas para tu robot» | Plataforma multi-robot + afiliados | Fase 1: landings por robot |
| **Freidoras Cecotec** (futuro) | «Recetas para tu freidora» | Vertical adyacente (21K/mes en el estudio) | Fase 3 |
| **Motor compartido** | — | Conversión por perfiles de robot, imágenes con marca de agua propia, nutrición, planificador, pipeline diario con quality gate | Base instalable en cada marca en horas |

Regla de arquitectura: **los nombres son contratos**. Cada marca cumple una promesa concreta;
el motor se comparte, la identidad no.

---

## Fases y puertas de salida

### FASE 0 — recetasmambo perfecta (actual)
- [ ] Upstash activado → puntuaciones vivas → `aggregateRating` en Google
- [ ] Afiliados ES instalados (Lidl + Cecotec) con enlaces por categoría
- [ ] Huecos de platos del estudio (vegetarianas, batch cooking ya hecho)
- [ ] Planificador pulido (imprimir lista, regenerar menú)
- [ ] **Pitch a Cecotec** con el paquete completo

**Puerta de salida**: ≥ 2 conversiones de afiliado + tráfico estable del planificador → FASE 1.

### FASE 1 — multi-robot en España
- [ ] Refactor del motor a **perfiles de robot** (Mambo = perfil 1; 102 tests protegen el comportamiento)
- [ ] Perfiles cecomix, ironmix, olla GM, MyCook (manual oficial → tabla verificada, con página)
- [ ] Marca paralela con landings por robot + afiliados de Lidl/SEB/Kenwood
- [ ] Comprobar disponibilidad del dominio (ej. `recetasrobotdecocina.es`)

**Puerta de salida**: la marca multi-robot genera tráfico y conversiones comparables a las
keywords de cola del estudio → FASE 2.

### FASE 2 — Portugal (+ LATAM)
- [ ] Estudio de keywords PT en el Keyword Planner (el de esta noche era sondeo: nicho 10-100)
- [ ] Subdirectorio `/pt/` con recetas top + guías, revisadas por nativo
- [ ] Afiliados PT (SEB PT vía Tradedoubler; preguntar Cecotec PT)

**Puerta de salida**: Portugal rinde → evaluar FR/DE con estudio local dedicado.

### FASE 3 — verticales y profundidad
- Freidoras Cecotec (21K/mes, marca separada)
- Planificador v2: precios por tienda (scrapeo de catálogos, modelo Whipp) + filtro «solo lo que tu robot hace sola»
- Import de recetas por foto (el conversor ya hace enlaces)

---

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|--------|------------|
| Reclamación de Vorwerk (Cookidoo = contenido de pago) | Pasos de Cookidoo solo por flujo manual del usuario; priorizar fuentes públicas; atribución y disposición a retirar |
| cookabot.com y similares toman la delantera | Ganar por profundidad técnica: parámetros verificados por paso, confianza declarada, nutrición, planificador |
| Dispersión en 4 frentes | Puertas de salida estrictas: nada de Fase 2 sin datos de Fase 1 |
| Traducciones de calidad dudosa (PT/FR) | Revisión nativa antes de publicar; nunca machine-translate a pelo |
| Precios estimados malinterpretados | Etiqueta «estimado» visible siempre (patrón ya establecido en nutrición y planificador) |

---

## Siguiente paso

1. Ejecutar el checklist de FASE 0 (lo bloqueante es el clic de Upstash y los altas de afiliados).
2. Cuando la puerta se abra: [ROADMAP.md](./ROADMAP.md) mantiene lo táctico de recetasmambo;
   el refactor de perfiles de robot abre su propio ROADMAP en la marca multi-robot.
