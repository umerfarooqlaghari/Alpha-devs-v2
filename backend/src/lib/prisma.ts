import { PrismaClient } from '@prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';

/**
 * Every serverless instance opens its own pool, by default several connections wide, and a burst such as
 * a site build starts enough instances to use up the database's limit. One connection each is enough:
 * queries inside an instance queue for it. A limit already set in DATABASE_URL is kept.
 */
function databaseUrl(): string | undefined {
    const value = process.env.DATABASE_URL;
    if (!value || !/^postgres(ql)?:\/\//.test(value) || /[?&]connection_limit=/.test(value)) return value;
    return `${value}${value.includes('?') ? '&' : '?'}connection_limit=1&pool_timeout=20`;
}

const url = databaseUrl();
const prisma = new PrismaClient(url ? { datasources: { db: { url } } } : undefined).$extends(withAccelerate());

export default prisma;
