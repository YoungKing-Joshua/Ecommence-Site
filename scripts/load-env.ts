// Import this first in any script that needs the database: loads .env.local then .env.
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ quiet: true });
