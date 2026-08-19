import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"
import envs from "./env"

const pool = new pg.Pool({ connectionString: envs.DB_URL })
const adapter = new PrismaPg(pool)

export const prisma = new PrismaClient({ adapter })