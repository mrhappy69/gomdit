export function mustEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export const CFG = {
  TELEGRAM_BOT_TOKEN: mustEnv("TELEGRAM_BOT_TOKEN"),
  TELEGRAM_WEBHOOK_SECRET: mustEnv("TELEGRAM_WEBHOOK_SECRET"),
  BASE_URL: mustEnv("BASE_URL"), // e.g. https://your-app.vercel.app
  DATABASE_URL: mustEnv("DATABASE_URL"),
  QSTASH_TOKEN: mustEnv("QSTASH_TOKEN"),
  QSTASH_CURRENT_SIGNING_KEY: mustEnv("QSTASH_CURRENT_SIGNING_KEY"),
  QSTASH_NEXT_SIGNING_KEY: process.env.QSTASH_NEXT_SIGNING_KEY || "",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  OPENAI_MODEL: process.env.OPENAI_MODEL || "gpt-4o-mini",
  ADMIN_USERNAME: mustEnv("ADMIN_USERNAME"),
  ADMIN_PASSWORD: mustEnv("ADMIN_PASSWORD"),
  JWT_SECRET: mustEnv("JWT_SECRET"),
};

export const URLS = {
  worker: () => `${CFG.BASE_URL}/api/worker/process`,
  telegramApi: () => `https://api.telegram.org/bot${CFG.TELEGRAM_BOT_TOKEN}`,
};
