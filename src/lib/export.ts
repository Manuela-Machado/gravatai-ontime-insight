import { getData, PERIOD_LABEL, TOTENS, type Period } from "./mock-data";

function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function exportCSV(p: Period) {
  const d = getData(p);
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows: (string | number)[][] = [
    ["Painel OnTime Gravataí", PERIOD_LABEL[p]],
    [],
    ["Total de acessos", d.acessos],
    ["Feedbacks recebidos", d.totalFeedbacks],
    ["Média de estrelas", d.media.toFixed(1).replace(".", ",")],
    [],
    ["Categoria", "Quantidade"],
    ...d.categorias.map((c) => [c.name, c.value]),
    [],
    ["Horário", "Totem/Local", "Linha", "Categoria", "Estrelas", "Mensagem"],
    ...d.feedbacks.map((f) => [f.horario, f.totem, f.linha, f.categoria, f.estrelas, f.mensagem]),
  ];
  const csv = "\uFEFF" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `ontime-gravatai-${p}.csv`);
}

export async function exportPDF(p: Period) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const d = getData(p);
  const doc = new jsPDF();
  doc.setFontSize(15);
  doc.text("Secretaria de Mobilidade Urbana — Painel OnTime Gravataí", 14, 18);
  doc.setFontSize(10);
  doc.text(`Período: ${PERIOD_LABEL[p]}  ·  Gerado em ${new Date().toLocaleString("pt-BR")}`, 14, 25);
  const green: [number, number, number] = [46, 125, 50];
  autoTable(doc, {
    startY: 32, head: [["Indicador", "Valor"]], headStyles: { fillColor: green },
    body: [
      ["Totens online / manutenção / offline", `${TOTENS.filter((t) => t.status === "online").length} / ${TOTENS.filter((t) => t.status === "manutencao").length} / ${TOTENS.filter((t) => t.status === "offline").length}`],
      ["Total de acessos", d.acessos.toLocaleString("pt-BR")],
      ["Feedbacks recebidos", String(d.totalFeedbacks)],
      ["Média de estrelas", `${d.media.toFixed(1)} / 5,0`],
      ...d.categorias.map((c) => [c.name, String(c.value)]),
    ],
  });
  autoTable(doc, {
    head: [["Horário", "Totem/Local", "Linha", "Categoria", "Estrelas", "Mensagem"]],
    headStyles: { fillColor: green }, styles: { fontSize: 8 },
    body: d.feedbacks.map((f) => [f.horario, f.totem, f.linha, f.categoria, String(f.estrelas), f.mensagem]),
  });
  doc.save(`ontime-gravatai-${p}.pdf`);
}
