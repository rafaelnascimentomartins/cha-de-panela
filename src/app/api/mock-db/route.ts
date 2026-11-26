import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const TEMP_DIR = path.join(process.cwd(), "temp_base");
const DB_FILE = path.join(TEMP_DIR, "db.json");

const INITIAL_DB = {
  products: [
    {
      id: "1",
      title: "Jogo de Panelas Antiaderente",
      description: "Conjunto com 5 peças na cor preta ou grafite.",
      price: 289.9,
      categoryId: "cozinha",
      imageUrl: "https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?w=500&q=80",
      guestId: null,
      reservedMessage: "",
      links: [
        { label: "Shopee", url: "https://shopee.com.br" },
        { label: "Mercado Livre", url: "https://mercadolivre.com.br" },
      ],
    },
    {
      id: "2",
      title: "Cafeteira Elétrica",
      description: "110v, jarra de vidro para até 15 xícaras.",
      price: 159.0,
      categoryId: "eletro",
      imageUrl: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500&q=80",
      guestId: "11999999999",
      reservedMessage: "Felicidades ao casal!",
      links: [{ label: "Shopee", url: "https://shopee.com.br" }],
    },
    {
      id: "3",
      title: "Kit Toalhas de Banho",
      description: "Algodão egípcio, tons neutros (bege ou branco).",
      price: 120.0,
      categoryId: "cama-mesa-banho",
      imageUrl: "https://images.unsplash.com/photo-1616627561950-9f746e330187?w=500&q=80",
      guestId: null,
      reservedMessage: "",
      links: [{ label: "Mercado Livre", url: "https://mercadolivre.com.br" }],
    },
  ],
  guests: [
    {
      id: "11999999999",
      name: "Convidado Exemplo",
      phone: "(11) 99999-9999",
    },
  ],
  admin: {
    username: "admin",
    password: "123",
  },
};

async function ensureDb() {
  await fs.mkdir(TEMP_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), "utf-8");
  }
}

export async function GET() {
  await ensureDb();
  const content = await fs.readFile(DB_FILE, "utf-8");
  return NextResponse.json(JSON.parse(content));
}

export async function POST(request: Request) {
  await ensureDb();
  const body = await request.json();
  await fs.writeFile(DB_FILE, JSON.stringify(body, null, 2), "utf-8");
  return NextResponse.json({ ok: true });
}