import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Period = "hoje" | "7dias" | "mes";
export const PERIOD_LABEL: Record<Period, string> = { hoje: "Hoje", "7dias": "Últimos 7 dias", mes: "Este Mês" };
export type Status = "online" | "manutencao" | "offline";
export const STATUS_LABEL: Record<Status, string> = { online: "Online", manutencao: "Manutenção", offline: "Offline" };

const TZ = "America/Sao_Paulo";
const SP_OFFSET_MS = 3 * 3600 * 1000; // Brasil sem horário de verão (UTC-3)

export function getRange(period: Period) {
  const now = new Date();
  const sp = new Date(now.getTime() - SP_OFFSET_MS); // campos UTC = hora local SP
  let startSp: number;
  if (period === "hoje") startSp = Date.UTC(sp.getUTCFullYear(), sp.getUTCMonth(), sp.getUTCDate());
  else if (period === "mes") startSp = Date.UTC(sp.getUTCFullYear(), sp.getUTCMonth(), 1);
  else return { inicio: new Date(now.getTime() - 7 * 86400000).toISOString(), fim: now.toISOString() };
  return { inicio: new Date(startSp + SP_OFFSET_MS).toISOString(), fim: now.toISOString() };
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase.rpc as any)(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data as T;
}

export type Kpis = {
  acessos_periodo: number; variacao_pct: number | null; feedbacks_total: number; nota_media: number | null;
  totens_online: number; totens_manutencao: number; totens_offline: number;
};
export type CatRow = { categoria_id: string; nome: string; cor: string; total: number; percentual: number };
export type RankRow = { totem_id: string; totem_nome: string; total: number };
export type Rec = { linha_nome: string; categoria_id: string; categoria_nome: string; hora_inicio: number; total: number };
export type Feedback = {
  created_at: string; nota: number; mensagem: string; categoria_id: string; categoria_nome: string; categoria_cor: string;
  totem_nome: string; totem_bairro: string | null; linha_codigo: string | null; linha_nome: string | null;
};
export type Totem = { id: string; nome: string; bairro: string | null; lat: number; lng: number; status: Status; last_seen_at: string | null };

const live = { refetchInterval: 10000, refetchIntervalInBackground: false } as const;

export const dashboardQuery = (period: Period) =>
  queryOptions({
    queryKey: ["dashboard", period],
    ...live,
    queryFn: async () => {
      const { inicio, fim } = getRange(period);
      const a = { p_inicio: inicio, p_fim: fim };
      const [k, cats, rank, rec, fbs] = await Promise.all([
        rpc<Kpis[]>("dashboard_kpis", a),
        rpc<CatRow[]>("dashboard_feedbacks_por_categoria", a),
        rpc<RankRow[]>("dashboard_totens_reclamacoes", { ...a, p_limite: 5 }),
        rpc<Rec[]>("dashboard_recomendacao", a),
        rpc<Feedback[]>("ultimos_feedbacks", { ...a, p_limite: 20, p_offset: 0 }),
      ]);
      const kpis: Kpis = k?.[0] ?? { acessos_periodo: 0, variacao_pct: null, feedbacks_total: 0, nota_media: null, totens_online: 0, totens_manutencao: 0, totens_offline: 0 };
      return { kpis, cats: cats ?? [], rank: rank ?? [], rec: rec?.[0] ?? null, feedbacks: fbs ?? [] };
    },
  });

export const totensQuery = () =>
  queryOptions({ queryKey: ["painel_totens"], ...live, queryFn: async () => (await rpc<Totem[]>("painel_totens", {})) ?? [] });

export async function fetchAllFeedbacks(period: Period) {
  const { inicio, fim } = getRange(period);
  const all: Feedback[] = [];
  for (let off = 0; ; off += 1000) {
    const page = await rpc<Feedback[]>("ultimos_feedbacks", { p_inicio: inicio, p_fim: fim, p_limite: 1000, p_offset: off });
    all.push(...(page ?? []));
    if (!page || page.length < 1000) break;
  }
  return all;
}

export function fmtDate(iso: string, withDay: boolean) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", ...(withDay ? { day: "2-digit", month: "2-digit" } : {}) })
    .format(new Date(iso)).replace(",", "");
}

export function seenAgo(iso: string | null) {
  if (!iso) return "nunca visto";
  const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `visto há ${m} min`;
  const h = Math.floor(m / 60);
  return h < 24 ? `visto há ${h} h` : `visto há ${Math.floor(h / 24)} d`;
}
