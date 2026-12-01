/**
 * Envío automático de mensajes de WhatsApp.
 *
 * En una página estática no es posible enviar a WhatsApp sin interacción
 * del navegador (los enlaces wa.me siempre abren la app). Para lograr el
 * envío automático y silencioso se usa una pasarela HTTP (webhook) que
 * recibe el mensaje y lo entrega a WhatsApp mediante la API en la nube.
 *
 * Se soportan dos proveedores; basta con configurar uno en el `.env`:
 *
 *   CALLMEBOT_PHONE=526672430592
 *   CALLMEBOT_APIKEY=xxxxxxxx        (se genera siguiendo la nota de abajo)
 *
 *   # o bien, con WhatsApp Cloud API (Meta):
 *   WA_CLOUD_TOKEN=EAAxxxxxxxx
 *   WA_CLOUD_PHONE_ID=1032xxxxxxxx
 *
 * Nota CallMeBot (gratis, 1 minuto): el número que enviará los mensajes
 * debe activarse una sola vez enviando desde ese WhatsApp el texto
 *   "I allow callmebot to send me messages" al +34 644 51 95 19
 * y guardando la API key que responde.
 */

export type Proveedor = "callmebot" | "cloud" | "ninguno";

function config():
  | { proveedor: "callmebot"; phone: string; callmebot: string }
  | { proveedor: "cloud"; token: string; phoneId: string; destino: string }
  | { proveedor: "ninguno" } {
  const env = import.meta.env as Record<string, string | undefined>;
  const phone = env.CALLMEBOT_PHONE?.trim();
  const callmebot = env.CALLMEBOT_APIKEY?.trim();
  if (phone && callmebot)
    return { proveedor: "callmebot" as const, phone: phone!, callmebot: callmebot! };
  const token = env.WA_CLOUD_TOKEN?.trim();
  const phoneId = env.WA_CLOUD_PHONE_ID?.trim();
  const destino = (phone ?? "526672430592")!;
  if (token && phoneId)
    return {
      proveedor: "cloud" as const,
      token: token!,
      phoneId: phoneId!,
      destino,
    };
  return { proveedor: "ninguno" };
}

/** true si hay pasarela configurada para el envío automático. */
export const envioAutomaticoDisponible = config().proveedor !== "ninguno";

/** Número visible del novio, por si se necesita mostrarlo o usar wa.me. */
export const WHATSAPP_DESTINO = "526672430592";

/**
 * Envía el mensaje automáticamente al WhatsApp del novio.
 * Devuelve true si la pasarela aceptó el mensaje.
 */
export async function enviarWhatsApp(texto: string): Promise<boolean> {
  const cfg = config();
  if (cfg.proveedor === "callmebot") {
    const url =
      `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(cfg.phone)}` +
      `&text=${encodeURIComponent(texto)}&apikey=${encodeURIComponent(cfg.callmebot)}`;
    const res = await fetch(url, { method: "GET" });
    return res.ok;
  }
  if (cfg.proveedor === "cloud") {
    const res = await fetch(`https://graph.facebook.com/v21.0/${cfg.phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cfg.destino,
        type: "text",
        text: { preview_url: false, body: texto },
      }),
    });
    return res.ok;
  }
  return false;
}

/** Enlace wa.me de respaldo (abre la app con el texto listo). */
export function enlaceWaMe(texto: string): string {
  return `https://wa.me/${WHATSAPP_DESTINO}?text=${encodeURIComponent(texto)}`;
}
