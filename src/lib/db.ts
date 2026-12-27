// Tiny storage layer for orders and email signups.
//  - With DATABASE_URL set  -> PostgreSQL (use this for the live site: Neon, Supabase, etc.)
//  - Without it             -> a JSON file (fine for local development and demos)
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { Pool } from "pg";
import type { OrderStatus, PaymentMethod } from "./config";

export type OrderItem = {
  productId: string;
  name: string;
  color?: string;
  size?: string;
  free?: string;
  qty: number;
  price: number;
};

export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  walletNumber?: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    city: string;
    postalCode?: string;
    note?: string;
  };
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
};

export type Subscriber = { email: string; topic: string; createdAt: string };

const usePg = !!process.env.DATABASE_URL;

// ---------------- PostgreSQL ----------------
let pool: Pool | null = null;
let ready: Promise<void> | null = null;

async function pg(): Promise<Pool> {
  if (!pool) {
    const { Pool } = await import("pg");
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      // Most hosted databases need SSL. Set DATABASE_SSL=false for a local Postgres.
      ssl: process.env.DATABASE_SSL === "false" ? undefined : { rejectUnauthorized: false },
      max: 3,
    });
  }
  if (!ready) {
    ready = (async () => {
      await pool!.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id text PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT now(),
          status text NOT NULL,
          data jsonb NOT NULL
        );
        CREATE TABLE IF NOT EXISTS subscribers (
          email text NOT NULL,
          topic text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (email, topic)
        );
      `);
    })();
  }
  await ready;
  return pool;
}

// ---------------- JSON file ----------------
type FileShape = { orders: Order[]; subscribers: Subscriber[] };
const FILE = path.join(process.env.VERCEL || process.env.NETLIFY ? os.tmpdir() : path.join(process.cwd(), ".data"), "store.json");

async function readFile(): Promise<FileShape> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as FileShape;
  } catch {
    return { orders: [], subscribers: [] };
  }
}
async function writeFile(data: FileShape) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
}

// ---------------- Public API ----------------
export async function saveOrder(order: Order): Promise<void> {
  if (usePg) {
    const db = await pg();
    await db.query("INSERT INTO orders (id, created_at, status, data) VALUES ($1, $2, $3, $4)", [
      order.id,
      order.createdAt,
      order.status,
      JSON.stringify(order),
    ]);
    return;
  }
  const data = await readFile();
  data.orders.unshift(order);
  await writeFile(data);
}

export async function listOrders(): Promise<Order[]> {
  if (usePg) {
    const db = await pg();
    const res = await db.query("SELECT data, status FROM orders ORDER BY created_at DESC LIMIT 500");
    return res.rows.map((r) => ({ ...(r.data as Order), status: r.status as OrderStatus }));
  }
  return (await readFile()).orders;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<boolean> {
  if (usePg) {
    const db = await pg();
    const res = await db.query(
      "UPDATE orders SET status = $2, data = jsonb_set(data, '{status}', to_jsonb($2::text)) WHERE id = $1",
      [id, status],
    );
    return (res.rowCount ?? 0) > 0;
  }
  const data = await readFile();
  const o = data.orders.find((x) => x.id === id);
  if (!o) return false;
  o.status = status;
  await writeFile(data);
  return true;
}

export async function saveSubscriber(email: string, topic: string): Promise<void> {
  if (usePg) {
    const db = await pg();
    await db.query("INSERT INTO subscribers (email, topic) VALUES ($1, $2) ON CONFLICT DO NOTHING", [
      email.toLowerCase(),
      topic,
    ]);
    return;
  }
  const data = await readFile();
  const e = email.toLowerCase();
  if (!data.subscribers.some((s) => s.email === e && s.topic === topic)) {
    data.subscribers.push({ email: e, topic, createdAt: new Date().toISOString() });
    await writeFile(data);
  }
}
