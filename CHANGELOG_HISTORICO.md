# Histórico Consolidado — Flip Clock Online (Web/PWA)

> Índice cronológico completo das **11 Issues** técnicas, correções e decisões de arquitetura do **Flip Clock — Workstation Pro** (incluindo o histórico migrado do repositório privado arquivado).

## Linha do Tempo (11 Issues fechadas)

| Data | Issue | Camada | Resumo |
| --- | --- | --- | --- |
| 2026-09-28 | [#3](../../issues/3) | `Arquitetura` | Migração do Flip Clock standalone para suplemento Excel (WebView2 / Ribdim). |
| 2026-09-29 | [#4](../../issues/4) | `Build` | Correção de exportação Ribdim falhando com `stream did not contain valid UTF-8`. |
| 2026-09-29 | [#5](../../issues/5) | `Áudio` | Remoção do som mecânico dos segundos para simplificar o `AudioContext`. |
| 2026-09-29 | [#6](../../issues/6) | `UI-UX` | Mini Dock permanente com auto-hide sincronizado ao menu superior. |
| 2026-09-29 | [#7](../../issues/7) | `UI-UX` | Modal de alertas 2×2 com altura estável e badge de Deadline no visor principal. |
| 2026-12-24 | [#8](../../issues/8) | `Governança` | Estruturação white-label com scanner anti-vazamento e Issues padronizadas. |
| 2026-12-25 | [#9](../../issues/9) | `Web` | Seletor de 3 modos para manter a tela ligada (API Nativa / Vídeo em Loop / Off). |
| 2026-12-26 | [#10](../../issues/10) | `Web / UX` | Correções P0/P1 pós-Reversa: alarmes com soneca, som de deadline, persistência, i18n e SEO/favicon SVG. |
| 2026-12-26 | [#11](../../issues/11) | `CI / PWA / Pages` | Smoke test DOM no CI, pipeline PWA isolado em `pages-assets/` e publicação inicial no GitHub Pages. |
| 2026-12-26 | [#1](../../issues/1) | `Governança / UI-UX` | Consolidação de repositório único (`flipclock-web`), fluxo `-Publicar`, docs bilíngues e clamp do tooltip (`828px`). |
| 2026-12-26 | [#2](../../issues/2) | `UI-UX` | Redesign Flip Clock 3D fiel ao banner (`Inter 800`, chassi chanfrado, pilha de folhas e física de luz/sombra). |

## Regras Contínuas
- Execução 100% **local-first**, sem telemetria nem armazenamento remoto de preferências.
- Auditoria anti-vazamento (`scan_whitelabel.ps1`) e validação de sintaxe/UTF-8 obrigatórias antes de cada publicação.
- Todas as novas correções e decisões técnicas relevantes são registradas diretamente na aba [Issues](../../issues?q=is%3Aissue+is%3Aclosed) deste repositório.
