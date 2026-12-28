# Política de Privacidad - Fixalog

> **Aviso Legal:** Esta traducción se proporciona únicamente con fines de referencia. La versión oficial y jurídicamente vinculante es el original en portugués de Brasil (pt-BR).

La aplicación **Fixalog** fue desarrollada por el ecosistema Aresta Climb como una herramienta técnica orientada a la seguridad, documentación y auditoría de protecciones en vías de escalada.

Esta política describe de forma clara y transparente qué permisos se utilizan, cómo se tratan sus datos locales y su perfil público unificado, y cómo se protege su información.

---

## 1. Principio de Almacenamiento Local y Soberanía de Datos (Offline-First)

Fixalog está diseñado para funcionar prioritariamente **sin conexión**:
- Los borradores de inspecciones, las fotos y videos capturados en campo y su clave criptográfica privada de firma permanecen almacenados localmente en su dispositivo (incluido el almacenamiento seguro del sistema operativo).
- Ninguna fotografía, video o coordenada geográfica de vías en borrador se transmite sin su orden explícita de sincronizar, publicar o exportar un informe.

---

## 2. Cuenta Sin Contraseña, Perfil Unificado Aresta e Informes en la Nube

Para firmar digitalmente informes técnicos con verificación de identidad y sincronizar informes en `fixalog.app`:

- **Acceso Sin Contraseña con Vínculo Criptográfico:** El inicio de sesión se realiza exclusivamente mediante **Google** o **Apple** (sin contraseñas), vinculando la firma digital generada en su dispositivo a su identidad autenticada para garantizar la autenticidad de los informes.
- **Perfil Público Unificado:** Su perfil se comparte entre **Fixalog**, **Aresta Climb** y **Editor Aresta Climb**, y contiene únicamente los datos que usted confirme al crear o editar su cuenta:
  - **Identificador Público:** Código aleatorio generado automáticamente para identificar sus contribuciones públicas sin exponer los datos internos de su cuenta.
  - **Nombre Visible:** Nombre o apodo mostrado en sus informes técnicos firmados y en las demás herramientas de Aresta (visible para otros usuarios).
  - **Club o Asociación (opcional):** Federación, asociación de escalada o club indicado opcionalmente por usted.
  - **Foto de Perfil (opcional):** Cuando sube una foto (o confirma la sugerida por su cuenta de Google o Apple), la imagen se redimensiona y optimiza para mostrarse en el ecosistema, con medidas para evitar su indexación en buscadores. Puede eliminar su foto y volver al avatar predeterminado de Aresta en cualquier momento, borrando la imagen de nuestros servidores.
  - **Idioma Preferido:** El idioma elegido por usted en la aplicación se guarda en su perfil para que las comunicaciones de la cuenta (como el correo de confirmación de eliminación completada) se envíen en su idioma.
- **Publicación y Respaldo de Informes (EPUB / PDF):** Cuando publica o sincroniza un informe técnico, el paquete firmado y sus datos de verificación de integridad se almacenan en nuestros servidores en la nube para consulta técnica y verificación pública de autenticidad, manteniendo una copia de seguridad cifrada continua para protección contra fallos técnicos.

---

## 3. Permisos del Dispositivo Solicitados

Para permitir la auditoría técnica de vías, Fixalog solicita los siguientes permisos del sistema operativo:

### A. Cámara y Galería de Fotos
- **Finalidad:** Captura de fotos y videos detallados de los anclajes fijos, así como la selección opcional de su foto de perfil.
- **Uso:** Los archivos de inspección se almacenan localmente en la sesión del informe y se incrustan en los paquetes técnicos firmados. Nunca se accede a la cámara en segundo plano sin su acción.

### B. Ubicación Precisa (GPS)
- **Finalidad:** Registro de las coordenadas geográficas en el momento exacto en que se registra la evidencia del anclaje.
- **Uso:** Asegura que el informe técnico compruebe la ubicación exacta de la intervención en la pared. El GPS solo se activa durante el registro activo de evidencias.

---

## 4. Criptografía y Custodia de la Clave Privada

Los informes técnicos generados por Fixalog utilizan claves criptográficas locales para la firma digital. La clave privada permanece protegida exclusivamente en el almacenamiento seguro de su teléfono y **nunca** se envía a ningún servidor externo.

---

## 5. Datos de Diagnóstico y Monitoreo de Errores (Crashlytics y Sentry)

Para garantizar la estabilidad continua de la aplicación y la generación de informes técnicos (EPUB 3 y PDF), Fixalog recopila informes técnicos anónimos de fallos a través de **Firebase Crashlytics** y **Sentry**, sin incluir jamás fotos de anclajes en borrador, coordenadas privadas no publicadas ni claves privadas.

---

## 6. Servicios de Terceros

La aplicación utiliza los siguientes proveedores de infraestructura, autenticación y diagnóstico:

- [Apple](https://www.apple.com/legal/privacy/)
- [Cloudflare](https://www.cloudflare.com/privacypolicy/)
- [Google Drive](https://policies.google.com/privacy) (almacenamiento de copias de seguridad cifradas para protección contra fallos técnicos)
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)
- [Resend](https://resend.com/legal/privacy-policy) (envío puntual de correos transaccionales de la cuenta, como la confirmación de eliminación completada)

---

## 7. Sus Derechos y Eliminación de Datos (RGPD / LGPD)

Conforme al RGPD y la LGPD, usted puede en cualquier momento:
- Editar su nombre visible, club o asociación, idioma preferido y foto de perfil (o volver al avatar predeterminado, eliminando su foto personalizada de nuestros servidores) directamente en la aplicación;
- Cerrar su sesión preservando los informes guardados localmente en el dispositivo;
- Solicitar la eliminación de su cuenta compartida del ecosistema Aresta a través de la aplicación **Aresta Climb** (o por correo electrónico a **contato@arestaclimb.com**), siguiendo un período de gracia reversible de **7 días**: si vuelve a iniciar sesión en Fixalog durante ese plazo, el acceso autenticado queda retenido en una pantalla dedicada en la que puede confirmar la cancelación de la eliminación o cerrar sesión sin perder los informes locales del dispositivo. Transcurridos 7 días sin cancelación, su cuenta de acceso, perfil, idioma preferido y foto de perfil se eliminan definitivamente y se envía un único correo de confirmación en el idioma elegido, sin conservar la dirección después del envío; las copias de seguridad cifradas anteriores de estos datos de cuenta se eliminan automáticamente al término del ciclo máximo de **30 días**;
- Los informes técnicos publicados mantienen una copia de seguridad cifrada continua y, en caso de retirarse del servicio, se eliminan definitivamente de las copias de seguridad en hasta **30 días** — o se eliminan inmediatamente en casos exigidos por obligación legal o moderación grave;
- Eliminar informes locales en borrador y revocar los permisos de Cámara y Ubicación en los ajustes de Android o iOS.

---

## 8. Contacto y Vigencia

Para consultas o solicitudes sobre esta política, visite [arestaclimb.com](https://arestaclimb.com) o escriba a **contato@arestaclimb.com**.

Esta política entra en vigor el 28 de diciembre de 2026.
