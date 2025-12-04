import { z } from "zod";

const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string().min(1),
});

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  GOOGLE_GEMINI_API_KEY: z.string().min(1),
  REPLICATE_API_TOKEN: z.string().min(1),
});

type ClientEnvShape = z.infer<typeof clientSchema>;
type ServerEnvShape = z.infer<typeof serverSchema>;
const isServer = typeof window === "undefined";

const formatIssues = (issues: z.ZodIssue[]) =>
  issues
    .map((issue) => {
      const path = issue.path.join(".");
      return `${path ? `${path}: ` : ""}${issue.message}`;
    })
    .join(", ");

const parseOrThrow = <T extends z.ZodTypeAny>(
  schema: T,
  data: unknown,
  scope: "client" | "server"
): z.infer<T> => {
  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    const formatted = formatIssues(parsed.error.issues);
    throw new Error(
      `[env] Invalid ${scope} environment variables: ${formatted}`.trim()
    );
  }

  return parsed.data;
};

let clientEnvSingleton: ClientEnvShape | null = null;

const resolveClientEnv = () =>
  parseOrThrow(
    clientSchema,
    {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    },
    "client"
  );

export const getClientEnv = (): ClientEnvShape => {
  if (!clientEnvSingleton) {
    clientEnvSingleton = resolveClientEnv();
  }

  return clientEnvSingleton;
};

let serverEnvSingleton: ServerEnvShape | null = null;

const resolveServerEnv = () =>
  parseOrThrow(
    serverSchema,
    {
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      GOOGLE_GEMINI_API_KEY: process.env.GOOGLE_GEMINI_API_KEY,
      REPLICATE_API_TOKEN: process.env.REPLICATE_API_TOKEN,
    },
    "server"
  );

export const getServerEnv = () => {
  if (!isServer) {
    throw new Error(
      "[env] Attempted to access server-only env vars in a client context."
    );
  }

  if (!serverEnvSingleton) {
    serverEnvSingleton = resolveServerEnv();
  }

  return serverEnvSingleton;
};

let mergedEnvSingleton: Env | null = null;

export const getEnv = (): Env => {
  if (!mergedEnvSingleton) {
    const baseEnv = getClientEnv();
    mergedEnvSingleton = isServer
      ? {
          ...baseEnv,
          ...getServerEnv(),
        }
      : baseEnv;
  }

  return mergedEnvSingleton;
};

export const env = new Proxy(
  {},
  {
    get(_target, prop: string | symbol) {
      return getEnv()[prop as keyof Env];
    },
    ownKeys() {
      return Reflect.ownKeys(getEnv());
    },
    getOwnPropertyDescriptor(_target, prop: string | symbol) {
      const descriptor = Object.getOwnPropertyDescriptor(
        getEnv(),
        prop as keyof Env
      );
      if (descriptor) {
        descriptor.configurable = true;
      }
      return descriptor;
    },
  }
) as Env;

export type ClientEnv = ClientEnvShape;
export type ServerEnv = ServerEnvShape;
export type Env = ClientEnv & Partial<ServerEnv>;

