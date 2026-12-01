const LADO_MAXIMO = 1920;
const CALIDAD_WEB = 0.85;
const PESO_DIRECTO = 3 * 1024 * 1024; // ≤ 3 MB se conserva el original
const DIMENSION_DIRECTA = 2200;

/**
 * Prepara una fotografía para subirla:
 * - Si ya es ligera y de tamaño razonable, se conserva el archivo original.
 * - Si es muy grande, se genera una versión web (máx. 1920 px, JPEG 85 %).
 * - Videos, GIF y formatos que el navegador no puede procesar (HEIC)
 *   se suben tal cual.
 * Ante cualquier error devuelve el archivo original.
 */
export async function optimizarImagen(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  if (file.type === "image/gif" || /hei[cf]/i.test(file.type)) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const mayor = Math.max(bitmap.width, bitmap.height);
    if (file.size <= PESO_DIRECTO && mayor <= DIMENSION_DIRECTA) {
      bitmap.close();
      return file;
    }
    const escala = Math.min(1, LADO_MAXIMO / mayor);
    const ancho = Math.max(1, Math.round(bitmap.width * escala));
    const alto = Math.max(1, Math.round(bitmap.height * escala));
    const canvas = document.createElement("canvas");
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, ancho, alto);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", CALIDAD_WEB)
    );
    if (!blob) return file;
    const nombre = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], nombre, { type: "image/jpeg" });
  } catch {
    return file;
  }
}
