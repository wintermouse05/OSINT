import {PostgresDatabase,migrate} from '../infrastructure/dist/index.js';

if (!process.env.DATABASE_URL) throw new Error('Cần cấp DATABASE_URL cho migration.');
const database = new PostgresDatabase({connectionString: process.env.DATABASE_URL},process.env.OSINT_DB_SCHEMA ?? 'public');
try {await migrate(database); process.stdout.write('Migration PostgreSQL hoàn tất.\n');}
finally {await database.close();}
