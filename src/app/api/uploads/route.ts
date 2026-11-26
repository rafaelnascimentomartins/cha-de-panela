import fs from "fs/promises";
import path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "temp_base", "uploads");

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const file = searchParams.get("file");

    if (!file) {
      return new Response("Arquivo não informado", { status: 400 });
    }

    const safeName = path.basename(file);
    const filePath = path.join(UPLOADS_DIR, safeName);
    const fileBuffer = await fs.readFile(filePath);

    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    return new Response(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Erro ao ler imagem:", error);
    return new Response("Imagem não encontrada", { status: 404 });
  }
}