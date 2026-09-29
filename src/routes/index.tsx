import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useMemo, useState } from "react";
import { Bus, Download, FileText, FileSpreadsheet, Lightbulb, MonitorSmartphone, MousePointerClick, Star, TrendingUp, MessageSquareText } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CATEGORIES, CATEGORY_COLORS, getData, PERIOD_LABEL, STATUS_LABEL, TOTENS, type Category, type Period, type Status } from "@/lib/mock-data";
import { exportCSV, exportPDF } from "@/lib/export";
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

function Dashboard() {
  const [period, setPeriod] = useState<Period>("hoje");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Category | "Todas">("Todas");
  const d = useMemo(() => getData(period), [period]);
  const count = (s: Status) => TOTENS.filter((t) => t.status === s).length;
  const rows = filter === "Todas" ? d.feedbacks : d.feedbacks.filter((f) => f.categoria === filter);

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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2"><Download className="h-4 w-4" />Exportar Relatório</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => exportPDF(period)}><FileText className="h-4 w-4" />PDF</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportCSV(period)}><FileSpreadsheet className="h-4 w-4" />CSV</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <Card onClick={() => setOpen(true)}>
            <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Status dos Totens</span><MonitorSmartphone className="h-4 w-4" /></div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {(["online", "manutencao", "offline"] as Status[]).map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <span className={cn("h-2.5 w-2.5 rounded-full", DOT[s])} />
                  <span className="font-display text-2xl font-semibold tabular-nums">{count(s)}</span>
                  <span className="text-sm text-muted-foreground">{STATUS_LABEL[s]}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-primary">Clique para ver detalhes →</p>
          </Card>
          <Card>
            <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Total de Acessos</span><MousePointerClick className="h-4 w-4" /></div>
            <p className="mt-3 font-display text-3xl font-semibold tabular-nums">{d.acessos.toLocaleString("pt-BR")}</p>
            <p className="mt-2 flex items-center gap-1 text-xs text-success"><TrendingUp className="h-3.5 w-3.5" />+{d.variacao.toLocaleString("pt-BR")}% vs. período anterior</p>
          </Card>
          <Card>
            <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Feedbacks Recebidos</span><MessageSquareText className="h-4 w-4" /></div>
            <div className="mt-3 flex items-baseline gap-3">
              <p className="font-display text-3xl font-semibold tabular-nums">{d.totalFeedbacks.toLocaleString("pt-BR")}</p>
              <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">{d.media.toFixed(1).replace(".", ",")}</span> / 5,0</p>
            </div>
            <div className="mt-2"><Stars n={Math.round(d.media)} /></div>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-5">
          <div className="grid gap-4 lg:col-span-3">
            <Card>
              <h2 className="font-display font-semibold">Feedbacks por categoria</h2>
              <div className="mt-2 flex flex-col items-center gap-4 sm:flex-row">
                <div className="h-52 w-full sm:w-1/2">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={d.categorias} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
                        {d.categorias.map((c) => <Cell key={c.name} fill={CATEGORY_COLORS[c.name]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="w-full space-y-2 sm:w-1/2">
                  {d.categorias.map((c) => (
                    <li key={c.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[c.name] }} />{c.name}</span>
                      <span className="font-semibold tabular-nums">{Math.round((c.value / d.totalFeedbacks) * 100)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
            <Card>
              <h2 className="font-display font-semibold">Totens com mais reclamações</h2>
              <div className="mt-3 h-52">
                <ResponsiveContainer>
                  <BarChart data={d.ranking} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <CartesianGrid horizontal={false} stroke="var(--border)" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: "var(--foreground)" }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: "var(--muted)" }} />
                    <Bar dataKey="value" name="Reclamações" fill="var(--primary)" radius={[0, 6, 6, 0]} barSize={18} />
                  </BarChart>
                </ResponsiveContainer>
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
                  <Suspense fallback={null}><TotemMap /></Suspense>
                </ClientOnly>
              </div>
            </Card>
            <div className="rounded-2xl border border-warning/40 bg-warning/10 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-warning-foreground"><Lightbulb className="h-4 w-4" />Recomendação inteligente</div>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                <strong>Atenção:</strong> Alto índice de reclamações por Superlotação na linha 'Morada do Vale / Parada 72' no horário das 18:00.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground"><strong>Sugestão:</strong> Alocar veículo de maior capacidade para a frota deste horário.</p>
            </div>
          </div>
        </section>

        <Card>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="font-display font-semibold">Últimos feedbacks <span className="ml-1 inline-flex items-center gap-1 text-xs font-normal text-success"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />ao vivo</span></h2>
            <div className="flex flex-wrap gap-1.5">
              {(["Todas", ...CATEGORIES] as const).map((c) => (
                <button key={c} onClick={() => setFilter(c)} className={cn("rounded-full border px-3 py-1 text-xs font-medium transition", filter === c ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{c}</button>
              ))}
            </div>
          </div>
          <div className="mt-4 max-h-72 overflow-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="sticky top-0 bg-card text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>{["Horário", "Totem/Local", "Linha", "Categoria", "Avaliação", "Mensagem"].map((h) => <th key={h} className="border-b px-3 py-2 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((f, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-3 py-3 tabular-nums text-muted-foreground">{f.horario}</td>
                    <td className="px-3 py-3 font-medium">{f.totem}</td>
                    <td className="px-3 py-3">{f.linha}</td>
                    <td className="px-3 py-3"><span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs"><span className="h-2 w-2 rounded-full" style={{ background: CATEGORY_COLORS[f.categoria] }} />{f.categoria}</span></td>
                    <td className="px-3 py-3"><Stars n={f.estrelas} /></td>
                    <td className="px-3 py-3 text-muted-foreground">{f.mensagem}</td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-muted-foreground">Nenhum feedback nesta categoria.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Status dos totens</DialogTitle>
            <DialogDescription>{TOTENS.length} totens instalados em Gravataí</DialogDescription>
          </DialogHeader>
          <ul className="divide-y">
            {TOTENS.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-2.5 text-sm">
                <div><p className="font-medium">{t.nome}</p><p className="text-xs text-muted-foreground">{t.bairro} · último sinal {t.ultimoSinal}</p></div>
                <span className="flex items-center gap-1.5 text-xs"><span className={cn("h-2 w-2 rounded-full", DOT[t.status])} />{STATUS_LABEL[t.status]}</span>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
