# Política de Segurança e Privacidade (White-Label)

Este repositório público hospeda **exclusivamente a interface estática web/PWA** do **Flip Clock — Workstation Pro** para publicação no GitHub Pages.

## O que NUNCA pode ser enviado
- Planilhas operacionais, bases de dados ou exportações (`*.xlsx`, `*.xls`, `*.xlsm`, `*.csv`).
- Código de host desktop, bibliotecas compiladas ou scripts internos (`*.dll`, `*.xll`, `*.exe`, `*.zip`).
- Segredos, tokens de API, chaves privadas (`.env`, `*.pem`, `*.key`, `*.pfx`, `ghp_*`, `github_pat_*`).
- Logs, backups ou arquivos pessoais/corporativos identificáveis.

## Salvaguardas ativas
- Publicação automatizada a partir de pacote estático auditado pelo scanner anti-vazamento (`scan_whitelabel.ps1`) antes do envio.
- Execução 100% no navegador (*local-first*), sem telemetria e sem armazenamento remoto de preferências.
- Requisições externas restritas a **Google Fonts** e **Open-Meteo** (quando o widget de clima está ativado).

## Procedimento em caso de exposição acidental
1. Revogue imediatamente qualquer credencial exposta.
2. Remova o conteúdo indevido e reescreva o histórico Git antes de nova publicação no GitHub Pages.
