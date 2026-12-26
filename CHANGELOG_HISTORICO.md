# Histórico Consolidado — Flip Clock Online (Web/PWA)

> Resumo cronológico das decisões, correções e evoluções da interface **Web/PWA** publicada em [xeusiilva.github.io/flipclock-web](https://xeusiilva.github.io/flipclock-web/).  
> *(O snapshot legado da versão desktop/suplemento Excel permanece arquivado em repositório privado somente leitura.)*

## Linha do Tempo

| Data | Camada | Resumo | Referência |
| --- | --- | --- | --- |
| 2026-09-29 | `Áudio` | Remoção do som mecânico dos segundos para simplificar o `AudioContext`. | Histórico legado (`ISS-003`) |
| 2026-09-29 | `UI-UX` | Mini Dock permanente com auto-hide sincronizado ao menu superior. | Histórico legado (`ISS-004`) |
| 2026-09-29 | `UI-UX` | Modal de alertas 2×2 com altura estável e badge de Deadline no visor principal. | Histórico legado (`ISS-005`) |
| 2026-12-25 | `Web` | Seletor de 3 modos para manter a tela ligada (API Nativa / Vídeo em Loop / Off). | Histórico legado |
| 2026-12-26 | `Web / UX` | Correções P0/P1: alarmes com soneca (`5 min`), som de deadline, persistência do Pomodoro, `safeReadJson`, preset semanal, PiP robusto, i18n e SEO/favicon SVG. | Histórico legado |
| 2026-12-26 | `CI / PWA` | Smoke test de IDs DOM no CI, assets PWA isolados (`manifest.webmanifest`, `sw.js` `Stale-While-Revalidate`, ícones `192/512`, `og-image.png`) e publicação inicial no GitHub Pages. | Histórico legado |
| 2026-12-26 | `Governança / UI-UX` | Consolidação de repositório único (`flipclock-web`), fluxo `-Publicar` em 1 comando, documentação bilíngue white-label e clamp do tooltip na viewport (`828px`). | [Issue #1](../../issues/1) |
| 2026-12-26 | `UI-UX` | Redesign Flip Clock 3D fiel ao banner (`Inter 800`, chassi metálico chanfrado, pilha de folhas empilhadas, dobradiças escovadas, aura azul/âmbar e física de luz/sombra). | [Issue #2](../../issues/2) |

## Regras Contínuas
- Execução 100% **local-first**, sem telemetria nem armazenamento remoto de preferências.
- Auditoria anti-vazamento (`scan_whitelabel.ps1`) e validação de sintaxe/UTF-8 obrigatórias antes de cada publicação.
- Novas correções e decisões técnicas relevantes passam a ser registradas diretamente na aba [Issues](../../issues?q=is%3Aissue+is%3Aclosed) deste repositório.
