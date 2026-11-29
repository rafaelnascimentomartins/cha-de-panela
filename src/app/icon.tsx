import { ImageResponse } from "next/og";
import { siteResource } from "@/core/resources/site";
import fs from "node:fs";
import path from "node:path";

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default async function Icon() {
  let imagemSrc = siteResource.fotoCasal;

  if (imagemSrc.startsWith("/")) {
    const caminhoArquivo = path.join(process.cwd(), "public", imagemSrc);
    const buffer = fs.readFileSync(caminhoArquivo);
    const ext = path.extname(caminhoArquivo).toLowerCase();
    const mime = ext === ".png" ? "image/png" : "image/jpeg";
    imagemSrc = `data:${mime};base64,${buffer.toString("base64")}`;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "9999px",
          overflow: "hidden",
        }}
      >
        <img
          src={imagemSrc}
          alt="Ícone"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    ),
    { ...size }
  );
}