# Política de Privacidad del Editor Aresta Climb

**Última actualización:** 24 de diciembre de 2026

> Esta traducción se proporciona únicamente con fines de referencia. La versión oficial y jurídicamente vinculante es el original en portugués de Brasil (pt-BR).

El **Editor Aresta Climb** es una aplicación de código abierto orientada a la
creación, edición y contribución colaborativa de croquis de escalada y datos
geográficos. Tu privacidad y la transparencia en el tratamiento de tu
información son prioridades para nosotros.

Esta política describe de forma clara cómo se recopilan, utilizan, almacenan y
protegen tus datos durante el uso del Editor.

---

## 1. Información Recopilada, Perfil Público Unificado y Finalidad

El Editor Aresta Climb recopila únicamente los datos estrictamente necesarios
para posibilitar la autenticación sin contraseña del colaborador, la
sincronización del perfil público unificado en el ecosistema Aresta, la
atribución de autoría y el envío silencioso de informes técnicos de fallos
(_crash reporting_).

### a) Acceso Sin Contraseña y Perfil Público Unificado

Al iniciar sesión en tu cuenta (mediante un código numérico temporal enviado
por correo electrónico o a través de tu cuenta de **GitHub**) y enviar
contribuciones de croquis, el sistema trata los siguientes datos:

- **Dirección de correo electrónico:** Utilizada para el acceso sin contraseña
  y para registrar tu autoría en las contribuciones enviadas al repositorio
  público de croquis.
- **Identificador Público:** Un código aleatorio generado automáticamente para
  identificar tus contribuciones públicas sin exponer los datos internos de tu
  cuenta.
- **Nombre Visible:** Nombre o apodo libre definido por ti al completar o
  editar tu perfil, compartido entre el **Editor Aresta Climb**, la app
  **Aresta Climb** y **Fixalog**, y visible para otros usuarios en tus
  colaboraciones.
- **Club o Asociación (opcional):** Federación, asociación de acceso o club de
  escalada informado opcionalmente en tu perfil.
- **Foto de Perfil (opcional):** Cuando la subes tú (o la confirmas desde tu
  cuenta de GitHub), la imagen se redimensiona y optimiza para mostrarse junto
  a tus contribuciones públicas en el ecosistema, con medidas para impedir su
  indexación por motores de búsqueda. Puedes eliminar tu foto y volver al
  avatar predeterminado de Aresta en cualquier momento, borrando la imagen
  enviada de nuestros servidores.
- **Idioma Preferido:** El idioma elegido por ti en las aplicaciones del
  ecosistema se guarda en tu perfil para que las comunicaciones de la cuenta
  (como el correo de confirmación de eliminación completada) se envíen en tu
  idioma.

**Finalidad del tratamiento:**

1. **Autenticación y Perfil Unificado:** Permitir el acceso seguro a los
   servicios de envío y vista previa remota manteniendo el mismo perfil público
   en todo el ecosistema Aresta.
2. **Atribución de Autoría e Historial:** Atribuir correctamente los créditos
   de los cambios realizados en croquis enviados al repositorio público del
   proyecto (bajo la licencia abierta ODbL 1.0).
3. **Seguridad y Control de Acceso:** Garantizar que solo tú puedas actualizar
   tus propias sugerencias abiertas y los datos de tu perfil.

### b) Sesión y Credenciales Locales

- **Almacenamiento Seguro Local:** Las credenciales temporales de sesión se
  almacenan de forma cifrada en el almacén seguro del propio sistema operativo
  (Windows, macOS o Linux).
- La aplicación nunca solicita ni almacena contraseñas.

---

## 2. Compartición y Servicios de Terceros

Aresta Climb **no vende, no alquila ni comparte** tus datos personales con
terceros con fines publicitarios o comerciales.

Las únicas comunicaciones realizadas por la aplicación ocurren con servicios de
infraestructura estrictamente necesarios:

