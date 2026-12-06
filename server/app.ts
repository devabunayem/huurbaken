import crypto from "node:crypto";
import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import { MongoClient, type Db } from "mongodb";
import { ADMIN_COOKIE_NAME } from "../src/lib/admin/session";
import { bulkUpdateLeadsSchema, loginSchema, updateLeadSchema } from "../src/lib/admin/schemas";
import { computeIndicativeEstimate } from "../src/lib/estimate";
import { leadSubmissionSchema } from "../src/lib/validations/lead";
import {
  jwtAdminMiddleware,
  type AuthenticatedRequest,
} from "./middleware/jwtAuth";

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let mongoClient: MongoClient | null = null;

async function getExpressDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB || "huurbaken";
  if (!uri) throw new Error("MONGODB_URI missing");
  if (!mongoClient) {
    mongoClient = new MongoClient(uri, { maxPoolSize: 10 });
    await mongoClient.connect();
  }
  return mongoClient.db(dbName);
}

function hashValue(val: string): string {
  const salt = process.env.RATE_LIMIT_SALT || "";
  return crypto.createHash("sha256").update(`${val}:${salt}`).digest("hex");
}

async function checkMongoRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<boolean> {
  const db = await getExpressDb();
  const col = db.collection("rate_limits");
  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs);
  const existing = await col.findOne({ key });

  if (!existing || (existing.windowStart as Date) < cutoff) {
    await col.updateOne(
      { key },
      {
        $set: {
          key,
          windowStart: now,
          expiresAt: new Date(now.getTime() + windowMs),
          count: 1,
        },
      },
      { upsert: true }
    );
    return true;
  }

  if ((existing.count as number) >= maxRequests) return false;
  await col.updateOne({ key }, { $inc: { count: 1 } });
  return true;
}

function generateReference(): string {
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += REF_ALPHABET[bytes[i] % REF_ALPHABET.length];
  }
  return `HB-${code}`;
}

export function createExpressApp() {
  const app = express();

  app.use(helmet());
  app.use(cookieParser());
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, engine: "express" });
  });

  // Public lead submission
  app.post("/api/leads", async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
        res.status(200).json({ ok: true, reference: "HB-000000", estimate: null });
        return;
      }

      const ip = req.ip || "unknown";
      const allowed = await checkMongoRateLimit(
        `lead:${hashValue(ip)}`,
        5,
        60 * 60 * 1000
      );
      if (!allowed) {
        res.status(429).json({ error: "too_many_requests" });
        return;
      }

      const parsed = leadSubmissionSchema.safeParse(body);
      if (!parsed.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] || "form");
          if (!fieldErrors[key]) fieldErrors[key] = issue.message;
        }
        res.status(400).json({ error: "validation_error", fieldErrors });
        return;
      }

      const data = parsed.data;
      const estimate = computeIndicativeEstimate(
        data.propertyType,
        data.isRented,
        data.monthlyRent ?? null
      );
      const db = await getExpressDb();
      const nowIso = new Date().toISOString();
      const id = crypto.randomUUID();
      const reference = generateReference();

      await db.collection("leads").insertOne({
        id,
        reference,
        created_at: nowIso,
        updated_at: nowIso,
        contacted_at: null,
        consent_at: nowIso,
        locale: data.locale,
        postcode: data.postcode,
        house_number: data.houseNumber,
        street: data.street,
        city: data.city,
        address: `${data.houseNumber} · ${data.street}, ${data.city}`,
        property_type: data.propertyType,
        unit_count: data.propertyType === "building" ? data.units ?? null : null,
        is_rented: data.isRented,
        tenant_status: data.isRented ? "rented" : "empty",
        monthly_rent: data.isRented ? data.monthlyRent ?? null : null,
        lease_type: data.isRented ? data.leaseType || null : null,
        estimate_min: estimate?.min ?? null,
        estimate_max: estimate?.max ?? null,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role || null,
        best_time: data.bestTime || null,
        message: data.message || null,
        notes: null,
        consent: true,
        status: "new",
        source: "web",
      });

      await db.collection("lead_events").insertOne({
        id: crypto.randomUUID(),
        lead_id: id,
        type: "created",
        from_status: null,
        to_status: "new",
        note: null,
        actor_email: "express-api",
        created_at: nowIso,
      });

      res.status(201).json({ ok: true, reference, estimate });
    } catch {
      res.status(500).json({ error: "server_error" });
    }
  });

  // Admin Login -> signs JWT via jsonwebtoken
  app.post("/api/admin/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid email or password" });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const allowed = await checkMongoRateLimit(
      `login:${hashValue(`${req.ip || "unknown"}:${email}`)}`,
      5,
      15 * 60 * 1000
    );
    if (!allowed) {
      res
        .status(429)
        .json({ error: "Too many sign-in attempts. Please wait 15 minutes." });
      return;
    }

    const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "";
    const secret = process.env.ADMIN_SESSION_SECRET || "";

    if (email !== adminEmail || parsed.data.password !== adminPassword) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = jwt.sign({ email: adminEmail, role: "admin" }, secret, {
      algorithm: "HS256",
      expiresIn: "12h",
    });

    res.cookie(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 12 * 60 * 60 * 1000,
    });
    res.json({ ok: true, token });
  });

  app.post("/api/admin/logout", (_req, res) => {
    res.clearCookie(ADMIN_COOKIE_NAME, { path: "/" });
    res.json({ ok: true });
  });

  // JWT-protected Admin Routes
  app.get("/api/admin/leads", jwtAdminMiddleware, async (req, res) => {
    const db = await getExpressDb();
    const leads = await db
      .collection("leads")
      .find({}, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .limit(100)
      .toArray();
    res.json({ leads, total: leads.length, counts: { all: leads.length } });
  });

  app.patch(
    "/api/admin/leads",
    jwtAdminMiddleware,
    async (req: AuthenticatedRequest, res) => {
      const parsed = bulkUpdateLeadsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid payload" });
        return;
      }
      const db = await getExpressDb();
      await db
        .collection("leads")
        .updateMany(
          { id: { $in: parsed.data.ids } },
          { $set: { status: parsed.data.status, updated_at: new Date().toISOString() } }
        );
      res.json({ ok: true });
    }
  );

  app.patch(
    "/api/admin/leads/:id",
    jwtAdminMiddleware,
    async (req: AuthenticatedRequest, res) => {
      const parsed = updateLeadSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid payload" });
        return;
      }
      const db = await getExpressDb();
      const id = String(req.params.id);
      await db.collection("leads").updateOne(
        { id },
        {
          $set: {
            ...(parsed.data.status ? { status: parsed.data.status } : {}),
            ...(parsed.data.notes !== undefined
              ? { notes: parsed.data.notes }
              : {}),
            updated_at: new Date().toISOString(),
          },
        }
      );
      const lead = await db
        .collection("leads")
        .findOne({ id }, { projection: { _id: 0 } });
      res.json({ lead, events: [] });
    }
  );

  app.delete("/api/admin/leads/:id", jwtAdminMiddleware, async (req, res) => {
    const db = await getExpressDb();
    const id = String(req.params.id);
    await db.collection("leads").deleteOne({ id });
    await db.collection("lead_events").deleteMany({ lead_id: id });
    res.json({ ok: true });
  });

  return app;
}
