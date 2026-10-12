# OnTime Gravataí Insight

Crie um dashboard administrativo web de página única (Single Page Dashboard) para o "Painel de Gestão do Sistema OnTime" (Prefeitura de Gravataí). O design deve ser limpo, moderno, institucional e otimizado para não ficar poluído, servindo como uma extensão do sistema de mobilidade urbana da prefeitura.

Vou enviar uma foto do sistema de gestão atual de ônibus da prefeitura de Gravataí.



Neste primeiro momento, utilize DADOS SIMULADOS (mock data) realistas de Gravataí para renderizar todos os componentes e gráficos visualmente.



ORGANIZAÇÃO DO LAYOUT (PÁGINA ÚNICA - 3 BLOCOS VISUAIS):



1. TOPO (BARRA SUPERIOR DE CABEÇALHO E KPIS):

   - Título e Subtítulo: "Secretaria de Mobilidade Urbana — Painel OnTime Gravataí".

   - Controles discretos no canto superior direito: Seletor de Período ("Hoje", "Últimos 7 dias", "Este Mês") e um Botão "Exportar Relatório (PDF/CSV)".

   - Linha de 3 Cards de Métricas Rápidas (KPIs):

     * Card Status dos Totens: Exibir contadores com bolinhas indicadoras ("6 Online" [verde], "2 Manutenção" [amarelo], "1 Offline" [vermelho]). Ao clicar, abre um modal simples detalhando os totens.

     * Card Total de Acessos: Contagem acumulada de interações nos totens (ex: 1.240 acessos hoje).

     * Card Feedbacks Recebidos: Total de avaliações enviadas pelos passageiros com média geral de estrelas (ex: 4.2 / 5.0).



2. BLOCO CENTRAL (DIVIDIDO EM 2 COLUNAS):

   - Coluna Esquerda (60% da largura): 

     * Gráfico de Pizza/Donut: Distribuição percentual por Categoria de Feedback (Atraso de Linha, Superlotação, Vandalismo/Avaria, Elogios).

     * Gráfico de Barras: Ranking dos totens com maior volume de reclamações.

   - Coluna Direita (40% da largura):

     * Mini-Mapa Interativo/Visual de Gravataí: Exibindo pinos nos pontos dos totens (Centro, Morada do Vale, Parque dos Anjos, etc.) coloridos conforme o status (Verde, Amarelo, Vermelho). Tooltip ao passar o mouse mostrando a localização. Vamos nos conectar ao Mapbox para mostrar o mapa. Esse é link da API: pk.eyJ1IjoibWFudXV1MjAwOCIsImEiOiJjbXVrOHNyOTYwdjhiMndxMzVnMnJlOHM2In0.7UdKx37dPYUEr1yrj12gBA

     * Card de Insight / Recomendação Inteligente (Destaque): Caixinha de alerta visual com o texto: "Atenção: Alto índice de reclamações por Superlotação na linha 'Morada do Vale / Parada 72' no horário das 18:00. Sugestão: Alocar veículo de maior capacidade para a frota deste horário."



3. BLOCO INFERIOR (TABELA COMPACTA EM TEMPO REAL):

   - Tabela dos últimos 5 feedbacks recebidos com rolagem interna leve.

   - Colunas: Horário, Totem/Local, Linha de Ônibus, Categoria, Avaliação (Estrelas) e Mensagem do Passageiro.

   - Filtros rápidos no topo da tabela por Categoria.



ESTILO VISUAL:

- Paleta de cores corporativa e limpa 

- Layout responsivo, espaçado e elegante, garantindo fácil leitura sem poluição visual.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a6972171-eb5a-493b-a62c-4f2dfc77b0e7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
