import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const neonEndpoint = neonConfig.fetchEndpoint;
neonConfig.fetchEndpoint = (host, port, options) => {
	if (host === "127.0.0.1") return "http://127.0.0.1:4444/sql";
	return typeof neonEndpoint === "string" ? neonEndpoint : neonEndpoint(host, port, options);
};

export function connectDatabase(url: string) {
	return drizzle(neon(url), { schema });
}

export type Database = ReturnType<typeof connectDatabase>;
