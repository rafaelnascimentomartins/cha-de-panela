import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const tipo = formData.get("tipo") as string | null; // "casal" ou "qrcode"

    if (!file) {
      return NextResponse.json(
        { error: "Nenhum arquivo enviado." },
        { status: 400 }
      );
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });

    const ext = (path.extname(file.name) || ".png").toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());

    // Se for casal ou qrcode, usa nome fixo e remove arquivo anterior do mesmo tipo
    if (tipo === "casal" || tipo === "qrcode") {
      const prefixo = tipo === "casal" ? "foto-casal" : "qrcode-pix";
      const arquivosExistentes = await fs.readdir(UPLOADS_DIR);

      for (const arquivo of arquivosExistentes) {
        if (arquivo.startsWith(prefixo)) {
          await fs.unlink(path.join(UPLOADS_DIR, arquivo));
        }
      }

      const filename = `${prefixo}${ext}`;
      await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

      // ?v= garante que o navegador atualize a imagem imediatamente sem cache antigo
      return NextResponse.json({
        url: `/uploads/${filename}?v=${Date.now()}`,
      });
    }

    // Fallback caso algum outro upload local use a rota
    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (error) {
    console.error("Erro ao salvar foto localmente:", error);
    return NextResponse.json(
      { error: "Falha ao salvar o arquivo localmente." },
      { status: 500 }
    );
  }
}