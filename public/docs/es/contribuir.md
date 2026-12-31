# Cómo Contribuir con Aresta Climb

**Aresta Climb** es un ecosistema de código abierto construido por y para escaladores. Nuestro objetivo es preservar la memoria de las montañas, valorar el trabajo de equipadores y asociaciones locales y garantizar que croquis confiables lleguen al pie de la vía **100% sin conexión**.

Puedes contribuir de tres formas complementarias — **incluso sin escribir una sola línea de código**.

---

## 1. Mapear Zonas, Sectores y Corregir Vías (Sin Programar)

Si frecuentas la roca, equipaste vías o notaste un grado, protección o acceso desactualizado:

- **Desde Aresta Editor (Escritorio):** Descarga gratis [Aresta Editor para Windows, macOS o Linux](/editor), dibuja trazados vectoriales sobre fotos, ajusta la información técnica y haz clic en enviar — la aplicación crea automáticamente la sugerencia de revisión por ti.
- **Desde la Aplicación Móvil:** Toca el botón de comentarios en la propia pantalla de la vía o del sector para reportar correcciones o alertas de seguridad en terreno.
- **Autonomía para Autores y Equipadores:** Si eres autor de un croqui o equipador local, consulta la [Guía para Autores en `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md) para aprobar o revisar directamente sugerencias en tus sectores.

---

## 2. Sugerir Ideas y Proponer Nuevas Funcionalidades (PMAs)

Para evitar retrabajo y garantizar que cada evolución del ecosistema se piense en conjunto antes de programarla, adoptamos las **Propuestas de Mejora de Aresta (PMAs)**.

### Paso A — ¿Una idea todavía abierta? Empieza en GitHub Discussions
¿Tienes una necesidad real en terreno o una idea inicial que aún quieres madurar con la comunidad?
- Abre un tema libre en **[GitHub Discussions de Aresta Climb](https://github.com/orgs/aresta-climb/discussions)** (categoría **Ideias**). No hace falta saber programar ni conocer la arquitectura.

### Paso B — Proponer una mejora estructurada (`PMA-NNNN`)
Toda nueva funcionalidad o cambio en contratos compartidos nace como un documento en el directorio **[`pmas/` del repositorio `aresta_api`](https://github.com/aresta-climb/aresta_api/tree/main/pmas)**, siguiendo la plantilla **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** dividida en **dos capas** (acompañada del **Anexo Técnico obligatorio** en `pmas/anexos/PMA-NNNN-anexo-tecnico.md` para propuestas técnicas completas):

1. **Capa 1 — Visión de Producto y Experiencia (Lectura y escritura universal):**
   Explica en lenguaje sencillo el resumen de la idea, el problema resuelto, cómo funciona en la práctica (incluido el comportamiento sin internet) y qué queda **fuera de alcance**.
   > **¡Cualquier persona puede abrir una PMA completando únicamente la Capa 1!** Basta con agregar `- **Status**: Rascunho` (Borrador) en el encabezado y detenerse justo en la línea de corte del documento (omitir la Capa 2 y el Anexo Técnico) — los mantenedores ayudan a diseñar la parte técnica durante la revisión del Pull Request.
2. **Capa 2 — Ingeniería en Lenguaje Claro + Anexo Técnico Obligatorio:**
   Cuenta de forma ligera y narrativa cómo funciona la solución por debajo (mencionando tecnologías y decisiones, sin una lista saturada de nombres de archivos o rutas), registra alternativas descartadas y riesgos, y cierra con el mapa de repositorios y contratos — mientras que los detalles técnicos de bajo nivel (campos `.proto`, SQL/RLS, rutas, archivos y estrategia de pruebas) se concentran en el Anexo Técnico obligatorio (`pmas/anexos/PMA-NNNN-anexo-tecnico.md`, siguiendo **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **Sin campo `Status` redundante:** mientras la PMA esté en un Pull Request abierto es un borrador en revisión; en cuanto se integra en la rama `main` de `aresta_api`, queda oficialmente aprobada. Solo incluimos `- **Status**:` en excepciones (`Rascunho` solo hasta la Capa 1, `Rejeitada` cuando se descarta la propuesta o `Substituída por PMA-NNNN` cuando es reemplazada).

**Cómo numerar tu PMA sin conflictos:**
- Mientras escribes el borrador en tu rama, nombra los archivos como `pmas/PMA-0000-nome-curto.md` y `pmas/anexos/PMA-0000-anexo-tecnico.md`.
- Al abrir el Pull Request en `aresta-climb/aresta_api`, usa los 4 dígitos del número de tu propio PR (por ejemplo, si GitHub crea el PR `#72`, renómbralos a `PMA-0072-nome-curto.md` y `anexos/PMA-0072-anexo-tecnico.md`).
- **¿Usas agentes de IA (Antigravity, Claude Code, Cursor)?** Nuestros repositorios ya incluyen las skills listas: ejecuta `/explorar-pma` para investigar la idea a través de todos los repositorios, `/grill-me` para probar casos borde, `/propor-pma` para generar y abrir el Pull Request en `aresta_api` e `/implementar-pma` después de la aprobación en `main`.

---

## 3. Contribuir con Código, Correcciones e Ingeniería

Nuestro código fuente se distribuye bajo la licencia **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** y los metadatos estructurados de croquis y datos comunitarios bajo **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### ¿Cuándo necesito una PMA antes de programar?

| Naturaleza de la Contribución | Flujo Exigido |
|---|---|
| **Nueva funcionalidad, nuevo flujo visual o cambio de contrato** | **1.** PMA aprobada en `aresta_api/pmas/` → **2.** Especificación local en el `openspec/` del repositorio → **3.** Código con TDD + Pull Request |
| **Corrección de error, fallo de Sentry, optimización de rendimiento o refactorización interna** | **Vía rápida directa:** TDD + Pull Request marcando *Dispensa PMA* en la descripción (el uso de OpenSpec técnico es opcional) |

### Estándares Técnicos Innegociables (`AGENTS.md`)

Antes de abrir un Pull Request de código en cualquier repositorio (`aresta_app`, `aresta_db`, `aresta_backend`, `aresta_api`, `fixalog` o `arestaclimb.com`), lee el archivo `AGENTS.md` en la raíz del proyecto:

1. **Todo en Portugués de Brasil:** documentación, comentarios, nombres de clases, funciones, variables y mensajes de commit.
2. **TDD (*Red-Green-Refactor*) y 100% de Cobertura 1:1:** escribe la prueba fallando antes de la implementación; cada archivo de producción tiene su archivo de prueba espejo ejercitando comportamientos públicos reales (sin mocks para código interno).
3. **Cero Datos Simulados en Producción:** está prohibido incluir placeholders inventados o estimaciones fabricadas en el código de producción; muestra estados reales de indisponibilidad cuando no exista medición.
4. **Todo mediante Pull Request + Firma DCO (`-s`) + Encabezado SPDX:** no hacemos push directo a la rama `main`. Firma todos los commits con `git commit -s -m "..."` (Developer Certificate of Origin v1.1) y mantén el encabezado SPDX `MPL-2.0` en los archivos de código.

---

## Datos Abiertos y Licenciamiento

El ecosistema Aresta Climb separa expresamente las licencias de código fuente, datos comunitarios abiertos y capas meteorológicas de terceros (consulta el aviso público oficial en **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** y el **[Resumen de Licencias y Derechos de Autor en `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**):

- **Código fuente:** licenciado bajo **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **Metadatos estructurados de croquis (`aresta_db`) y Datos Comunitarios Dinámicos (`dinamico.arestaclimb.com`):** licenciados bajo **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **Dónde consumir datos comunitarios abiertos por zona:** los votos de grado, comentarios de beta y alertas activas de seguridad de cada zona se publican periódicamente en formato binario compacto (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) y en **espejo legible 1:1 en YAML** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`).
  - **Atribución requerida:** *"Contiene datos comunitarios de Aresta Climb (arestaclimb.com), disponibles bajo licencia ODbL 1.0."*
  - **Nota de privacidad:** los paquetes comunitarios reflejan el estado público vigente y no se exportan al historial Git de `aresta_db`; las contribuciones de cuentas con eliminación de cuenta programada o completada se eliminan en las republicaciones periódicas.
- **Datos Meteorológicos e Índice Dinámico Global (`v1/picos/{pico_id}/previsao.*` y `v1/indice.*`):** **no** están cubiertos por ODbL 1.0. Siguen íntegramente las licencias y atribuciones de las fuentes meteorológicas originales (**ECMWF/Open-Meteo**, **MET Norway CC BY 4.0**, **CEMADEN**, **INMET**, **RainViewer**, **NASA FIRMS/INPE** y **Google DeepMind PARDIG**), según se detalla en **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)**.

---

## Repositorios Principales en GitHub

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** Contratos canónicos (`proto`, `sql`, `openapi`), central de **PMAs (`pmas/`)** y **GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** Aplicación móvil Android e iOS en Flutter (offline-first).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** Base abierta de croquis, compilador de paquetes y **Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** Cloudflare Workers de borde y Supabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** Aplicación de auditoría técnica e informes periciales de protecciones fijas.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** Portal institucional y documentación legal pública.