- **Infraestructura en la Nube y Distribución de Archivos:** Utilizamos
  servicios de infraestructura en la nube para distribuir croquis, almacenar
  fotos de perfil e intermediar vistas previas en tiempo real y el envío seguro
  de contribuciones. Puedes consultar las políticas de privacidad de los
  proveedores utilizados:
  [Cloudflare](https://www.cloudflare.com/privacypolicy/) y
  [Supabase](https://supabase.com/privacy).
- **GitHub:** Utilizado para el alojamiento del repositorio público de datos y
  el registro de las contribuciones comunitarias de croquis. Consulta la
  [Declaración de Privacidad de GitHub](https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement).
- **Monitoreo de Estabilidad:** Utilizado para la recepción y agregación
  automática de informes de errores no controlados y excepciones críticas.
  Consulta la [Política de Privacidad de Sentry](https://sentry.io/privacy/).
- **Comunicaciones Transaccionales de la Cuenta:** Utilizado exclusivamente
  para el envío puntual de correos electrónicos de la cuenta, como la
  confirmación de la finalización definitiva de la eliminación. Consulta la
  [Política de Privacidad de Resend](https://resend.com/legal/privacy-policy).
- **Comunicación Local (Red Wi-Fi):** La aplicación permite la sincronización
  directa con la app móvil Aresta Climb en tu red local privada, sin tránsito
  por servidores externos.

---

## 3. Telemetría Silenciosa, Diagnóstico de Fallos y Sanitización Universal

Para garantizar la estabilidad continua del Editor Aresta Climb, la aplicación
cuenta con telemetría automática de fallos integrada con Sentry:

1. **Informes Automáticos de Fallos (_Crash Reports_):** Cuando ocurre una
   excepción inesperada o un cierre anómalo de la aplicación, se compila y
   transmite a los desarrolladores un informe técnico de diagnóstico.
2. **Sanitización Universal de Rutas Locales:** Todos los informes pasan por un
   filtro de higienización estricto antes del envío: cualquier ruta de archivo
   absoluta del sistema operativo que contenga carpetas personales o nombres de
   usuario se ofusca automáticamente y se sustituye por variables genéricas
   (como `%appdata%`, `%localappdata%`, `%userprofile%` o `%temp%`).
3. **Diario de Comandos y Anonimización de Medios:** Todas las fotos, mapas y
   archivos binarios incluidos en el historial de diagnóstico de fallos se
   convierten previamente en imágenes de color sólido de las mismas
   dimensiones, sin el contenido visual real del usuario, garantizando la
   protección integral de las fotos en borrador.
4. **Sin Rastreo Comercial:** El Editor **no** incluye rastreadores de
   publicidad, no elabora perfiles de comportamiento y no monetiza ninguna
   información del usuario.

---

## 4. Comunicación con Dispositivos y Vista Previa en Tiempo Real

El Editor cuenta con la funcionalidad de conectar la aplicación móvil de Aresta
Climb en tu teléfono para vista previa interactiva y _Live Reload_ de los
croquis en edición:

- **Red Local (Wi-Fi):** Comunicación directa punto a punto entre tu
  computadora y tu teléfono sin pasar por internet.
- **Nube (Retransmisor `previa.arestaclimb.com`):**
  - Disponible para usuarios autenticados en el Aresta Editor.
  - Los archivos del croqui circulan en flujo (_streaming_ efímero en memoria)
    directamente entre la computadora y el teléfono conectado, sin persistencia
    de contenido en los servidores en la nube.
  - Los registros técnicos de la sesión (identificador del usuario, IP pública
    de conexión, IP local informada y horarios de inicio/fin) se mantienen en
    la base de datos exclusivamente para la seguridad de la infraestructura,
    diagnóstico y auditoría de tráfico, siendo **eliminados automáticamente
    después de 90 días**.

---

## 5. Retención, Edición de Perfil y Eliminación de Datos (LGPD)

- Puedes editar en cualquier momento tu nombre visible, club o asociación,
  idioma preferido y foto de perfil (incluyendo volver al avatar predeterminado
  de Aresta, lo cual elimina tu foto personalizada de nuestros servidores), así
  como cerrar sesión en tu cuenta para borrar de inmediato tu sesión local
  preservando tus archivos locales de edición en la computadora.
- Puedes solicitar la eliminación de tu cuenta compartida de Aresta
  directamente desde la aplicación **Aresta Climb** o por correo electrónico a
  **contato@arestaclimb.com**, siguiendo un período de gracia reversible de
  **7 días**: al volver a iniciar sesión en la cuenta en el Editor durante ese
  plazo, el acceso autenticado queda retenido en una pantalla dedicada en la
  que puedes confirmar la cancelación de la eliminación o cerrar sesión sin
  perder los archivos locales en tu computadora. Transcurridos los 7 días sin
  cancelación, eliminamos definitivamente tus credenciales de acceso y los
  datos de tu perfil (nombre, club, idioma preferido y foto de perfil) y
  enviamos un único correo electrónico de confirmación en el idioma elegido,
  sin conservar la dirección después del envío.
- Permanecen fuera de la eliminación de la cuenta únicamente las colaboraciones
  públicas ya registradas en GitHub — específicamente Pull Requests de croquis
  integrados al acervo público abierto del proyecto bajo la licencia
  **ODbL 1.0**, contribuciones de código fuente bajo la licencia **MPL 2.0** e
  **incidencias públicas de comentarios y sugerencias**.

---

## 6. Código Abierto y Transparencia

Al tratarse de un proyecto de código abierto, todo el funcionamiento de la
aplicación, la lógica de red y los protocolos de autenticación pueden ser
auditados públicamente en el repositorio oficial del proyecto en GitHub.

---

## 7. Contacto

Si tienes dudas sobre esta Política de Privacidad o deseas ejercer tus derechos
previstos en la LGPD, ponte en contacto con nosotros en
**contato@arestaclimb.com**.
