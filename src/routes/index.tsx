import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertCircle, Bus, Download, Lightbulb, MonitorSmartphone, MousePointerClick, Star, TrendingUp, TrendingDown, MessageSquareText } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { dashboardQuery, totensQuery, fmtDate, seenAgo, PERIOD_LABEL, STATUS_LABEL, type Period, type Status } from "@/lib/dashboard-data";
import { exportCSV } from "@/lib/export";
import { cn } from "@/lib/utils";

const TotemMap = lazy(() => import("@/components/dashboard/TotemMap"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Painel OnTime Gravataí — Mobilidade Urbana" },
      { name: "description", content: "Painel de gestão dos totens OnTime da Secretaria de Mobilidade Urbana de Gravataí." },
      { property: "og:title", content: "Painel OnTime Gravataí — Mobilidade Urbana" },
      { property: "og:description", content: "Status dos totens, feedbacks de passageiros e insights da frota de Gravataí." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const DOT: Record<Status, string> = { online: "bg-success", manutencao: "bg-warning", offline: "bg-destructive" };

function Card({ className, children, onClick }: { className?: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cn("rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)]", onClick && "cursor-pointer transition hover:border-primary/40 hover:shadow-md", className)}>
      {children}
    </div>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("h-3.5 w-3.5", i <= n ? "fill-warning text-warning" : "text-border")} />
      ))}
    </span>
  );
}

const SUGESTAO: Record<string, string> = {
  superlotacao: "Alocar veículo de maior capacidade para a frota deste horário.",
  atraso: "Revisar a tabela de horários e o cumprimento de partidas nesta faixa.",
};

