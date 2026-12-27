<div align="center">

<img src="assets/banner_br.png" alt="Flip Clock — Workstation Pro" width="100%" />

# ⏱️ Flip Clock — Workstation Pro (Web & PWA)

**Relógio flip 3D, Pomodoro, Deadline, Alarmes e Sons de Foco direto no navegador — instalável como PWA.**

Versão pública standalone do **Flip Clock Workstation Pro** (publicada via GitHub Pages): interface bilíngue (PT-BR / EN), execução **local-first**, suporte offline e proteção OLED.

[![Ao Vivo](https://img.shields.io/badge/ao%20vivo-GitHub%20Pages-22c55e)](https://xeusiilva.github.io/flipclock-web/)
[![PWA](https://img.shields.io/badge/PWA-instal%C3%A1vel%20offline-3b82f6)](#como-instalar-pwa)
[![UI](https://img.shields.io/badge/UI-HTML%20%2B%20CSS%20%2B%20JS-0078D4)](#recursos)
[![Local-First](https://img.shields.io/badge/execu%C3%A7%C3%A3o-local--first-2FBF9B)](#privacidade-e-white-label)
[![Idiomas](https://img.shields.io/badge/idiomas-PT--BR%20%7C%20EN-8E8AEA)](#destaques)

**Português (BR)** · [English](README.en.md)

</div>

---

## ✨ Destaques
- **Flip 3D mecânico no navegador:** zero dependências pesadas, zero build step e carregamento instantâneo.
- **3 modos integrados nos cartões:** Relógio (`HH:MM:SS`), Pomodoro (`MM:SS`) e Deadline (`DD:HH:MM`) com atalhos `1`, `2` e `3`.
- **Mixer de Sons de Foco offline:** 5 canais sintetizados via Web Audio API sem arquivos MP3 externos.
- **PWA Offline:** `manifest.webmanifest` + Service Worker (`Stale-While-Revalidate`) para abrir instantaneamente mesmo sem internet.

## 🚀 Diferenciais
- **Alarmes com soneca (`5 min`):** múltiplos lembretes com disparo sonoro e persistência em `localStorage`.
- **Badge de Deadline em tempo real:** contagem regressiva discreta na tela principal que pulsa em vermelho quando faltam ≤ 60 minutos.
- **Foco sem poluição visual:** menu superior e dock inferior ocultam juntos na inatividade e retornam sincronizados ao mover o mouse.
- **Proteção OLED + Wake Lock:** deslocamento sutil anti-burn-in e seletor de 3 modos para manter a tela ligada.
- **Experiência bilíngue instantânea:** alternância PT-BR (`24H`) e EN (`12H AM/PM`) com persistência local.

## 🧩 Recursos
| Grupo | Capacidades |
| --- | --- |
| **Modos de Visor** | Relógio · Pomodoro (play/pause no cartão) · Deadline com presets e cancelamento |
| **Áudio Ambiente** | Chuva (`rain`) · Lareira (`fire`) · Ondas (`waves`) · Café (`cafe`) · Ruído Marrom (`brown`) |
| **Produtividade** | Foco do Dia · Alarmes com soneca (`5 min`) · Picture-in-Picture · Modo Noturno (dimmer) |
| **Widgets Globais** | World Clock (até 2 cidades, 66 fusos IANA) · Clima opcional (Open-Meteo) · Data |
| **Visibilidade & Temas** | Popover do olho + Modo Zen · 7 temas (`pure-dark`, `dark`, `light`, `green`, `blue`, `red`, `orange`) |

## ⚡ Início rápido
1. **Abrir ao vivo** → acesse [xeusiilva.github.io/flipclock-web](https://xeusiilva.github.io/flipclock-web/).
2. **Escolher o modo** → use o dock inferior ou as teclas `1` (Relógio), `2` (Pomodoro) e `3` (Deadline).
3. **Personalizar** → clique na engrenagem para trocar tema, idioma (PT-BR / EN), formato `12H/24H`, clima e Wake Lock.

## 📲 Como instalar (PWA)
- **Chrome / Edge (Desktop e Android):** abra a URL e clique em **Instalar aplicativo** na barra de endereços ou menu.
- **Safari (iOS / iPadOS):** toque em **Compartilhar → Adicionar à Tela de Início**.

## 📁 Estrutura do repositório
| Caminho | Função |
| --- | --- |
| `index.html` | Markup completo da interface com tags SEO, Open Graph e registro do Service Worker |
| `sw.js` | Service Worker (`Network-First` HTML/JS/CSS + `SWR` demais assets) com pre-cache offline |
| `manifest.webmanifest` | Manifesto PWA (`standalone`, cores e ícones) |
| `css/` | `style.css` — estilos dos cartões 3D, temas, dock, modais e responsividade |
| `js/` | Scripts clássicos modulares (`i18n.js`, `app.js`, `audio.js`, `world-clock.js`, `wake-lock.js`, `scenes.js`, `stats.js`) |
| `assets/` | Identidade visual (`favicon.svg`, `icon-192.png`, `icon-512.png`, `banner_*.png`, `og-image.png`) |
| `docs/` | `CHANGELOG_HISTORICO.md` — histórico consolidado de entregas e decisões |
| `SECURITY.md` | Política de privacidade e escopo white-label deste repositório público |

## 🔒 Privacidade e White-Label
- Execução **local-first**, sem telemetria, sem contas e sem envio de preferências para servidores externos (tudo fica no `localStorage`).
- As únicas requisições externas opcionais da interface são **Google Fonts** (tipografia) e **Open-Meteo** (clima em tempo real, quando o widget está ativado; nunca cacheado pelo Service Worker).
- Este repositório contém **apenas assets estáticos públicos e sanitizados**, sem dados operacionais, scripts internos ou código de host desktop.

## 🛠️ Solução de problemas
| Problema | O que fazer |
| --- | --- |
| Versão antiga presa no cache após atualização | Recarregue com `Ctrl+Shift+R` (ou limpe os dados do site para atualizar o `sw.js`). |
| Clima não atualiza | Verifique acesso à API pública `api.open-meteo.com` ou oculte o widget pelo ícone do olho. |
| Tela apaga mesmo com Wake Lock ativo | Troque o modo de tela ligada (API Nativa / Vídeo em Loop) nas opções do cabeçalho. |

## Histórico & Segurança
- Histórico consolidado em [docs/CHANGELOG_HISTORICO.md](docs/CHANGELOG_HISTORICO.md) e [Issues fechadas](../../issues?q=is%3Aissue+is%3Aclosed).
- Regras de privacidade e reporte em [SECURITY.md](SECURITY.md).
