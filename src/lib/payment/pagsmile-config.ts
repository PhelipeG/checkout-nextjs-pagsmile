export type PagsmileConfig = {
  appId: string;
  publicKey: string;
  env: "sandbox" | "prod";
};

type RawConfig = { appId?: string; publicKey?: string; env?: string };

/** Sem app_id e public_key devolve null (modo demonstração). Padrão: sandbox. */
export function readPagsmileConfig(raw: RawConfig): PagsmileConfig | null {
  const appId = raw.appId?.trim();
  const publicKey = raw.publicKey?.trim();
  if (!appId || !publicKey) return null;
  return { appId, publicKey, env: raw.env?.trim() === "prod" ? "prod" : "sandbox" };
}
