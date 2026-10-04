import { fetchAllFeedbacks, fmtDate, getRange, PERIOD_LABEL, type Kpis, type Period } from "./dashboard-data";

const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function exportCSV(period: Period, kpis: Kpis) {
  const rows = await fetchAllFeedbacks(period);
  const { inicio, fim } = getRange(period);
  const lines = [
    ["Período", PERIOD_LABEL[period], `${fmtDate(inicio, true)} até ${fmtDate(fim, true)}`],
    ["Acessos", kpis.acessos_periodo],
    ["Total de feedbacks", rows.length],
    ["Nota média", kpis.nota_media == null ? "—" : String(kpis.nota_media).replace(".", ",")],
    [],
    ["Data/Hora", "Totem", "Bairro", "Linha", "Categoria", "Nota", "Mensagem"],
    ...rows.map((f) => [
      new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(new Date(f.created_at)),
      f.totem_nome, f.totem_bairro ?? "", f.linha_nome ?? "Não informada", f.categoria_nome, f.nota, f.mensagem,
    ]),
  ];
  const csv = "\uFEFF" + lines.map((l) => l.map(q).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `ontime_relatorio_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