function Dashboard() {
  const [period, setPeriod] = useState<Period>("hoje");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<string>("Todas");
  const [exporting, setExporting] = useState(false);
  const q = useQuery(dashboardQuery(period));
  const tq = useQuery(totensQuery());
  const d = q.data;
  const totens = tq.data ?? [];
  const k = d?.kpis;
  const count: Record<Status, number> = { online: k?.totens_online ?? 0, manutencao: k?.totens_manutencao ?? 0, offline: k?.totens_offline ?? 0 };
  const feedbacks = d?.feedbacks ?? [];
  const chips = Array.from(new Map(feedbacks.map((f) => [f.categoria_id, f.categoria_nome])).entries());
  const rows = filter === "Todas" ? feedbacks : feedbacks.filter((f) => f.categoria_id === filter);
  const loading = q.isPending;
  const liveOk = !q.isError && !tq.isError && !!d;
  const withDay = period !== "hoje";
  const media = k?.nota_media == null ? null : Number(k.nota_media);
  const doExport = async () => {
    if (!k) return;
    setExporting(true);
    try { await exportCSV(period, k); } catch (e) { toast.error("Não foi possível gerar o relatório. Tente novamente."); console.error(e); }
    finally { setExporting(false); }
  };
  const Sk = ({ c }: { c: string }) => <Skeleton className={c} />;

  return (
    <div className="min-h-screen bg-background">
      <div className="h-1 bg-gradient-to-r from-primary to-secondary" />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 md:px-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><Bus className="h-5 w-5" /></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Prefeitura de Gravataí</p>
              <h1 className="font-display text-xl font-semibold text-foreground md:text-2xl">Secretaria de Mobilidade Urbana — Painel OnTime Gravataí</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg border bg-card p-1">
              {(Object.keys(PERIOD_LABEL) as Period[]).map((p) => (
                <button key={p} onClick={() => setPeriod(p)} className={cn("rounded-md px-3 py-1.5 text-sm font-medium transition", period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {PERIOD_LABEL[p]}
                </button>
              ))}
            </div>
            <Button variant="outline" className="gap-2" onClick={doExport} disabled={!k || exporting}><Download className="h-4 w-4" />{exporting ? "Gerando..." : "Exportar Relatório"}</Button>
          </div>
        </header>

        {(q.isError || tq.isError) && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-foreground">
            <AlertCircle className="mt-0.5 h-4 w-4 text-destructive" />
            <span>Não foi possível carregar os dados agora. Tentaremos de novo automaticamente em alguns segundos.</span>
          </div>
        )}

        <section className="grid gap-4 md:grid-cols-3">
          <Card onClick={() => setOpen(true)}>
            <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Status dos Totens</span><MonitorSmartphone className="h-4 w-4" /></div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {(["online", "manutencao", "offline"] as Status[]).map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <span className={cn("h-2.5 w-2.5 rounded-full", DOT[s])} />
                  {loading ? <Sk c="h-7 w-6" /> : <span className="font-display text-2xl font-semibold tabular-nums">{count[s]}</span>}
                  <span className="text-sm text-muted-foreground">{STATUS_LABEL[s]}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-primary">Clique para ver detalhes →</p>
          </Card>
          <Card>
            <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Total de Acessos</span><MousePointerClick className="h-4 w-4" /></div>
            {loading ? <Sk c="mt-3 h-9 w-28" /> : <p className="mt-3 font-display text-3xl font-semibold tabular-nums">{(k?.acessos_periodo ?? 0).toLocaleString("pt-BR")}</p>}
            {!loading && (k?.variacao_pct == null
              ? <p className="mt-2 text-xs text-muted-foreground">sem dados anteriores</p>
              : Number(k.variacao_pct) >= 0
                ? <p className="mt-2 flex items-center gap-1 text-xs text-success"><TrendingUp className="h-3.5 w-3.5" />+{Number(k.variacao_pct).toLocaleString("pt-BR")}% vs. período anterior</p>
                : <p className="mt-2 flex items-center gap-1 text-xs text-destructive"><TrendingDown className="h-3.5 w-3.5" />{Number(k.variacao_pct).toLocaleString("pt-BR")}% vs. período anterior</p>)}
          </Card>
          <Card>
            <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Feedbacks Recebidos</span><MessageSquareText className="h-4 w-4" /></div>
            <div className="mt-3 flex items-baseline gap-3">
              {loading ? <Sk c="h-9 w-20" /> : <p className="font-display text-3xl font-semibold tabular-nums">{(k?.feedbacks_total ?? 0).toLocaleString("pt-BR")}</p>}
              <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">{media == null ? "—" : media.toFixed(1).replace(".", ",")}</span> / 5,0</p>
            </div>
            <div className="mt-2"><Stars n={media == null ? 0 : Math.round(media)} /></div>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-5">
          <div className="grid gap-4 lg:col-span-3">
            <Card>
              <h2 className="font-display font-semibold">Feedbacks por categoria</h2>
              {loading ? <Sk c="mt-2 h-52 w-full" /> : (d?.cats.length ?? 0) === 0 ? <p className="grid h-52 place-items-center text-sm text-muted-foreground">Nenhum feedback no período</p> : (
              <div className="mt-2 flex flex-col items-center gap-4 sm:flex-row">
                <div className="h-52 w-full sm:w-1/2">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={d!.cats.map((c) => ({ ...c, total: Number(c.total) }))} dataKey="total" nameKey="nome" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
                        {d!.cats.map((c) => <Cell key={c.categoria_id} fill={c.cor} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="w-full space-y-2 sm:w-1/2">
                  {d!.cats.map((c) => (
                    <li key={c.categoria_id} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c.cor }} />{c.nome}</span>
                      <span className="font-semibold tabular-nums">{Number(c.percentual).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</span>
                    </li>
                  ))}
                </ul>
              </div>)}
            </Card>
            <Card>
              <h2 className="font-display font-semibold">Totens com mais reclamações</h2>
              <div className="mt-3 h-52">
                {loading ? <Sk c="h-full w-full" /> : (d?.rank.length ?? 0) === 0 ? <p className="grid h-full place-items-center text-sm text-muted-foreground">Nenhuma reclamação no período</p> : (
                <ResponsiveContainer>
                  <BarChart data={d!.rank.map((r) => ({ name: r.totem_nome, value: Number(r.total) }))} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <CartesianGrid horizontal={false} stroke="var(--border)" />
                    <XAxis type="number" allowDecimals={false} domain={[0, "dataMax"]} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: "var(--foreground)" }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: "var(--muted)" }} />
                    <Bar dataKey="value" name="Reclamações" fill="var(--primary)" radius={[0, 6, 6, 0]} barSize={18} />
                  </BarChart>
                </ResponsiveContainer>)}
              </div>
            </Card>
          </div>
          <div className="grid gap-4 lg:col-span-2">
            <Card className="flex flex-col p-0">
              <div className="flex items-center justify-between px-5 pt-5">
                <h2 className="font-display font-semibold">Mapa dos totens</h2>
                <div className="flex gap-3 text-xs text-muted-foreground">
                  {(["online", "manutencao", "offline"] as Status[]).map((s) => (
                    <span key={s} className="flex items-center gap-1"><span className={cn("h-2 w-2 rounded-full", DOT[s])} />{STATUS_LABEL[s]}</span>
                  ))}
                </div>
              </div>
              <div className="m-3 h-72 overflow-hidden rounded-xl bg-muted lg:h-full lg:min-h-72">
                <ClientOnly fallback={null}>
                  <Suspense fallback={null}><TotemMap totens={totens} /></Suspense>
                </ClientOnly>
              </div>
            </Card>
            <div className="rounded-2xl border border-warning/40 bg-warning/10 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-warning-foreground"><Lightbulb className="h-4 w-4" />Recomendação inteligente</div>
              {loading ? <Sk c="mt-2 h-12 w-full" /> : d?.rec ? (<>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  <strong>Atenção:</strong> Alto índice de reclamações por {d.rec.categoria_nome} na linha '{d.rec.linha_nome}' no horário das {String(d.rec.hora_inicio).padStart(2, "0")}:00.
                </p>
                {SUGESTAO[d.rec.categoria_id] && <p className="mt-2 text-sm leading-relaxed text-foreground"><strong>Sugestão:</strong> {SUGESTAO[d.rec.categoria_id]}</p>}
              </>) : <p className="mt-2 text-sm text-foreground">Sem alertas no período selecionado.</p>}
            </div>
          </div>
        </section>

        <Card>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="font-display font-semibold">Últimos feedbacks {liveOk && <span className="ml-1 inline-flex items-center gap-1 text-xs font-normal text-success"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />ao vivo</span>}</h2>
            <div className="flex flex-wrap gap-1.5">
              {[["Todas", "Todas"] as [string, string], ...chips].map(([id, nome]) => (
                <button key={id} onClick={() => setFilter(id)} className={cn("rounded-full border px-3 py-1 text-xs font-medium transition", filter === id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{nome}</button>
              ))}
            </div>
          </div>
          <div className="mt-4 max-h-72 overflow-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="sticky top-0 bg-card text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>{["Horário", "Totem/Local", "Linha", "Categoria", "Avaliação", "Mensagem"].map((h) => <th key={h} className="border-b px-3 py-2 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {loading && [0, 1, 2].map((i) => <tr key={i}><td colSpan={6} className="px-3 py-2"><Sk c="h-8 w-full" /></td></tr>)}
                {rows.map((f, i) => (
                  <tr key={f.created_at + i} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-muted-foreground">{fmtDate(f.created_at, withDay)}</td>
                    <td className="px-3 py-3 font-medium">{f.totem_nome}</td>
                    <td className="px-3 py-3">{f.linha_nome ?? "Não informada"}</td>
                    <td className="px-3 py-3"><span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs"><span className="h-2 w-2 rounded-full" style={{ background: f.categoria_cor }} />{f.categoria_nome}</span></td>
                    <td className="px-3 py-3"><Stars n={f.nota} /></td>
                    <td className="px-3 py-3 text-muted-foreground">{f.mensagem}</td>
                  </tr>
                ))}
                {!loading && rows.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-muted-foreground">Nenhum feedback no período.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Status dos totens</DialogTitle>
            <DialogDescription>{totens.length} totens ativos em Gravataí</DialogDescription>
          </DialogHeader>
          <ul className="max-h-[60vh] divide-y overflow-auto">
            {totens.length === 0 && <li className="py-4 text-center text-sm text-muted-foreground">Nenhum totem cadastrado.</li>}
            {totens.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-2.5 text-sm">
                <div><p className="font-medium">{t.nome}</p><p className="text-xs text-muted-foreground">{t.bairro ?? "—"} · {seenAgo(t.last_seen_at)}</p></div>
                <span className="flex items-center gap-1.5 text-xs"><span className={cn("h-2 w-2 rounded-full", DOT[t.status])} />{STATUS_LABEL[t.status]}</span>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
