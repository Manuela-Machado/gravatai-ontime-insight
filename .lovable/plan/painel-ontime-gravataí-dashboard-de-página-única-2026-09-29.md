# Painel OnTime Gravataí — Dashboard de página única

## Referência visual (da foto do sistema atual)
O sistema atual (SOGIL / CCO Mobility) usa verde institucional forte, fundo claro, uma barra lateral escura e uma linha azul de destaque. O novo painel mantém essa identidade, mas com uma aparência mais leve e organizada:
- Verde institucional como cor principal, azul-petróleo como destaque secundário, fundo cinza bem claro e cartões brancos.
- Cores de status: verde (online), âmbar (manutenção), vermelho (offline).
- Fontes: "Sora" nos títulos e "Manrope" no texto, com números tabulares nos indicadores.
- Cantos suaves, sombras discretas e bastante espaço em branco. Sem blocos verdes densos como no sistema antigo.

## Layout (uma página, 3 blocos)
```text
+-----------------------------------------------------------+
| Secretaria de Mobilidade Urbana — Painel OnTime Gravataí  |
|                         [Hoje|7 dias|Mês] [Exportar v]    |
| [Status Totens] [Total de Acessos] [Feedbacks + estrelas] |
+-----------------------------------+-----------------------+
| Donut por categoria               | Mapa Mapbox Gravataí  |
| Barras: ranking de reclamações    | Insight inteligente   |
+-----------------------------------+-----------------------+
| Filtros [Todas|Atraso|Superlot.|Vandalismo|Elogios]       |
| Tabela dos últimos feedbacks (rolagem interna)            |
+-----------------------------------------------------------+
```
Em telas pequenas, os blocos ficam empilhados em uma coluna.

## Funcionalidades
1. **Cabeçalho:** título, subtítulo e seletor de período. Ao trocar o período, os indicadores, gráficos e tabela usam outro conjunto de dados simulados.
2. **Exportar:** menu com "PDF" e "CSV". Os dois geram arquivos de verdade com os indicadores e os feedbacks do período selecionado.
3. **Indicadores:**
   - Status dos Totens: 6 online, 2 em manutenção e 1 offline. Ao clicar, abre uma janela com a lista dos 9 totens (nome, bairro, status e último sinal).
   - Total de Acessos: por exemplo, 1.240 hoje, com a variação em relação ao período anterior.
   - Feedbacks: total recebido e média de estrelas (por exemplo, 4,2 / 5,0).
4. **Gráficos:** donut com Atraso de Linha, Superlotação, Vandalismo/Avaria e Elogios. Barras horizontais com os totens que mais recebem reclamações.
5. **Mapa:** mapa claro do Mapbox centrado em Gravataí, com 9 pinos coloridos conforme o status (Centro, Morada do Vale I/II, Parque dos Anjos, São Jerônimo, Itacolomi, Barnabé, Dona Mercedes, Salgado Filho). Ao passar o mouse, aparece uma caixinha com o local.
6. **Insight:** caixa de alerta em destaque com o texto de superlotação na linha Morada do Vale / Parada 72, às 18:00.
7. **Tabela:** últimos feedbacks com Horário, Totem/Local, Linha, Categoria, Estrelas e Mensagem. Filtros rápidos por categoria e rolagem interna leve.

## Detalhes técnicos
- Tudo em `src/routes/index.tsx`, dividido em componentes dentro de `src/components/dashboard/`. Os dados simulados ficam em `src/lib/mock-data.ts`, com coordenadas reais aproximadas dos bairros.
- Gráficos com Recharts (componente de gráficos do shadcn). Janela e menu com os componentes do shadcn.
- Mapa: `mapbox-gl` carregado somente no navegador, com import dinâmico dentro de `ClientOnly`. O token público enviado fica no código, já que é uma chave publicável.
- PDF gerado com `jspdf` e `jspdf-autotable`. CSV gerado com um Blob em UTF-8 com BOM, separado por ";", para abrir corretamente no Excel em português.
- Cores definidas como variáveis em `styles.css` (oklch). Fontes carregadas em `__root`. Metadados da página (head) em português.
