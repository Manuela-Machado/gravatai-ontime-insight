export type Period = "hoje" | "7d" | "mes";
export type Status = "online" | "manutencao" | "offline";
export type Category = "Atraso de Linha" | "Superlotação" | "Vandalismo/Avaria" | "Elogios";

export const CATEGORIES: Category[] = ["Atraso de Linha", "Superlotação", "Vandalismo/Avaria", "Elogios"];
export const CATEGORY_COLORS: Record<Category, string> = {
  "Atraso de Linha": "var(--chart-1)",
  "Superlotação": "var(--chart-2)",
  "Vandalismo/Avaria": "var(--chart-3)",
  Elogios: "var(--chart-4)",
};

export const STATUS_LABEL: Record<Status, string> = { online: "Online", manutencao: "Manutenção", offline: "Offline" };

export interface Totem { id: string; nome: string; bairro: string; status: Status; ultimoSinal: string; lng: number; lat: number }

export const TOTENS: Totem[] = [
  { id: "T01", nome: "Terminal Centro", bairro: "Centro", status: "online", ultimoSinal: "há 1 min", lng: -50.9919, lat: -29.9443 },
  { id: "T02", nome: "Parada 72", bairro: "Morada do Vale I", status: "online", ultimoSinal: "há 2 min", lng: -51.0006, lat: -29.9218 },
  { id: "T03", nome: "Av. Dorival de Oliveira", bairro: "Morada do Vale II", status: "manutencao", ultimoSinal: "há 3 h", lng: -51.0125, lat: -29.9135 },
  { id: "T04", nome: "Praça Parque dos Anjos", bairro: "Parque dos Anjos", status: "online", ultimoSinal: "há 1 min", lng: -50.9745, lat: -29.9555 },
  { id: "T05", nome: "RS-020 São Jerônimo", bairro: "São Jerônimo", status: "online", ultimoSinal: "há 4 min", lng: -50.9580, lat: -29.9340 },
  { id: "T06", nome: "Escola Itacolomi", bairro: "Itacolomi", status: "offline", ultimoSinal: "há 2 dias", lng: -50.9420, lat: -29.9100 },
  { id: "T07", nome: "Posto Barnabé", bairro: "Barnabé", status: "online", ultimoSinal: "há 1 min", lng: -51.0280, lat: -29.9480 },
  { id: "T08", nome: "UBS Dona Mercedes", bairro: "Dona Mercedes", status: "manutencao", ultimoSinal: "há 6 h", lng: -50.9850, lat: -29.9690 },
  { id: "T09", nome: "Av. Salgado Filho", bairro: "Salgado Filho", status: "online", ultimoSinal: "há 2 min", lng: -51.0060, lat: -29.9520 },
];

export interface Feedback { horario: string; totem: string; linha: string; categoria: Category; estrelas: number; mensagem: string }

const FEEDBACKS: Feedback[] = [
  { horario: "18:04", totem: "Parada 72 — Morada do Vale I", linha: "Morada do Vale / Centro", categoria: "Superlotação", estrelas: 2, mensagem: "Ônibus lotado, não consegui embarcar." },
  { horario: "17:52", totem: "Terminal Centro", linha: "Parque dos Anjos", categoria: "Atraso de Linha", estrelas: 2, mensagem: "Linha atrasou 25 minutos." },
  { horario: "17:40", totem: "Av. Salgado Filho", linha: "Gravataí / Porto Alegre", categoria: "Elogios", estrelas: 5, mensagem: "Motorista muito educado, parabéns!" },
  { horario: "17:31", totem: "Praça Parque dos Anjos", linha: "Parque dos Anjos", categoria: "Vandalismo/Avaria", estrelas: 1, mensagem: "Abrigo da parada com vidro quebrado." },
  { horario: "17:15", totem: "RS-020 São Jerônimo", linha: "São Jerônimo / Centro", categoria: "Atraso de Linha", estrelas: 3, mensagem: "Horário do painel não bateu." },
  { horario: "16:58", totem: "Posto Barnabé", linha: "Barnabé / Centro", categoria: "Elogios", estrelas: 5, mensagem: "Ônibus limpo e pontual." },
  { horario: "16:44", totem: "Parada 72 — Morada do Vale I", linha: "Morada do Vale / Centro", categoria: "Superlotação", estrelas: 1, mensagem: "Precisa de mais carros no pico." },
  { horario: "16:20", totem: "Terminal Centro", linha: "Itacolomi / Centro", categoria: "Atraso de Linha", estrelas: 2, mensagem: "Esperei mais de 30 minutos." },
];

const SCALE: Record<Period, number> = { hoje: 1, "7d": 6.4, mes: 26 };

export function getData(p: Period) {
  const s = SCALE[p];
  const r = (n: number) => Math.round(n * s);
  const categorias = [
    { name: "Atraso de Linha" as Category, value: r(42) },
    { name: "Superlotação" as Category, value: r(35) },
    { name: "Vandalismo/Avaria" as Category, value: r(11) },
    { name: "Elogios" as Category, value: r(24) },
  ];
  const ranking = [
    { name: "Parada 72", value: r(28) },
    { name: "Terminal Centro", value: r(22) },
    { name: "Parque dos Anjos", value: r(14) },
    { name: "São Jerônimo", value: r(10) },
    { name: "Salgado Filho", value: r(7) },
  ];
  const totalFeedbacks = categorias.reduce((a, c) => a + c.value, 0);
  return {
    acessos: r(1240),
    variacao: p === "hoje" ? 8.2 : p === "7d" ? 5.1 : 12.4,
    totalFeedbacks,
    media: p === "hoje" ? 4.2 : p === "7d" ? 4.0 : 3.9,
    categorias,
    ranking,
    feedbacks: FEEDBACKS,
  };
}

export const PERIOD_LABEL: Record<Period, string> = { hoje: "Hoje", "7d": "Últimos 7 dias", mes: "Este Mês" };
