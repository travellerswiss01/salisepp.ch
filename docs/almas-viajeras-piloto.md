# Almas Viajeras · piloto de 60 días

## Puesta en marcha

1. La página actual usa el catálogo original, sus imágenes y créditos. El nuevo viaje «Mariposa monarca y Angangueo» se basa en la historia de la agencia. Confirmar el año del 20 de febrero, los precios, las condiciones del anticipo, la disponibilidad y los dos puntos de salida antes de anunciarlo. Los otros cinco anuncios son referencias históricas. Editar el catálogo cuando la agencia confirme las salidas.
2. Comprobar el destino del enlace de WhatsApp publicado en el perfil @almasviajerasalmundo desde un teléfono sin enviar mensajes. La página prepara un borrador. No hay envío automático, webhooks ni cobros.
3. Para producción en el proyecto Pages salisepp-ch, usar una base D1 propia dentro del plan gratuito y aplicar database/almas.sql una vez, por separado de las bases de otros negocios. Vincular la base como ALMA_DB y guardar una clave aleatoria larga (mínimo 32 caracteres) como secreto cifrado ALMA_PANEL_KEY. No incluir secretos en Git, enlaces, tickets o mensajes. Separar los recursos de prueba de los de producción. Si falta la base, el catálogo permanece en vista previa. Sin clave, el panel no autoriza el acceso.
4. Verificar con Node 24 mediante `node --test tests/almas*.mjs`. Desplegar la revisión comprobada y validar /api/almas (estado ready), /api/almas-panel (401 sin acceso), el catálogo y los seis destinos en un móvil. Las rutas de las demás aplicaciones permanecen iguales.
5. En /almas-viajeras/panel/ entrar con la clave de la agencia. En Piloto guardar una referencia histórica fiable si existe. El inicio exige dos confirmaciones y solo se programa una vez. El primer día cuenta como día 1 según Ciudad de México. Una pausa no alarga el periodo. Después del día 60 se detienen los eventos y los enlaces hacia WhatsApp. Se conservan el informe y la posibilidad de corregir pagos. No hay renovación ni cargos.
6. En Enlaces seleccionar cada viaje y su campaña. Usar una campaña descriptiva por publicación, sin datos personales. Ejemplo para la historia de febrero, /almas-viajeras/?viaje=monarca&utm_source=instagram&utm_campaign=monarca20. Nunca poner la clave en estos enlaces.

## Rutina de la agencia

- En Solicitudes buscar el folio AV- que aparece en el mensaje recibido. Marcar Recibida o Reservada solo después de comprobar el chat o apartar el lugar. Ingresar Con pago únicamente cuando se haya confirmado el dinero. Si primero entran 1,000 MXN y después otros 1,300 MXN, actualizar el mismo folio a 2,300 MXN acumulados. El historial conserva cada corrección. Verificar el número real de personas. Cancelada retira todo el pago de los totales, por lo que las cancelaciones con importes retenidos se concilian aparte.
- Una visita representa una entrada por pestaña, canal, campaña y viaje de llegada. Una vista representa un detalle distinto. Un clic representa la intención de ir a WhatsApp, deduplicada para los mismos datos de viaje en esa sesión. No es prueba de entrega. No se miden personas únicas ni los visitantes sin consentimiento. Si falta el folio no atribuir la reserva por conjetura. No hay datos personales de contacto en el registro.
- Comparar días y canales equivalentes al inicio, a mitad y al cierre. Descargar CSV de días y folios. Para aproximar el efecto adicional, alternar historias con y sin página en condiciones similares. Comparar plazas pagadas por mil cuentas alcanzadas. Mantener el mismo plazo de seguimiento. No interpretar la facturación atribuida como incremento causal.
- Acordar el plazo de conservación con la agencia antes de abrir al público. Archivar cifras agregadas y revisar la eliminación de datos del piloto una vez conciliados los pagos.

## Retirada

Pausar desde el panel si se detectan datos inexactos. En caso de fallo de la nueva versión, revertir únicamente este cambio en Pages sin eliminar la base. No se necesita crear un servicio en Render ni instalar una API de mensajería.
