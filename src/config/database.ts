import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"
import envs from "./env"

// Parser para que PostgreSQL BIGINT (OID 20 de tablas creadas por Django) se convierta a number en JS
pg.types.setTypeParser(20, (val) => (val === null ? null : parseInt(val, 10)));

const pool = new pg.Pool({ connectionString: envs.DB_URL })
const adapter = new PrismaPg(pool)

export const prisma = new PrismaClient({ adapter })