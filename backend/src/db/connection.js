import fs from "fs";
import path from "path";
import tls from "tls";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
if (!process.env.DB_HOST || !process.env.DB_NAME) {
  dotenv.config({ path: path.join(__dirname, "../../.env") });
}

const DB_HOST = process.env.DB_HOST?.trim();
const DB_USER = process.env.DB_USER?.trim();
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME?.trim();
const DB_PORT = Number(process.env.DB_PORT || (DB_HOST === "localhost" ? 3306 : 4000));

if (!DB_HOST || !DB_USER || !DB_NAME) {
  console.error(
    `[DB CONFIG ERROR] Missing required database environment variables (DB_HOST=${Boolean(DB_HOST)}, DB_USER=${Boolean(DB_USER)}, DB_NAME=${Boolean(DB_NAME)}). Check Render/environment configuration.`
  );
} else if (DB_NAME.toLowerCase() === "sys") {
  console.error(
    `[DB CONFIG ERROR] DB_NAME is set to "sys". It must be set to your application database (e.g. "pulse_db").`
  );
}

function resolveSslCa() {
  const rawCa = process.env.DB_SSL_CA?.trim();
  const candidates = [];

  if (rawCa) {
    if (rawCa.includes("-----BEGIN CERTIFICATE-----")) {
      candidates.push(rawCa.replace(/\\n/g, "\n"));
    } else if (fs.existsSync(rawCa)) {
      candidates.push(fs.readFileSync(rawCa, "utf8"));
    }
  }

  const localCertPaths = [
    path.join(__dirname, "../../certs/isrgrootx1.pem"),
    path.join(__dirname, "../../../isrgrootx1.pem"),
  ];
  for (const certPath of localCertPaths) {
    if (fs.existsSync(certPath)) {
      candidates.push(fs.readFileSync(certPath, "utf8"));
    }
  }

  return Array.from(new Set([...tls.rootCertificates, ...candidates]));
}

const isLocalHost =
  !DB_HOST || ["localhost", "127.0.0.1", "::1"].includes(DB_HOST.toLowerCase());
const useSsl = process.env.DB_SSL === "true" || !isLocalHost;

const poolConfig = {
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  port: DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
};

if (useSsl) {
  poolConfig.ssl = {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
    ca: resolveSslCa(),
  };
}

export const pool = mysql.createPool(poolConfig);

export async function verifyDatabaseConnection() {
  if (!DB_HOST || !DB_USER || !DB_NAME) {
    throw new Error(
      "Database environment variables (DB_HOST, DB_USER, DB_NAME) are not fully configured."
    );
  }
  const [rows] = await pool.query("SELECT DATABASE() AS db");
  const activeDb = rows[0]?.db;
  if (!activeDb) {
    throw new Error("Database connection succeeded but no active database was selected.");
  }
  if (activeDb.toLowerCase() === "sys" || activeDb !== DB_NAME) {
    throw new Error(
      `Connected to unexpected database "${activeDb}" (expected "${DB_NAME}").`
    );
  }
  return activeDb;
}
