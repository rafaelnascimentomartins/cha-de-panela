import { NextRequest, NextResponse } from "next/server";
import { mkdir, readdir, unlink, writeFile } from "fs/promises";
import path from "path";

const TIPOS_PERMITIDOS = ["casal", "pix"] as const;
type TipoUpload = (typeof TIPOS_PERMITIDOS)[number];

const EXTENSOES_VALIDAS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const arquivo = formData.get("arquivo") as File | null;
    const tipo = formData.get("tipo") as TipoUpload | null;

    if (!arquivo || !tipo || !TIPOS_PERMITIDOS.includes(tipo)) {
      return NextResponse.json(
        { erro: "Arquivo inválido ou tipo não permitido." },
        { status: 400 }
      );
    }

    const extensao = EXTENSOES_VALIDAS[arquivo.type];
    if (!extensao) {
      return NextResponse.json(
        { erro: "Formato não suportado. Envie JPG, PNG, WEBP ou GIF." },
        { status: 400 }
      );
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { erro: "A imagem deve ter no máximo 5 MB." },
        { status: 400 }
      );
    }

    const pastaUploads = path.join(process.cwd(), "public", "uploads");
    await mkdir(pastaUploads, { recursive: true });

    // Remove qualquer foto anterior do mesmo tipo (ex: casal-*.jpg)
    const arquivosExistentes = await readdir(pastaUploads);
    for (const nomeExistente of arquivosExistentes) {
      if (nomeExistente.startsWith(`${tipo}-`)) {
        await unlink(path.join(pastaUploads, nomeExistente)).catch(() => {});
      }
    }

    // Salva a nova foto com timestamp para evitar cache antigo no navegador
    const nomeNovoArquivo = `${tipo}-${Date.now()}.${extensao}`;
    const caminhoCompleto = path.join(pastaUploads, nomeNovoArquivo);

    const bytes = await arquivo.arrayBuffer();
    await writeFile(caminhoCompleto, Buffer.from(bytes));

    return NextResponse.json({
      url: `/uploads/${nomeNovoArquivo}`,
    });
  } catch (error) {
    console.error("Erro no upload local:", error);
    return NextResponse.json(
      { erro: "Falha ao salvar a imagem localmente." },
      { status: 500 }
    );
  }
}