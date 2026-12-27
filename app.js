/**
     * FLIP CLOCK WORKSTATION PRO
     * Modos: Relógio (HH:MM:SS), Pomodoro (MM:SS) e Deadline Contábil (DD:HH:MM)
     * Mixer de Sons de Foco (Web Audio offline), World Clock com Mini-Mapa SVG,
     * PiP nativo, Clima Open-Meteo, Anti-Burn-in e Foco do Dia
     */

    // --- DICIONÁRIO BILÍNGUE (I18N) ---
    const i18n = {
      pt: {
        brand: 'Relógio Digital',
        flipClock: 'Relógio Flip',
        modeClock: 'Relógio Padrão',
        modePomodoro: 'Modo Pomodoro',
        modeDeadline: 'Modo Deadline',
        
        // Tooltips
        tooltipCenterType: 'Clique para alternar o modo do visor (Relógio, Pomodoro, Deadline)',
        tooltipSoundMixer: 'Sons de Foco: mixer de chuva, lareira, ondas e ruído marrom',
        tooltipWorldClock: 'World Clock: mini-mapa mundi para até 2 países',
        tooltipPiP: 'Picture-in-Picture: janela flutuante sempre visível no topo',
        tooltipReminders: 'Prazos & Lembretes: configurar deadlines e timers',
        tooltipFullscreen: 'Tela Cheia: expandir para tela inteira (F)',
        tooltipBrightness: 'Modo Noturno: reduzir intensidade da luz',
        tooltipHeaderWakeLock: 'Manter Tela Acesa: escolher modo (Desligado, Nativo ou Vídeo)',
        tooltipWakeOff: 'Tela acesa: Desligado (clique para escolher o modo)',
        tooltipWakeNative: 'Tela acesa: Nativo ativo (clique para trocar o modo)',
        tooltipWakeVideo: 'Tela acesa: Vídeo em Loop ativo (clique para trocar o modo)',
        tooltipWakePending: 'Tela acesa: aguardando interação (clique para ver o status)',
        tooltipWakeUnavailable: 'Tela acesa: modo indisponível aqui (clique para trocar)',
        tooltipSettings: 'Configurações: temas, idioma, clima e opções',
        tooltipWeather: 'Clique para atualizar o clima da sua localização',
        
        // Labels
        settingsTitle: 'Configurações',
        languageLabel: 'Idioma / Language',
        formatLabel: 'Formato de Hora',
        secondLabel: 'Segundos',
        dateLabel: 'Data e Ano',
        weatherLabel: 'Widget de Clima',
        focusLabel: 'Foco do Dia (Meta)',
        wakeLockLabel: 'Manter Tela Acesa',
        wakeModeOff: 'Desligado',
        wakeModeNative: 'Nativo',
        wakeModeVideo: 'Vídeo',
        wakePopOffTitle: 'Desligado',
        wakePopOffDesc: 'Segue o bloqueio normal do sistema.',
        wakePopNativeTitle: 'Nativo (Wake Lock API)',
        wakePopNativeDesc: 'Leve e padrão; libera ao fechar a janela.',
        wakePopVideoTitle: 'Vídeo em Loop',
        wakePopVideoDesc: 'Alternativa via mídia para ambientes restritos.',
        wakeBadgeOff: 'Desligado',
        wakeBadgeNativeActive: 'Nativo ativo',
        wakeBadgeVideoActive: 'Vídeo ativo',
        wakeBadgePending: 'Aguardando clique',
        wakeBadgeUnavailable: 'Indisponível',
        wakePopSync: 'Sincronizado com Configurações',
        wakePopEsc: 'Esc para fechar',
        wakeToastOff: 'Tela acesa: Desligado (bloqueio normal do sistema)',
        wakeToastNative: 'Tela acesa: Nativo (Wake Lock API) ativado',
        wakeToastNativeUnavailable: 'Modo Nativo indisponível neste navegador',
        wakeToastVideo: 'Tela acesa: Vídeo em Loop ativado',
        wakeToastVideoUnavailable: 'Modo Vídeo indisponível neste navegador',
        wakeToastVideoClick: 'Clique na tela para iniciar o vídeo keep-alive',
        burnInLabel: 'Proteção Anti-Burn-In',
        soundLabel: 'Som de Virada (Flip)',
        clockTemplateTitle: 'Temas do Relógio',

        // Templates
        tmplPureDark: 'Pure Dark',
        tmplDark: 'Dark',
        tmplLight: 'Light',
        tmplGreen: 'Green (Verde)',
        tmplBlue: 'Blue (Azul)',
        tmplRed: 'Red (Vermelho)',
        tmplOrange: 'Orange (Laranja)',

        // Modais e Novos Controles
        remindersModalTitle: 'Configurar Prazos & Lembretes',
        mapModalTitle: 'World Clock — Escolha até 2 Cidades',
        soundMixerTitle: '🎧 Sons de Foco & Ambiente',
        deadlineUrgentText: '⚠️ PRAZO IMINENTE: MENOS DE 1 HORA RESTANTE!',
        btnActivateDeadlineText: 'Ativar Contagem de Deadline (DD:HH:MM)',
        btnCancelDeadlineText: '✕ Cancelar Prazo Ativo',
        tabDeadline: 'Deadline',
        tabTimer: 'Pomodoro',
        tabDateTime: 'Alarme / Lembrete',
        tooltipDeadlineBadge: 'Clique para visualizar ou alterar o prazo ativo',
        deadlineCleared: 'Prazo cancelado com sucesso.',
        deadlineExpired: 'Expirado!',
        deadlineExpiredTitle: '⏰ Prazo Expirado!',
        deadlineWarn60Title: '⚠️ Falta menos de 1 hora!',
        deadlinePickDate: 'Escolha uma data e horário.',
        deadlinePickFuture: 'Escolha um horário futuro.',
        deadlineDefaultTitle: 'Fechamento Contábil',
        weatherLocal: 'Local',
        weatherUnavailable: 'Clima indisponível',
        noCitySelected: 'Nenhuma selecionada (clique na lista abaixo ou no mapa)',
        removeLabel: 'Remover',
        alarmEmpty: 'Nenhum alarme agendado.',
        alarmScheduledTitle: 'Alarmes Agendados',
        alarmDefaultTitle: 'Lembrete',
        alarmAdded: '✓ Alarme agendado!',
        alarmSnoozed: 'Alarme adiado por 5 minutos.',
        alarmPopupTitle: 'Hora do Lembrete!',
        alarmPopupDesc: 'O tempo programado chegou.',
        btnSnooze: 'Adiar 5 min',
        btnDismiss: 'Dispensar',
        btnScheduleAlarm: 'Agendar Alarme',
        timerMaxWarning: 'Use no máximo 99 minutos no modo Pomodoro (MM:SS).',
        pipActivated: 'Janela PiP ativada!',
        pipPopupBlocked: 'Pop-up bloqueado pelo navegador. Permita pop-ups para usar o PiP.',
        tooltipEyeVisibility: 'Visibilidade & Modo Zen: ligar/desligar elementos e foco total',
        worldClockLabel: 'Outras Cidades (World Clock)',
        dockLabel: 'Mini Dock Inferior',
        autoHideLabel: 'Ocultar ao Parar Mouse',
        zenModeBtn: 'Modo Zen (Foco Limpo)',
        zenModeActive: 'Restaurar Elementos',
        zenToastOn: '✨ Modo Zen ativado',
        zenToastOff: 'Elementos restaurados',
        timerExtended: '+5 min adicionado',
        tooltipScenes: 'Cenas: alternar perfis prontos ou salvos em 1 clique',
        dockLblScenes: 'Cenas',
        scenesTitle: '✨ Cenas',
        scenesEscLabel: 'Esc',
        scenesPresetsLabel: 'Presets prontos',
        scenesCustomLabel: 'Personalizadas',
        sceneFocusName: 'Foco',
        sceneFocusDesc: 'Pomo 50m · Zen · Chuva 30%',
        sceneMeetingName: 'Reunião',
        sceneMeetingDesc: 'Relógio · Silêncio · World',
        sceneClosingName: 'Fechamento',
        sceneClosingDesc: 'Deadline · Foco · Data',
        sceneSaveBtn: 'Salvar estado atual',
        sceneLimitReached: 'Limite de 3 cenas',
        sceneSavedToast: 'Cena salva: {name}',
        sceneAppliedToast: 'Cena: {name}',
        sceneAppliedKeepPomo: 'Cena: {name} (Pomodoro mantido)',
        sceneRenamedToast: 'Cena renomeada',
        sceneRemovedToast: 'Cena removida',
        sceneRenameLabel: 'Renomear cena',
        sceneDeleteLabel: 'Remover cena',
        sceneDefaultCustomName: 'Minha Cena',
        tooltipStats: 'Estatísticas e timeline de foco (100% offline)',
        btnPomodoroStats: 'Estatísticas',
        btnScenesOpenStats: 'Ver estatísticas & timeline',
        statsModalTitle: '📊 Estatísticas & Timeline',
        statsModalPrivacy: '100% local e offline',
        statsCloseLabel: 'Fechar',
        statsKpiToday: 'Hoje',
        statsKpiSessions: 'Sessões hoje',
        statsKpiRate: 'Conclusão (7d)',
        statsKpiStreak: 'Streak',
        statsInterruptedSub: '{n} interrompida(s)',
        statsWeekTitle: 'Últimos 7 dias',
        statsWeekAria: 'Minutos focados nos últimos 7 dias',
        statsTimelineTitle: 'Sessões recentes',
        statsStatusCompleted: '● Concluída',
        statsStatusInterrupted: '● Interrompida',
        statsEmptyText: 'Nenhuma sessão registrada ainda. Conclua um Pomodoro ou foque por pelo menos 5 min para iniciar seu histórico offline.',
        statsNoScene: '—',
        statsExportJson: '⬇ JSON',
        statsExportCsv: '⬇ CSV',
        statsClearAll: 'Limpar tudo',
        statsClearConfirm: 'Confirmar limpeza?',
        statsClearedToast: 'Histórico de foco limpo',
        statsExportJsonToast: 'JSON exportado',
        statsExportCsvToast: 'CSV exportado',
        statsExportErrToast: 'Download indisponível neste ambiente',
        statsTodayShort: 'Hoje',
        dateLocale: 'pt-BR'
      },
      en: {
        brand: 'Digital Clock',
        flipClock: 'Flip Clock',
        modeClock: 'Standard Clock',
        modePomodoro: 'Pomodoro Mode',
        modeDeadline: 'Deadline Mode',
        
        // Tooltips
        tooltipCenterType: 'Click to switch display mode (Clock, Pomodoro, Deadline)',
        tooltipSoundMixer: 'Focus Sounds: mixer for rain, fire, waves & brown noise',
        tooltipWorldClock: 'World Clock: mini interactive world map (up to 2 countries)',
        tooltipPiP: 'Picture-in-Picture: always-on-top floating window',
        tooltipReminders: 'Deadlines & Reminders: manage critical dates & timers',
        tooltipEyeVisibility: 'Visibility & Zen Mode: toggle elements & pure focus',
        tooltipFullscreen: 'Fullscreen: expand clock to full display (F)',
        tooltipBrightness: 'Night Mode: dim display brightness',
        tooltipHeaderWakeLock: 'Keep Screen Awake: choose mode (Off, Native or Video)',
        tooltipWakeOff: 'Keep awake: Off (click to choose mode)',
        tooltipWakeNative: 'Keep awake: Native active (click to switch mode)',
        tooltipWakeVideo: 'Keep awake: Looping Video active (click to switch mode)',
        tooltipWakePending: 'Keep awake: awaiting click (click to view status)',
        tooltipWakeUnavailable: 'Keep awake: unavailable here (click to switch)',
        tooltipSettings: 'Settings: themes, language, weather & preferences',
        tooltipWeather: 'Click to refresh weather for your location',

        // Labels
        settingsTitle: 'Settings',
        languageLabel: 'Language / Idioma',
        formatLabel: 'Time Format',
        secondLabel: 'Seconds',
        dateLabel: 'Day and Year',
        weatherLabel: 'Weather Widget',
        worldClockLabel: 'World Clock Cities',
        focusLabel: 'Daily Focus Goal',
        dockLabel: 'Bottom Mini Dock',
        autoHideLabel: 'Auto-Hide on Idle',
        wakeLockLabel: 'Keep Screen Awake',
        wakeModeOff: 'Off',
        wakeModeNative: 'Native',
        wakeModeVideo: 'Video',
        wakePopOffTitle: 'Off',
        wakePopOffDesc: 'Uses normal device screen timeout.',
        wakePopNativeTitle: 'Native (Wake Lock API)',
        wakePopNativeDesc: 'Lightweight default; releases on close.',
        wakePopVideoTitle: 'Looping Video',
        wakePopVideoDesc: 'Media fallback for restricted environments.',
        wakeBadgeOff: 'Off',
        wakeBadgeNativeActive: 'Native active',
        wakeBadgeVideoActive: 'Video active',
        wakeBadgePending: 'Awaiting click',
        wakeBadgeUnavailable: 'Unavailable',
        wakePopSync: 'Synced with Settings',
        wakePopEsc: 'Esc to close',
        wakeToastOff: 'Keep awake: Off (normal device screen timeout)',
        wakeToastNative: 'Keep awake: Native (Wake Lock API) active',
        wakeToastNativeUnavailable: 'Native mode unavailable in this browser',
        wakeToastVideo: 'Keep awake: Looping Video active',
        wakeToastVideoUnavailable: 'Video mode unavailable in this browser',
        wakeToastVideoClick: 'Click anywhere to start keep-alive video',
        burnInLabel: 'Anti-Burn-In Protection',
        soundLabel: 'Flip Sound',
        clockTemplateTitle: 'Clock Templates',
        zenModeBtn: 'Zen Mode (Clean Focus)',
        zenModeActive: 'Restore Elements',
        zenToastOn: '✨ Zen Mode active',
        zenToastOff: 'Elements restored',
        timerExtended: '+5 min added',

        // Templates
        tmplPureDark: 'Pure Dark',
        tmplDark: 'Dark',
        tmplLight: 'Light',
        tmplGreen: 'Green',
        tmplBlue: 'Blue',
        tmplRed: 'Red',
        tmplOrange: 'Orange',

        // Modals
        remindersModalTitle: 'Set Deadlines & Reminders',
        mapModalTitle: 'World Clock — Select up to 2 Cities',
        soundMixerTitle: '🎧 Ambient Focus Sounds',
        deadlineUrgentText: '⚠️ CRITICAL DEADLINE: LESS THAN 1 HOUR REMAINING!',
        btnActivateDeadlineText: 'Activate Deadline Countdown (DD:HH:MM)',
        btnCancelDeadlineText: '✕ Cancel Active Deadline',
        tabDeadline: 'Deadline',
        tabTimer: 'Pomodoro',
        tabDateTime: 'Alarm / Reminder',
        tooltipDeadlineBadge: 'Click to view or edit active deadline',
        deadlineCleared: 'Active deadline cancelled.',
        deadlineExpired: 'Expired!',
        deadlineExpiredTitle: '⏰ Deadline Expired!',
        deadlineWarn60Title: '⚠️ Less than 1 hour left!',
        deadlinePickDate: 'Choose a date and time.',
        deadlinePickFuture: 'Choose a future time.',
        deadlineDefaultTitle: 'Deadline',
        weatherLocal: 'Local',
        weatherUnavailable: 'Weather unavailable',
        noCitySelected: 'None selected (click the list below or the map)',
        removeLabel: 'Remove',
        alarmEmpty: 'No alarms scheduled.',
        alarmScheduledTitle: 'Scheduled Alarms',
        alarmDefaultTitle: 'Reminder',
        alarmAdded: '✓ Alarm scheduled!',
        alarmSnoozed: 'Alarm snoozed for 5 minutes.',
        alarmPopupTitle: 'Reminder Time!',
        alarmPopupDesc: 'The scheduled time has arrived.',
        btnSnooze: 'Snooze 5 min',
        btnDismiss: 'Dismiss',
        btnScheduleAlarm: 'Schedule Alarm',
        timerMaxWarning: 'Use at most 99 minutes in Pomodoro mode (MM:SS).',
        pipActivated: 'PiP window activated!',
        pipPopupBlocked: 'Pop-up blocked by browser. Allow pop-ups to use PiP.',
        tooltipScenes: 'Scenes: switch built-in or saved profiles in 1 click',
        dockLblScenes: 'Scenes',
        scenesTitle: '✨ Scenes',
        scenesEscLabel: 'Esc',
        scenesPresetsLabel: 'Built-in presets',
        scenesCustomLabel: 'Custom',
        sceneFocusName: 'Focus',
        sceneFocusDesc: 'Pomo 50m · Zen · Rain 30%',
        sceneMeetingName: 'Meeting',
        sceneMeetingDesc: 'Clock · Mute · World',
        sceneClosingName: 'Closing',
        sceneClosingDesc: 'Deadline · Focus · Date',
        sceneSaveBtn: 'Save current state',
        sceneLimitReached: 'Limit of 3 scenes',
        sceneSavedToast: 'Scene saved: {name}',
        sceneAppliedToast: 'Scene: {name}',
        sceneAppliedKeepPomo: 'Scene: {name} (Pomodoro kept)',
        sceneRenamedToast: 'Scene renamed',
        sceneRemovedToast: 'Scene removed',
        sceneRenameLabel: 'Rename scene',
        sceneDeleteLabel: 'Remove scene',
        sceneDefaultCustomName: 'My Scene',
        tooltipStats: 'Focus statistics and timeline (100% offline)',
        btnPomodoroStats: 'Stats',
        btnScenesOpenStats: 'View stats & timeline',
        statsModalTitle: '📊 Stats & Timeline',
        statsModalPrivacy: '100% local & offline',
        statsCloseLabel: 'Close',
        statsKpiToday: 'Today',
        statsKpiSessions: 'Sessions today',
        statsKpiRate: 'Completion (7d)',
        statsKpiStreak: 'Streak',
        statsInterruptedSub: '{n} interrupted',
        statsWeekTitle: 'Last 7 days',
        statsWeekAria: 'Focused minutes over the last 7 days',
        statsTimelineTitle: 'Recent sessions',
        statsStatusCompleted: '● Completed',
        statsStatusInterrupted: '● Interrupted',
        statsEmptyText: 'No sessions recorded yet. Complete a Pomodoro or focus for at least 5 min to start your offline history.',
        statsNoScene: '—',
        statsExportJson: '⬇ JSON',
        statsExportCsv: '⬇ CSV',
        statsClearAll: 'Clear all',
        statsClearConfirm: 'Confirm clear?',
        statsClearedToast: 'Focus history cleared',
        statsExportJsonToast: 'JSON exported',
        statsExportCsvToast: 'CSV exported',
        statsExportErrToast: 'Download unavailable in this environment',
        statsTodayShort: 'Today',
        dateLocale: 'en-US'
      }
    };

    // --- LEITURA SEGURA DO LOCALSTORAGE ---
    function safeReadJson(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed === null ? fallback : parsed;
      } catch (e) {
        console.warn('[FlipClock] Valor inválido em localStorage:', key);
        return fallback;
      }
    }

    // --- ESTADO GERAL DA APLICAÇÃO ---
    const savedLang = localStorage.getItem('flip_lang') || 'pt';
    const savedFormat = localStorage.getItem('flip_format_24');
    const defaultIs24H = savedFormat !== null ? (savedFormat === 'true') : (savedLang === 'pt');

    const savedWakeModeRaw = localStorage.getItem('flip_wake_lock_mode');
    const savedWakeLegacy = localStorage.getItem('flip_wake_lock');
    const initialWakeMode = ['off', 'native', 'video'].includes(savedWakeModeRaw)
      ? savedWakeModeRaw
      : (savedWakeLegacy === 'false' ? 'off' : 'native');
    const savedWakeLastRaw = localStorage.getItem('flip_wake_lock_last_mode');
    const initialWakeLastMode = ['native', 'video'].includes(savedWakeLastRaw)
      ? savedWakeLastRaw
      : (initialWakeMode === 'video' ? 'video' : 'native');

    const state = {
      lang: savedLang,
      theme: localStorage.getItem('flip_theme') || 'pure-dark',
      mode: localStorage.getItem('flip_display_mode') || 'clock', // 'clock' | 'pomodoro' | 'deadline'
      is24Hour: defaultIs24H,
      showSeconds: localStorage.getItem('flip_show_seconds') !== 'false',
      showDate: localStorage.getItem('flip_show_date') === 'true',
      showWeather: localStorage.getItem('flip_show_weather') !== 'false',
      showWorldClock: localStorage.getItem('flip_show_world_clock') !== 'false',
      showFocus: localStorage.getItem('flip_show_focus') !== 'false',
      autoHideOnIdle: localStorage.getItem('flip_auto_hide_idle') !== 'false',
      isZenMode: localStorage.getItem('flip_zen_mode') === 'true',
      wakeLockMode: initialWakeMode, // 'off' | 'native' | 'video'
      wakeLockLastMode: initialWakeLastMode, // 'native' | 'video'
      burnInProtection: localStorage.getItem('flip_burn_in') !== 'false',
      deadlineSoundEnabled: localStorage.getItem('flip_deadline_sound') !== 'false',
      isDimmed: false,
      lastDigits: { c1: '', c2: '', c3: '', c4: '', c5: '', c6: '' },
      // Deadline (DD:HH:MM)
      deadline: safeReadJson('flip_deadline', null),
      // Alarmes pontuais com soneca
      alarms: Array.isArray(safeReadJson('flip_alarms', [])) ? safeReadJson('flip_alarms', []) : [],
      // Pomodoro (MM:SS) com suporte robusto a pausa e duração
      pomodoro: safeReadJson('flip_pomodoro', null) || {
        duration: 25 * 60,
        remaining: 25 * 60,
        isRunning: false,
        endTime: null
      },
      // World Clock (até 2 cidades)
      worldCities: Array.isArray(safeReadJson('flip_world_cities', ['ny', 'tyo']))
        ? safeReadJson('flip_world_cities', ['ny', 'tyo'])
        : ['ny', 'tyo']
    };

    document.body.setAttribute('data-theme', state.theme);

    // =========================================================
    // INICIALIZAÇÃO DOS CARTÕES FLIP 3D
    // =========================================================
    const cards = {
      c1: initCard('card-c1'),
      c2: initCard('card-c2'),
      c3: initCard('card-c3'),
      c4: initCard('card-c4'),
      c5: initCard('card-c5'),
      c6: initCard('card-c6')
    };

    function initCard(id) {
      const el = document.getElementById(id);
      return {
        el: el,
        staticTop: el.querySelector('.static.top span'),
        staticBottom: el.querySelector('.static.bottom span'),
        flapTop: el.querySelector('.flap-top span'),
        flapBottom: el.querySelector('.flap-bottom span'),
        isFlipping: false
      };
    }

    function flipDigit(cardObj, nextVal) {
      if (cardObj.isFlipping) {
        cardObj.staticTop.textContent = nextVal;
        cardObj.staticBottom.textContent = nextVal;
        cardObj.flapTop.textContent = nextVal;
        cardObj.flapBottom.textContent = nextVal;
        return;
      }

      const currVal = cardObj.staticTop.textContent;
      if (currVal === nextVal) return;

      cardObj.isFlipping = true;
      cardObj.staticTop.textContent = nextVal;
      cardObj.staticBottom.textContent = currVal;
      cardObj.flapTop.textContent = currVal;
      cardObj.flapBottom.textContent = nextVal;

      cardObj.el.classList.add('flipping');

      setTimeout(() => {
        cardObj.staticBottom.textContent = nextVal;
        cardObj.flapTop.textContent = nextVal;
        cardObj.flapBottom.textContent = nextVal;
        cardObj.el.classList.remove('flipping');
        cardObj.isFlipping = false;
      }, 580);
    }

    // Cache de referências DOM do hotpath (OPP-20261226-W01)
    let clockDom = null;
    function getClockDom() {
      if (clockDom && clockDom.clockDisplay) return clockDom;
      clockDom = {
        ampmBadge: document.getElementById('ampmBadge'),
        clockDisplay: document.getElementById('clockDisplay'),
        urgentBanner: document.getElementById('deadlineUrgentBanner'),
        groupLabelsRow: document.getElementById('groupLabelsRow'),
        groupHours: document.getElementById('groupHours'),
        colon1: document.getElementById('colon1'),
        groupMinutes: document.getElementById('groupMinutes'),
        colon2: document.getElementById('colon2'),
        groupSeconds: document.getElementById('groupSeconds'),
        pomoWrap: document.getElementById('pomodoroControlsWrap'),
        deadlineBadge: document.getElementById('deadlineBadge'),
        deadlineBadgeText: document.getElementById('deadlineBadgeText')
      };
      return clockDom;
    }

    // =========================================================
    // LOOP PRINCIPAL DE ATUALIZAÇÃO (3 MODOS)
    // =========================================================
    function updateClock() {
      const now = new Date();
      let d1 = '0', d2 = '0', d3 = '0', d4 = '0', d5 = '0', d6 = '0';
      const {
        ampmBadge,
        clockDisplay,
        urgentBanner,
        groupLabelsRow,
        groupHours,
        colon1,
        groupMinutes,
        colon2,
        groupSeconds,
        pomoWrap
      } = getClockDom();

      // --- MODO 1: RELÓGIO PADRÃO (HH:MM:SS) ---
      if (state.mode === 'clock') {
        urgentBanner.classList.remove('show');
        clockDisplay.classList.remove('urgent', 'silent-warn', 'silent-critical', 'pomo-mode');
        groupLabelsRow.style.display = 'none';
        if (pomoWrap) pomoWrap.classList.remove('visible');

        // Visibilidade dos grupos
        if (groupHours) groupHours.style.display = 'flex';
        if (colon1) colon1.style.display = 'flex';
        if (groupMinutes) groupMinutes.style.display = 'flex';
        if (groupSeconds) groupSeconds.style.display = state.showSeconds ? 'flex' : 'none';
        if (colon2) colon2.style.display = state.showSeconds ? 'flex' : 'none';

        let hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();

        if (!state.is24Hour) {
          const isPM = hours >= 12;
          hours = hours % 12;
          hours = hours ? hours : 12;
          ampmBadge.textContent = isPM ? 'PM' : 'AM';
          ampmBadge.classList.add('visible');
        } else {
          ampmBadge.classList.remove('visible');
        }

        const hStr = String(hours).padStart(2, '0');
        const mStr = String(minutes).padStart(2, '0');
        const sStr = String(seconds).padStart(2, '0');

        d1 = hStr[0]; d2 = hStr[1];
        d3 = mStr[0]; d4 = mStr[1];
        d5 = sStr[0]; d6 = sStr[1];

        document.title = state.lang === 'pt' ? 'Flip Clock Online' : 'Digital Flip Clock';
      }

      // --- MODO 2: POMODORO / TIMER (4 CARTÕES: MM:SS) ---
      else if (state.mode === 'pomodoro') {
        urgentBanner.classList.remove('show');
        clockDisplay.classList.remove('urgent');
        clockDisplay.classList.add('pomo-mode');
        ampmBadge.classList.remove('visible');
        groupLabelsRow.style.display = 'none';
        if (pomoWrap) pomoWrap.classList.add('visible');

        // No modo Pomodoro: ocultamos o primeiro grupo (Horas) e colon1, exibindo 4 cartões (Minutos e Segundos)
        if (groupHours) groupHours.style.display = 'none';
        if (colon1) colon1.style.display = 'none';
        if (groupMinutes) groupMinutes.style.display = 'flex';
        if (colon2) colon2.style.display = 'flex';
        if (groupSeconds) groupSeconds.style.display = 'flex';

        // Lógica do Timer do Pomodoro
        if (state.pomodoro && state.pomodoro.isRunning) {
          const nowMs = Date.now();
          if (state.pomodoro.endTime) {
            const diffSec = Math.max(0, Math.ceil((state.pomodoro.endTime - nowMs) / 1000));
            state.pomodoro.remaining = diffSec;
            if (diffSec <= 0) {
              const nowEndMs = Date.now();
              const shouldRecord = !state.pomodoro.recorded;
              const finishedFocusedSec = shouldRecord
                ? Math.max(1, computeCurrentFocusedSec(state.pomodoro, nowEndMs) || (state.pomodoro.duration || 1500))
                : 0;
              const finishedMeta = shouldRecord ? {
                sessionId: state.pomodoro.sessionId || null,
                sessionStartedAt: state.pomodoro.sessionStartedAt || (nowEndMs - finishedFocusedSec * 1000),
                durationSec: state.pomodoro.duration || finishedFocusedSec
              } : null;
              state.pomodoro.isRunning = false;
              state.pomodoro.endTime = null;
              state.pomodoro.runStartedAt = null;
              if (shouldRecord) {
                state.pomodoro.accumulatedSec = finishedFocusedSec;
                state.pomodoro.recorded = true;
              }
              localStorage.setItem('flip_pomodoro', JSON.stringify(state.pomodoro));
              if (shouldRecord && typeof recordPomodoroSession === 'function') {
                recordPomodoroSession('completed', finishedFocusedSec, finishedMeta, nowEndMs);
              }
              playPomodoroEndChime();
              triggerPomodoroNotification();
              showToast(state.lang === 'pt' ? '🎉 Pomodoro concluído! Hora de descansar.' : '🎉 Pomodoro completed! Time for a break.');
            }
          }
        }

        const totalSec = Math.max(0, state.pomodoro ? state.pomodoro.remaining : 25 * 60);
        const isPomoRunning = Boolean(state.pomodoro && state.pomodoro.isRunning && totalSec > 0);
        const isPomoCritical = isPomoRunning && totalSec <= 60;
        const isPomoWarn = isPomoRunning && totalSec > 60 && totalSec <= 300;
        clockDisplay.classList.toggle('silent-critical', isPomoCritical);
        clockDisplay.classList.toggle('silent-warn', isPomoWarn);

        const mins = Math.floor(totalSec / 60);
        const secs = totalSec % 60;
        const mStr = String(mins).padStart(2, '0');
        const sStr = String(secs).padStart(2, '0');

        d1 = '0'; d2 = '0'; // ocultos
        d3 = mStr[0]; d4 = mStr[1]; // minutos no groupMinutes
        d5 = sStr[0]; d6 = sStr[1]; // segundos no groupSeconds

        document.title = `(${mStr}:${sStr}) Pomodoro`;
        updatePomodoroUI();
      }

      // --- MODO 3: DEADLINE & FECHAMENTO (DD:HH:MM) ---
      else if (state.mode === 'deadline') {
        ampmBadge.classList.remove('visible');
        groupLabelsRow.style.display = 'flex';
        clockDisplay.classList.remove('pomo-mode');
        if (pomoWrap) pomoWrap.classList.remove('visible');

        if (groupHours) groupHours.style.display = 'flex';
        if (colon1) colon1.style.display = 'flex';
        if (groupMinutes) groupMinutes.style.display = 'flex';
        if (colon2) colon2.style.display = 'flex';
        if (groupSeconds) groupSeconds.style.display = 'flex';

        if (state.deadline) {
          const diffMs = state.deadline.endTime - now.getTime();

          if (diffMs > 0) {
            const totalMinutes = Math.floor(diffMs / (1000 * 60));
            const days = Math.floor(totalMinutes / (60 * 24));
            const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
            const minutes = totalMinutes % 60;

            const dStr = String(Math.min(days, 99)).padStart(2, '0');
            const dTitle = days > 99 ? `${days}d+` : `${dStr}d`;
            const hStr = String(hours).padStart(2, '0');
            const mStr = String(minutes).padStart(2, '0');

            d1 = dStr[0]; d2 = dStr[1];
            d3 = hStr[0]; d4 = hStr[1];
            d5 = mStr[0]; d6 = mStr[1];

            // Sinalização silenciosa e alerta urgente: <= 60 min (âmbar) e <= 10 min (pulso suave)
            if (diffMs <= 60 * 60 * 1000) {
              urgentBanner.classList.add('show');
              clockDisplay.classList.add('urgent');
              const isDeadlineCritical = diffMs <= 10 * 60 * 1000;
              clockDisplay.classList.toggle('silent-critical', isDeadlineCritical);
              clockDisplay.classList.toggle('silent-warn', !isDeadlineCritical);
              if (!state.deadline.warned60m) {
                state.deadline.warned60m = true;
                localStorage.setItem('flip_deadline', JSON.stringify(state.deadline));
                if (state.deadlineSoundEnabled) {
                  playPomodoroEndChime();
                  triggerOsNotification(
                    (i18n[state.lang] || i18n.pt).deadlineWarn60Title,
                    state.deadline.title,
                    'deadline-warn-60'
                  );
                }
              }
            } else {
              urgentBanner.classList.remove('show');
              clockDisplay.classList.remove('urgent', 'silent-warn', 'silent-critical');
            }

            document.title = `(${dTitle} ${hStr}h ${mStr}m) ${state.deadline.title}`;
          } else {
            // Deadline expirou
            d1 = '0'; d2 = '0';
            d3 = '0'; d4 = '0';
            d5 = '0'; d6 = '0';
            urgentBanner.classList.add('show');
            clockDisplay.classList.add('urgent', 'silent-critical');
            clockDisplay.classList.remove('silent-warn');
            const tDead = i18n[state.lang] || i18n.pt;
            document.title = tDead.deadlineExpiredTitle;
            if (!state.deadline.expiredNotified) {
              state.deadline.expiredNotified = true;
              localStorage.setItem('flip_deadline', JSON.stringify(state.deadline));
              if (state.deadlineSoundEnabled) {
                playPomodoroEndChime();
                triggerOsNotification(tDead.deadlineExpiredTitle, state.deadline.title, 'deadline-expired');
              }
            }
          }
        } else {
          urgentBanner.classList.remove('show');
          clockDisplay.classList.remove('urgent', 'silent-warn', 'silent-critical');
          d1 = '0'; d2 = '0';
          d3 = '0'; d4 = '0';
          d5 = '0'; d6 = '0';
        }
      }

      // Renderiza os flaps
      const next = { c1: d1, c2: d2, c3: d3, c4: d4, c5: d5, c6: d6 };

      if (!state.lastDigits.c1) {
        Object.keys(cards).forEach(k => {
          cards[k].staticTop.textContent = next[k];
          cards[k].staticBottom.textContent = next[k];
          cards[k].flapTop.textContent = next[k];
          cards[k].flapBottom.textContent = next[k];
        });
        state.lastDigits = { ...next };
        updateDateDisplay(now);
        updateDeadlineBadge(now);
        return;
      }

      if (state.lastDigits.c1 !== next.c1) flipDigit(cards.c1, next.c1);
      if (state.lastDigits.c2 !== next.c2) flipDigit(cards.c2, next.c2);
      if (state.lastDigits.c3 !== next.c3) flipDigit(cards.c3, next.c3);
      if (state.lastDigits.c4 !== next.c4) flipDigit(cards.c4, next.c4);
      if (state.lastDigits.c5 !== next.c5) flipDigit(cards.c5, next.c5);
      if (state.lastDigits.c6 !== next.c6) flipDigit(cards.c6, next.c6);

      state.lastDigits = { ...next };

      if (now.getHours() === 0 && now.getMinutes() === 0 && now.getSeconds() === 0) {
        updateDateDisplay(now);
      }

      // Atualiza World Clock, Deadline Badge e verifica alarmes pontuais
      updateWorldClockDisplays();
      updateDeadlineBadge(now);
      checkAlarms(now);
    }

    function updateDateDisplay(date) {
      const t = i18n[state.lang] || i18n.pt;
      const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
      const el = document.getElementById('dateDisplay');
      if (el) el.textContent = date.toLocaleDateString(t.dateLocale, options);
    }

    // =========================================================
    // ALTERNÂNCIA DE MODOS (RELÓGIO / POMODORO / DEADLINE)
    // =========================================================
    function setDisplayMode(mode, opts = {}) {
      state.mode = mode;
      localStorage.setItem('flip_display_mode', mode);

      // Reseta cache dos flaps para animar
      state.lastDigits.c1 = '';
      
      // Atualiza título do modo
      const modeTitles = {
        clock: (i18n[state.lang] || i18n.pt).modeClock,
        pomodoro: (i18n[state.lang] || i18n.pt).modePomodoro,
        deadline: (i18n[state.lang] || i18n.pt).modeDeadline
      };

      // Atualiza Dock inferior
      document.querySelectorAll('.dock-btn[data-mode]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
      });

      // Se for deadline e não tiver deadline configurada, abre modal
      if (mode === 'deadline' && !state.deadline) {
        openDeadlineModal();
      }

      updateClock();
      if (!opts.silent) {
        showToast(`Modo: ${modeTitles[mode]}`);
      }
    }

    // Dock inferior (apenas botões de modo)
    document.querySelectorAll('.dock-btn[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        setDisplayMode(btn.dataset.mode);
      });
    });

    // Guarda centralizada de atalhos de teclado (Onda A)
    function shouldIgnoreKeyboardShortcut(e, opts = {}) {
      if (e.ctrlKey || e.altKey || e.metaKey) return true;
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return false;
      // Foco preso em modal já fechado (pointer-events: none) não deve bloquear atalhos
      if (target.closest('.modal-overlay:not(.active), .map-modal-overlay:not(.active)')) {
        return false;
      }
      if (target.isContentEditable || target.closest('input, textarea, select, [contenteditable="true"]')) {
        return true;
      }
      if (opts.blockButtons && target.closest('button, a, [role="button"]')) {
        return true;
      }
      return false;
    }

    function extendActiveTimerByMinutes(minutes) {
      const addMs = minutes * 60 * 1000;
      const addSec = minutes * 60;
      const t = i18n[state.lang] || i18n.pt;

      if (state.mode === 'pomodoro') {
        if (!state.pomodoro) {
          state.pomodoro = { duration: 25 * 60, remaining: 25 * 60, isRunning: false, endTime: null };
        }
        state.pomodoro.remaining = Math.max(0, (state.pomodoro.remaining || 0) + addSec);
        if (state.pomodoro.isRunning && state.pomodoro.endTime) {
          state.pomodoro.endTime += addMs;
        }
        localStorage.setItem('flip_pomodoro', JSON.stringify(state.pomodoro));
        updatePomodoroUI();
        updateClock();
        showToast(t.timerExtended || `+${minutes} min`);
        return true;
      }

      if (state.mode === 'deadline' && state.deadline) {
        const baseTime = state.deadline.endTime > Date.now() ? state.deadline.endTime : Date.now();
        state.deadline.endTime = baseTime + addMs;
        const newDiff = state.deadline.endTime - Date.now();
        if (newDiff > 0) state.deadline.expiredNotified = false;
        if (newDiff > 60 * 60 * 1000) state.deadline.warned60m = false;
        localStorage.setItem('flip_deadline', JSON.stringify(state.deadline));
        updateDeadlineBadge(new Date());
        updateClock();
        showToast(t.timerExtended || `+${minutes} min`);
        return true;
      }

      return false;
    }

    // Atalhos globais seguros: 1/2/3 (modos), Z (Zen), Espaço (pausar/retomar), E/+ (+5 min)
    document.addEventListener('keydown', (e) => {
      if (document.getElementById('statsModalOverlay')?.classList.contains('active')) return;
      const isSpace = e.code === 'Space' || e.key === ' ';
      if (shouldIgnoreKeyboardShortcut(e, { blockButtons: isSpace })) return;

      const keyLower = (e.key || '').toLowerCase();
      if (e.key === '1') {
        setDisplayMode('clock');
      } else if (e.key === '2') {
        setDisplayMode('pomodoro');
      } else if (e.key === '3') {
        setDisplayMode('deadline');
      } else if (keyLower === 'z') {
        toggleZenMode();
      } else if (isSpace && state.mode === 'pomodoro') {
        e.preventDefault();
        togglePomodoroRun();
      } else if (keyLower === 'e' || e.key === '+') {
        extendActiveTimerByMinutes(5);
      }
    });

    // =========================================================
    // CONFIGURAÇÃO DA DEADLINE & BADGE PRINCIPAL
    // =========================================================
    function syncDeadlineModalUI() {
      const btnCancel = document.getElementById('btnCancelDeadline');
      if (!btnCancel) return;
      if (state.deadline) {
        btnCancel.style.display = 'block';
      } else {
        btnCancel.style.display = 'none';
      }
    }

    function openDeadlineModal() {
      document.getElementById('remindersOverlay').classList.add('active');
      document.getElementById('tabDeadline').click();
      syncDeadlineModalUI();
    }

    function updateDeadlineBadge(now) {
      const { deadlineBadge: badge, deadlineBadgeText: textEl } = getClockDom();
      if (!badge || !textEl) return;

      if (!state.deadline) {
        badge.classList.remove('visible');
        badge.classList.remove('urgent');
        return;
      }

      const diffMs = state.deadline.endTime - now.getTime();
      badge.classList.add('visible');

      if (diffMs > 0) {
        const totalMinutes = Math.floor(diffMs / (1000 * 60));
        const days = Math.floor(totalMinutes / (60 * 24));
        const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
        const minutes = totalMinutes % 60;
        const seconds = Math.floor((diffMs / 1000) % 60);

        let timeStr = '';
        if (days > 0) {
          timeStr = `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
        } else if (hours > 0) {
          timeStr = `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
        } else {
          timeStr = `${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
        }

        textEl.textContent = `${state.deadline.title}: ${timeStr}`;

        if (diffMs <= 60 * 60 * 1000) {
          badge.classList.add('urgent');
        } else {
          badge.classList.remove('urgent');
        }
      } else {
        const t = i18n[state.lang] || i18n.pt;
        textEl.textContent = `${state.deadline.title}: ${t.deadlineExpired}`;
        badge.classList.add('urgent');
      }
    }

    const inputDeadlineDateTime = document.getElementById('inputDeadlineDateTime');
    const inputDeadlineTitle = document.getElementById('inputDeadlineTitle');
    const btnActivateDeadline = document.getElementById('btnActivateDeadline');
    const btnCancelDeadline = document.getElementById('btnCancelDeadline');
    const deadlineBadge = document.getElementById('deadlineBadge');
    const switchDeadlineSound = document.getElementById('switchDeadlineSound');

    if (deadlineBadge) {
      deadlineBadge.addEventListener('click', openDeadlineModal);
    }

    // Inicializa input com amanhã às 18:00
    const tomorrow18 = new Date();
    tomorrow18.setDate(tomorrow18.getDate() + 1);
    tomorrow18.setHours(18, 0, 0, 0);
    inputDeadlineDateTime.value = new Date(tomorrow18.getTime() - tomorrow18.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

    if (switchDeadlineSound) {
      switchDeadlineSound.checked = state.deadlineSoundEnabled;
      switchDeadlineSound.addEventListener('change', () => {
        state.deadlineSoundEnabled = switchDeadlineSound.checked;
        localStorage.setItem('flip_deadline_sound', String(state.deadlineSoundEnabled));
      });
    }

    btnActivateDeadline.addEventListener('click', () => {
      const t = i18n[state.lang] || i18n.pt;
      const val = inputDeadlineDateTime.value;
      if (!val) {
        showToast(t.deadlinePickDate);
        return;
      }

      const targetMs = new Date(val).getTime();
      if (isNaN(targetMs) || targetMs <= Date.now()) {
        showToast(t.deadlinePickFuture);
        return;
      }

      const title = inputDeadlineTitle.value.trim() || t.deadlineDefaultTitle;

      state.deadline = {
        endTime: targetMs,
        title: title,
        warned60m: false,
        expiredNotified: false
      };

      localStorage.setItem('flip_deadline', JSON.stringify(state.deadline));
      syncDeadlineModalUI();
      updateDeadlineBadge(new Date());
      updateReminderDot();
      updateClock();
      document.getElementById('remindersOverlay').classList.remove('active');
      setDisplayMode('deadline');
      showToast(`📅 Deadline "${title}"`);
    });

    if (btnCancelDeadline) {
      btnCancelDeadline.addEventListener('click', () => {
        state.deadline = null;
        localStorage.removeItem('flip_deadline');
        syncDeadlineModalUI();
        updateDeadlineBadge(new Date());
        updateReminderDot();
        updateClock();
        document.getElementById('remindersOverlay').classList.remove('active');
        const t = i18n[state.lang] || i18n.pt;
        showToast(t.deadlineCleared);
        if (state.mode === 'deadline') {
          setDisplayMode('clock');
        }
      });
    }

    // Presets de Deadline
    document.getElementById('presetEndOfDay').addEventListener('click', () => {
      const d = new Date();
      d.setHours(18, 0, 0, 0);
      if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
      inputDeadlineDateTime.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      inputDeadlineTitle.value = state.lang === 'pt' ? 'Fim do Expediente' : 'End of Day';
    });

    document.getElementById('presetEndOfWeek').addEventListener('click', () => {
      const d = new Date();
      const day = d.getDay();
      const diff = 5 - day; // Sexta
      d.setDate(d.getDate() + (diff >= 0 ? diff : diff + 7));
      d.setHours(18, 0, 0, 0);
      if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 7);
      inputDeadlineDateTime.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      inputDeadlineTitle.value = state.lang === 'pt' ? 'Prazo Semanal (Sexta-feira)' : 'Weekly Deadline (Friday)';
    });

    document.getElementById('presetEndOfMonth').addEventListener('click', () => {
      const d = new Date();
      const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0, 18, 0, 0);
      inputDeadlineDateTime.value = new Date(lastDay.getTime() - lastDay.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      inputDeadlineTitle.value = state.lang === 'pt' ? 'Fechamento Mensal' : 'Monthly Close';
    });

    document.getElementById('presetTaxDeadline').addEventListener('click', () => {
      const d = new Date();
      let target = new Date(d.getFullYear(), d.getMonth(), 20, 18, 0, 0);
      if (target.getTime() <= Date.now()) {
        target = new Date(d.getFullYear(), d.getMonth() + 1, 20, 18, 0, 0);
      }
      inputDeadlineDateTime.value = new Date(target.getTime() - target.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      inputDeadlineTitle.value = state.lang === 'pt' ? 'Entrega de Impostos' : 'Tax Filing';
    });

    // =========================================================
    // ALARMES / LEMBRETES PONTUAIS (COM SONECA 5 MIN)
    // =========================================================
    let activeAlarmId = null;
    const inputAlarmDateTime = document.getElementById('inputAlarmDateTime');
    const inputAlarmTitle = document.getElementById('inputAlarmTitle');
    const btnAddAlarm = document.getElementById('btnAddAlarm');
    const alarmsListEl = document.getElementById('alarmsList');
    const alarmPopupOverlay = document.getElementById('alarmPopupOverlay');
    const alarmPopupTitleEl = document.getElementById('alarmPopupTitle');
    const alarmPopupDescEl = document.getElementById('alarmPopupDesc');
    const btnSnooze = document.getElementById('btnSnooze');
    const btnDismiss = document.getElementById('btnDismiss');
    const reminderDotEl = document.getElementById('reminderDot');

    function toLocalDateTimeInput(dateObj) {
      return new Date(dateObj.getTime() - dateObj.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    }

    if (inputAlarmDateTime) {
      inputAlarmDateTime.value = toLocalDateTimeInput(new Date(Date.now() + 30 * 60 * 1000));
    }

    function saveAlarms() {
      localStorage.setItem('flip_alarms', JSON.stringify(state.alarms));
    }

    function updateReminderDot() {
      if (!reminderDotEl) return;
      const hasAny = Boolean(state.deadline) || (Array.isArray(state.alarms) && state.alarms.length > 0);
      reminderDotEl.classList.toggle('show', hasAny);
    }

    function renderAlarmsList() {
      if (!alarmsListEl) return;
      const t = i18n[state.lang] || i18n.pt;
      alarmsListEl.replaceChildren();

      const sorted = [...state.alarms].sort((a, b) => a.targetTime - b.targetTime);
      if (sorted.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'alarms-empty';
        empty.textContent = t.alarmEmpty;
        alarmsListEl.appendChild(empty);
        return;
      }

      const locale = t.dateLocale || 'pt-BR';
      sorted.forEach(alarm => {
        const item = document.createElement('div');
        item.className = 'alarm-item';

        const info = document.createElement('div');
        info.className = 'alarm-item-info';

        const titleEl = document.createElement('span');
        titleEl.className = 'alarm-item-title';
        titleEl.textContent = alarm.title;

        const timeEl = document.createElement('span');
        timeEl.className = 'alarm-item-time';
        timeEl.textContent = new Date(alarm.targetTime).toLocaleString(locale, {
          day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        info.appendChild(titleEl);
        info.appendChild(timeEl);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-delete-alarm';
        delBtn.textContent = '✕';
        delBtn.title = t.removeLabel;
        delBtn.addEventListener('click', () => {
          state.alarms = state.alarms.filter(a => a.id !== alarm.id);
          saveAlarms();
          renderAlarmsList();
          updateReminderDot();
        });

        item.appendChild(info);
        item.appendChild(delBtn);
        alarmsListEl.appendChild(item);
      });
    }

    function checkAlarms(now) {
      if (!Array.isArray(state.alarms) || state.alarms.length === 0 || activeAlarmId !== null) return;
      const nowMs = now.getTime();
      const due = state.alarms.find(a => !a.triggered && a.targetTime <= nowMs);
      if (!due) return;

      due.triggered = true;
      activeAlarmId = due.id;
      saveAlarms();

      const t = i18n[state.lang] || i18n.pt;
      if (alarmPopupTitleEl) alarmPopupTitleEl.textContent = t.alarmPopupTitle;
      if (alarmPopupDescEl) alarmPopupDescEl.textContent = due.title;
      if (alarmPopupOverlay) alarmPopupOverlay.classList.add('active');

      playPomodoroEndChime();
      triggerOsNotification(`🔔 ${t.alarmPopupTitle}`, due.title, `alarm-${due.id}`);
    }

    if (btnAddAlarm) {
      btnAddAlarm.addEventListener('click', () => {
        const t = i18n[state.lang] || i18n.pt;
        const val = inputAlarmDateTime ? inputAlarmDateTime.value : '';
        if (!val) {
          showToast(t.deadlinePickDate);
          return;
        }
        const targetMs = new Date(val).getTime();
        if (isNaN(targetMs) || targetMs <= Date.now()) {
          showToast(t.deadlinePickFuture);
          return;
        }

        const title = (inputAlarmTitle ? inputAlarmTitle.value.trim() : '') || t.alarmDefaultTitle;
        state.alarms.push({
          id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          targetTime: targetMs,
          title,
          triggered: false
        });
        saveAlarms();
        renderAlarmsList();
        updateReminderDot();

        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
        if (inputAlarmTitle) inputAlarmTitle.value = '';
        showToast(t.alarmAdded);
      });
    }

    if (btnSnooze) {
      btnSnooze.addEventListener('click', () => {
        const t = i18n[state.lang] || i18n.pt;
        const alarm = state.alarms.find(a => a.id === activeAlarmId);
        if (alarm) {
          alarm.targetTime = Date.now() + 5 * 60 * 1000;
          alarm.triggered = false;
          saveAlarms();
          renderAlarmsList();
          updateReminderDot();
        }
        activeAlarmId = null;
        if (alarmPopupOverlay) alarmPopupOverlay.classList.remove('active');
        showToast(t.alarmSnoozed);
      });
    }

    if (btnDismiss) {
      btnDismiss.addEventListener('click', () => {
        if (activeAlarmId !== null) {
          state.alarms = state.alarms.filter(a => a.id !== activeAlarmId);
          saveAlarms();
          renderAlarmsList();
          updateReminderDot();
        }
        activeAlarmId = null;
        if (alarmPopupOverlay) alarmPopupOverlay.classList.remove('active');
      });
    }

    // =========================================================
    // MIXER DE SONS AMBIENTES (100% OFFLINE VIA WEB AUDIO)
    // =========================================================
    let audioCtx = null;
    const soundNodes = {
      rain: null,
      fire: null,
      waves: null,
      cafe: null,
      brown: null
    };
    const noiseBufferCache = {};
    let suspendTimeout = null;

    function initAudioContext() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    }

    function scheduleAudioSuspension() {
      if (suspendTimeout) clearTimeout(suspendTimeout);
      suspendTimeout = setTimeout(() => {
        if (!audioCtx || audioCtx.state !== 'running') return;
        const hasActiveChannel = Object.values(soundNodes).some(
          ch => ch && ch.gain && ch.gain.gain.value > 0.001
        );
        if (!hasActiveChannel && (!state.pomodoro || !state.pomodoro.isRunning)) {
          audioCtx.suspend().catch(() => {});
        }
      }, 5000);
    }

    // Desbloqueio antecipado no primeiro gesto do usuário
    window.addEventListener('pointerdown', () => {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    }, { once: true });

    // Gerador de buffer de ruído com cache e emenda suave (crossfade de 1024 amostras)
    function getNoiseBuffer(type) {
      if (noiseBufferCache[type]) {
        return noiseBufferCache[type];
      }

      initAudioContext();
      const bufferSize = audioCtx.sampleRate * 4;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          data[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = data[i];
          data[i] *= 3.5;
        } else {
          // Pink/Rain noise
          data[i] = (lastOut + (0.05 * white)) / 1.05;
          lastOut = data[i];
          data[i] *= 2.0;
        }
      }

      // Janelamento de borda (crossfade de 1024 amostras) para eliminar cliques no loop
      const fadeLen = Math.min(1024, Math.floor(bufferSize / 8));
      for (let i = 0; i < fadeLen; i++) {
        const blendRatio = i / fadeLen;
        const blended = (1 - blendRatio) * data[bufferSize - fadeLen + i] + blendRatio * data[i];
        data[i] = blended;
        data[bufferSize - fadeLen + i] = blended;
      }

      noiseBufferCache[type] = buffer;
      return buffer;
    }

    function createSoundChannel(type) {
      initAudioContext();
      const noise = audioCtx.createBufferSource();
      noise.buffer = getNoiseBuffer(type === 'brown' ? 'brown' : 'pink');
      noise.loop = true;

      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      if (type === 'rain') {
        filter.type = 'lowpass';
        filter.frequency.value = 1100;
      } else if (type === 'fire') {
        filter.type = 'lowpass';
        filter.frequency.value = 450;
      } else if (type === 'waves') {
        filter.type = 'bandpass';
        filter.frequency.value = 500;
        filter.Q.value = 1.2;
      } else if (type === 'cafe') {
        filter.type = 'lowpass';
        filter.frequency.value = 800;
      } else if (type === 'brown') {
        filter.type = 'lowpass';
        filter.frequency.value = 350;
      }

      gain.gain.value = 0;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      noise.start();

      return { source: noise, filter: filter, gain: gain };
    }

    function setChannelVolume(channelName, valPercent) {
      initAudioContext();
      if (!soundNodes[channelName]) {
        soundNodes[channelName] = createSoundChannel(channelName);
      }
      const gainVal = (valPercent / 100) * 0.45; // escala segura
      soundNodes[channelName].gain.gain.setTargetAtTime(gainVal, audioCtx.currentTime, 0.08);

      if (gainVal <= 0.001) {
        scheduleAudioSuspension();
      }
    }

    // Sliders do Mixer
    const sliders = [
      { id: 'sliderRain', valId: 'valRain', name: 'rain' },
      { id: 'sliderFire', valId: 'valFire', name: 'fire' },
      { id: 'sliderWaves', valId: 'valWaves', name: 'waves' },
      { id: 'sliderCafe', valId: 'valCafe', name: 'cafe' },
      { id: 'sliderBrown', valId: 'valBrown', name: 'brown' }
    ];

    sliders.forEach(s => {
      const sliderEl = document.getElementById(s.id);
      const valEl = document.getElementById(s.valId);
      sliderEl.addEventListener('input', (e) => {
        valEl.textContent = `${e.target.value}%`;
        setChannelVolume(s.name, parseInt(e.target.value, 10));
      });
    });

    document.getElementById('btnMuteAllSounds').addEventListener('click', () => {
      sliders.forEach(s => {
        document.getElementById(s.id).value = 0;
        document.getElementById(s.valId).textContent = '0%';
        setChannelVolume(s.name, 0);
      });
      showToast('Sons silenciados.');
    });

    const btnSoundMixer = document.getElementById('btnSoundMixer');
    const soundPopover = document.getElementById('soundPopover');

    btnSoundMixer.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !soundPopover.classList.contains('open');
      if (willOpen) {
        document.getElementById('eyePopover')?.classList.remove('open');
        closeWakePopover(false);
        if (typeof closeScenesPopover === 'function') closeScenesPopover(false);
      }
      soundPopover.classList.toggle('open', willOpen);
      syncPopoverOpenClass();
    });

    document.addEventListener('click', (e) => {
      if (!soundPopover.contains(e.target) && e.target !== btnSoundMixer) {
        soundPopover.classList.remove('open');
        syncPopoverOpenClass();
      }
    });

    // =========================================================
    // WORLD CLOCK COM MAPA MUNDI GLOBAL (65+ CIDADES & BUSCA)
    // =========================================================
    const worldCitiesData = {
      // América do Sul
      sp: { name: 'São Paulo', country: 'Brasil', flag: '🇧🇷', tz: 'America/Sao_Paulo', lat: -23.55, lon: -46.63 },
      rio: { name: 'Rio de Janeiro', country: 'Brasil', flag: '🇧🇷', tz: 'America/Sao_Paulo', lat: -22.90, lon: -43.17 },
      bsb: { name: 'Brasília', country: 'Brasil', flag: '🇧🇷', tz: 'America/Sao_Paulo', lat: -15.79, lon: -47.88 },
      bue: { name: 'Buenos Aires', country: 'Argentina', flag: '🇦🇷', tz: 'America/Argentina/Buenos_Aires', lat: -34.60, lon: -58.38 },
      scl: { name: 'Santiago', country: 'Chile', flag: '🇨🇱', tz: 'America/Santiago', lat: -33.44, lon: -70.66 },
      lim: { name: 'Lima', country: 'Peru', flag: '🇵🇪', tz: 'America/Lima', lat: -12.04, lon: -77.04 },
      bog: { name: 'Bogotá', country: 'Colômbia', flag: '🇨🇴', tz: 'America/Bogota', lat: 4.71, lon: -74.07 },
      mvd: { name: 'Montevidéu', country: 'Uruguai', flag: '🇺🇾', tz: 'America/Montevideo', lat: -34.90, lon: -56.16 },
      asu: { name: 'Assunção', country: 'Paraguai', flag: '🇵🇾', tz: 'America/Asuncion', lat: -25.26, lon: -57.57 },
      uio: { name: 'Quito', country: 'Equador', flag: '🇪🇨', tz: 'America/Guayaquil', lat: -0.18, lon: -78.46 },
      ccs: { name: 'Caracas', country: 'Venezuela', flag: '🇻🇪', tz: 'America/Caracas', lat: 10.48, lon: -66.90 },
      lpz: { name: 'La Paz', country: 'Bolívia', flag: '🇧🇴', tz: 'America/La_Paz', lat: -16.50, lon: -68.11 },

      // América do Norte
      ny: { name: 'Nova York', country: 'EUA', flag: '🇺🇸', tz: 'America/New_York', lat: 40.71, lon: -74.00 },
      la: { name: 'Los Angeles', country: 'EUA', flag: '🇺🇸', tz: 'America/Los_Angeles', lat: 34.05, lon: -118.24 },
      chi: { name: 'Chicago', country: 'EUA', flag: '🇺🇸', tz: 'America/Chicago', lat: 41.87, lon: -87.62 },
      mia: { name: 'Miami', country: 'EUA', flag: '🇺🇸', tz: 'America/New_York', lat: 25.76, lon: -80.19 },
      sf: { name: 'São Francisco', country: 'EUA', flag: '🇺🇸', tz: 'America/Los_Angeles', lat: 37.77, lon: -122.41 },
      tor: { name: 'Toronto', country: 'Canadá', flag: '🇨🇦', tz: 'America/Toronto', lat: 43.65, lon: -79.38 },
      yvr: { name: 'Vancouver', country: 'Canadá', flag: '🇨🇦', tz: 'America/Vancouver', lat: 49.28, lon: -123.12 },
      mex: { name: 'Cidade do México', country: 'México', flag: '🇲🇽', tz: 'America/Mexico_City', lat: 19.43, lon: -99.13 },
      hnl: { name: 'Honolulu', country: 'Havaí (EUA)', flag: '🇺🇸', tz: 'Pacific/Honolulu', lat: 21.30, lon: -157.85 },

      // Europa
      lon: { name: 'Londres', country: 'Reino Unido', flag: '🇬🇧', tz: 'Europe/London', lat: 51.50, lon: -0.12 },
      lis: { name: 'Lisboa', country: 'Portugal', flag: '🇵🇹', tz: 'Europe/Lisbon', lat: 38.72, lon: -9.13 },
      mad: { name: 'Madri', country: 'Espanha', flag: '🇪🇸', tz: 'Europe/Madrid', lat: 40.41, lon: -3.70 },
      bcn: { name: 'Barcelona', country: 'Espanha', flag: '🇪🇸', tz: 'Europe/Madrid', lat: 41.38, lon: 2.17 },
      par: { name: 'Paris', country: 'França', flag: '🇫🇷', tz: 'Europe/Paris', lat: 48.85, lon: 2.35 },
      ber: { name: 'Berlim', country: 'Alemanha', flag: '🇩🇪', tz: 'Europe/Berlin', lat: 52.52, lon: 13.40 },
      rom: { name: 'Roma', country: 'Itália', flag: '🇮🇹', tz: 'Europe/Rome', lat: 41.90, lon: 12.49 },
      ams: { name: 'Amsterdã', country: 'Holanda', flag: '🇳🇱', tz: 'Europe/Amsterdam', lat: 52.36, lon: 4.90 },
      dub: { name: 'Dublin', country: 'Irlanda', flag: '🇮🇪', tz: 'Europe/Dublin', lat: 53.34, lon: -6.26 },
      bru: { name: 'Bruxelas', country: 'Bélgica', flag: '🇧🇪', tz: 'Europe/Brussels', lat: 50.85, lon: 4.35 },
      zrh: { name: 'Zurique', country: 'Suíça', flag: '🇨🇭', tz: 'Europe/Zurich', lat: 47.37, lon: 8.54 },
      vie: { name: 'Viena', country: 'Áustria', flag: '🇦🇹', tz: 'Europe/Vienna', lat: 48.20, lon: 16.37 },
      waw: { name: 'Varsóvia', country: 'Polônia', flag: '🇵🇱', tz: 'Europe/Warsaw', lat: 52.22, lon: 21.01 },
      sto: { name: 'Estocolmo', country: 'Suécia', flag: '🇸🇪', tz: 'Europe/Stockholm', lat: 59.32, lon: 18.06 },
      osl: { name: 'Oslo', country: 'Noruega', flag: '🇳🇴', tz: 'Europe/Oslo', lat: 59.91, lon: 10.75 },
      cph: { name: 'Copenhague', country: 'Dinamarca', flag: '🇩🇰', tz: 'Europe/Copenhagen', lat: 55.67, lon: 12.56 },
      ath: { name: 'Atenas', country: 'Grécia', flag: '🇬🇷', tz: 'Europe/Athens', lat: 37.98, lon: 23.72 },
      ist: { name: 'Istambul', country: 'Turquia', flag: '🇹🇷', tz: 'Europe/Istanbul', lat: 41.00, lon: 28.97 },
      mow: { name: 'Moscou', country: 'Rússia', flag: '🇷🇺', tz: 'Europe/Moscow', lat: 55.75, lon: 37.61 },

      // Ásia & Oriente Médio
      tyo: { name: 'Tóquio', country: 'Japão', flag: '🇯🇵', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.76 },
      sel: { name: 'Seul', country: 'Coreia do Sul', flag: '🇰🇷', tz: 'Asia/Seoul', lat: 37.56, lon: 126.97 },
      bjs: { name: 'Pequim', country: 'China', flag: '🇨🇳', tz: 'Asia/Shanghai', lat: 39.90, lon: 116.40 },
      sha: { name: 'Xangai', country: 'China', flag: '🇨🇳', tz: 'Asia/Shanghai', lat: 31.23, lon: 121.47 },
      hkg: { name: 'Hong Kong', country: 'Hong Kong', flag: '🇭🇰', tz: 'Asia/Hong_Kong', lat: 22.31, lon: 114.16 },
      sin: { name: 'Singapura', country: 'Singapura', flag: '🇸🇬', tz: 'Asia/Singapore', lat: 1.35, lon: 103.81 },
      bkk: { name: 'Bangcoc', country: 'Tailândia', flag: '🇹🇭', tz: 'Asia/Bangkok', lat: 13.75, lon: 100.50 },
      dxb: { name: 'Dubai', country: 'EAU', flag: '🇦🇪', tz: 'Asia/Dubai', lat: 25.20, lon: 55.27 },
      doh: { name: 'Doha', country: 'Catar', flag: '🇶🇦', tz: 'Asia/Qatar', lat: 25.28, lon: 51.53 },
      tlv: { name: 'Tel Aviv', country: 'Israel', flag: '🇮🇱', tz: 'Asia/Jerusalem', lat: 32.08, lon: 34.78 },
      del: { name: 'Nova Délhi', country: 'Índia', flag: '🇮🇳', tz: 'Asia/Kolkata', lat: 28.61, lon: 77.20 },
      bom: { name: 'Mumbai', country: 'Índia', flag: '🇮🇳', tz: 'Asia/Kolkata', lat: 19.07, lon: 72.87 },
      jkt: { name: 'Jacarta', country: 'Indonésia', flag: '🇮🇩', tz: 'Asia/Jakarta', lat: -6.20, lon: 106.84 },
      kul: { name: 'Kuala Lumpur', country: 'Malásia', flag: '🇲🇾', tz: 'Asia/Kuala_Lumpur', lat: 3.13, lon: 101.68 },
      ruh: { name: 'Riad', country: 'Arábia Saudita', flag: '🇸🇦', tz: 'Asia/Riyadh', lat: 24.71, lon: 46.67 },

      // Oceania
      syd: { name: 'Sydney', country: 'Austrália', flag: '🇦🇺', tz: 'Australia/Sydney', lat: -33.86, lon: 151.20 },
      mel: { name: 'Melbourne', country: 'Austrália', flag: '🇦🇺', tz: 'Australia/Melbourne', lat: -37.81, lon: 144.96 },
      bne: { name: 'Brisbane', country: 'Austrália', flag: '🇦🇺', tz: 'Australia/Brisbane', lat: -27.46, lon: 153.02 },
      per: { name: 'Perth', country: 'Austrália', flag: '🇦🇺', tz: 'Australia/Perth', lat: -31.95, lon: 115.86 },
      akl: { name: 'Auckland', country: 'Nova Zelândia', flag: '🇳🇿', tz: 'Pacific/Auckland', lat: -36.84, lon: 174.76 },

      // África
      cai: { name: 'Cairo', country: 'Egito', flag: '🇪🇬', tz: 'Africa/Cairo', lat: 30.04, lon: 31.23 },
      jnb: { name: 'Joanesburgo', country: 'África do Sul', flag: '🇿🇦', tz: 'Africa/Johannesburg', lat: -26.20, lon: 28.04 },
      cpt: { name: 'Cidade do Cabo', country: 'África do Sul', flag: '🇿🇦', tz: 'Africa/Johannesburg', lat: -33.92, lon: 18.42 },
      nbo: { name: 'Nairóbi', country: 'Quênia', flag: '🇰🇪', tz: 'Africa/Nairobi', lat: -1.29, lon: 36.82 },
      cas: { name: 'Casablanca', country: 'Marrocos', flag: '🇲🇦', tz: 'Africa/Casablanca', lat: 33.57, lon: -7.58 },
      lad: { name: 'Luanda', country: 'Angola', flag: '🇦🇴', tz: 'Africa/Luanda', lat: -8.83, lon: 13.23 }
    };

    function renderWorldMapPins() {
      const gPins = document.getElementById('mapPinsDynamicGroup');
      if (!gPins) return;
      gPins.replaceChildren();

      const SVG_NS = 'http://www.w3.org/2000/svg';
      Object.keys(worldCitiesData).forEach(cId => {
        const c = worldCitiesData[cId];
        const isSel = state.worldCities.includes(cId);

        // Projeção Equirretangular: lon [-180, 180] -> x [0, 1000], lat [-90, 90] -> y [500, 0]
        const x = ((c.lon + 180) / 360) * 1000;
        const y = ((90 - c.lat) / 180) * 500;

        const pinG = document.createElementNS(SVG_NS, 'g');
        pinG.setAttribute('class', `map-pin ${isSel ? 'active' : ''}`);
        pinG.setAttribute('data-city-id', cId);
        pinG.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);

        const pulse = document.createElementNS(SVG_NS, 'circle');
        pulse.setAttribute('class', 'pin-pulse');
        pulse.setAttribute('cx', '0');
        pulse.setAttribute('cy', '0');
        pulse.setAttribute('r', '10');

        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('class', 'pin-dot');
        dot.setAttribute('cx', '0');
        dot.setAttribute('cy', '0');
        dot.setAttribute('r', isSel ? '6' : '3.5');

        const titleEl = document.createElementNS(SVG_NS, 'title');
        titleEl.textContent = `${c.name} (${c.country})`;

        pinG.appendChild(pulse);
        pinG.appendChild(dot);
        pinG.appendChild(titleEl);

        pinG.addEventListener('click', () => toggleWorldCity(cId));
        gPins.appendChild(pinG);
      });
    }

    function renderCityPickerList(searchQuery = '') {
      const listEl = document.getElementById('cityPickerList');
      if (!listEl) return;
      listEl.replaceChildren();

      const q = searchQuery.toLowerCase().trim();

      const cityKeys = Object.keys(worldCitiesData).filter(cId => {
        if (!q) return true;
        const c = worldCitiesData[cId];
        return c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q);
      });

      if (cityKeys.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--ui-muted); font-size: 13px; padding: 20px;';
        empty.textContent = `Nenhuma cidade encontrada para "${searchQuery}"`;
        listEl.appendChild(empty);
        return;
      }

      cityKeys.forEach(cId => {
        const c = worldCitiesData[cId];
        const isSel = state.worldCities.includes(cId);
        const btn = document.createElement('button');
        btn.className = `city-btn ${isSel ? 'active' : ''}`;

        const info = document.createElement('div');
        info.className = 'city-btn-info';

        const nameEl = document.createElement('span');
        nameEl.className = 'city-btn-name';
        nameEl.textContent = `${c.flag} ${c.name}`;

        const countryEl = document.createElement('span');
        countryEl.className = 'city-btn-country';
        countryEl.textContent = c.country;

        const mark = document.createElement('span');
        mark.textContent = isSel ? '✓' : '+';

        info.appendChild(nameEl);
        info.appendChild(countryEl);
        btn.appendChild(info);
        btn.appendChild(mark);
        btn.addEventListener('click', () => toggleWorldCity(cId));
        listEl.appendChild(btn);
      });

      renderSelectedChips();
    }

    function renderSelectedChips() {
      const cont = document.getElementById('selectedChipsContainer');
      if (!cont) return;
      cont.replaceChildren();

      if (state.worldCities.length === 0) {
        const t = i18n[state.lang] || i18n.pt;
        const msg = document.createElement('span');
        msg.style.cssText = 'font-size: 12px; color: var(--ui-muted); font-style: italic;';
        msg.textContent = t.noCitySelected;
        cont.appendChild(msg);
        return;
      }

      const tRemove = (i18n[state.lang] || i18n.pt).removeLabel;
      state.worldCities.forEach(cId => {
        const c = worldCitiesData[cId];
        if (!c) return;
        const chip = document.createElement('div');
        chip.className = 'selected-city-chip';

        const label = document.createElement('span');
        label.textContent = `${c.flag} ${c.name}`;

        const btnRemove = document.createElement('button');
        btnRemove.className = 'btn-remove-chip';
        btnRemove.setAttribute('data-city-id', cId);
        btnRemove.title = tRemove;
        btnRemove.textContent = '✕';
        btnRemove.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleWorldCity(cId);
        });

        chip.appendChild(label);
        chip.appendChild(btnRemove);
        cont.appendChild(chip);
      });
    }

    function toggleWorldCity(cId) {
      if (state.worldCities.includes(cId)) {
        state.worldCities = state.worldCities.filter(id => id !== cId);
      } else {
        if (state.worldCities.length >= 2) {
          state.worldCities.shift(); // Remove o mais antigo para manter até 2
        }
        state.worldCities.push(cId);
      }

      localStorage.setItem('flip_world_cities', JSON.stringify(state.worldCities));
      renderWorldMapPins();
      renderCityPickerList(document.getElementById('citySearchInput')?.value || '');
      updateWorldClockDisplays();
      syncVisibilityUI();
    }

    function updateWorldClockDisplays() {
      const row = document.getElementById('worldClockRow');
      if (!row) return;

      if (!state.showWorldClock || state.worldCities.length === 0) {
        row.classList.remove('visible');
        return;
      }
      row.classList.add('visible');
      row.replaceChildren();

      const now = new Date();
      state.worldCities.forEach(cId => {
        const c = worldCitiesData[cId];
        if (!c) return;
        const timeStr = now.toLocaleTimeString('pt-BR', {
          timeZone: c.tz,
          hour: '2-digit',
          minute: '2-digit',
          hour12: !state.is24Hour
        });

        const chip = document.createElement('div');
        chip.className = 'world-chip';

        const flagEl = document.createElement('span');
        flagEl.className = 'world-chip-flag';
        flagEl.textContent = c.flag;

        const nameEl = document.createElement('span');
        nameEl.textContent = `${c.name}:`;

        const timeEl = document.createElement('span');
        timeEl.className = 'world-chip-time';
        timeEl.textContent = timeStr;

        chip.appendChild(flagEl);
        chip.appendChild(nameEl);
        chip.appendChild(timeEl);
        row.appendChild(chip);
      });
    }

    const btnWorldClock = document.getElementById('btnWorldClock');
    const mapModalOverlay = document.getElementById('mapModalOverlay');
    const btnCloseMapModal = document.getElementById('btnCloseMapModal');
    const citySearchInput = document.getElementById('citySearchInput');

    if (citySearchInput) {
      citySearchInput.addEventListener('input', (e) => {
        renderCityPickerList(e.target.value);
      });
    }

    btnWorldClock.addEventListener('click', () => {
      renderWorldMapPins();
      renderCityPickerList('');
      if (citySearchInput) citySearchInput.value = '';
      mapModalOverlay.classList.add('active');
    });

    btnCloseMapModal.addEventListener('click', () => {
      mapModalOverlay.classList.remove('active');
    });

    mapModalOverlay.addEventListener('click', (e) => {
      if (e.target === mapModalOverlay) mapModalOverlay.classList.remove('active');
    });

    // =========================================================
    // PICTURE-IN-PICTURE (PIP)
    // =========================================================
    const btnPiP = document.getElementById('btnPiP');
    async function togglePiP() {
      if ('documentPictureInPicture' in window) {
        if (window.documentPictureInPicture.window) {
          window.documentPictureInPicture.window.close();
          return;
        }
        try {
          const pipWindow = await window.documentPictureInPicture.requestWindow({
            width: 480,
            height: 270
          });

          // Copia estilos para a janela PiP
          [...document.styleSheets].forEach(sheet => {
            try {
              const style = document.createElement('style');
              style.textContent = [...sheet.cssRules].map(r => r.cssText).join('');
              pipWindow.document.head.appendChild(style);
            } catch (e) {}
          });

          pipWindow.document.body.className = document.body.className;
          pipWindow.document.body.setAttribute('data-theme', document.body.getAttribute('data-theme'));

          const clone = document.getElementById('clockContainer').cloneNode(true);
          pipWindow.document.body.appendChild(clone);

          // Sincroniza PiP em tempo real (atualiza apenas texto/visibilidade sem destruir o DOM)
          const pipSync = setInterval(() => {
            if (!window.documentPictureInPicture.window) {
              clearInterval(pipSync);
              return;
            }
            const srcDisplay = document.getElementById('clockDisplay');
            const destDisplay = pipWindow.document.getElementById('clockDisplay');
            if (srcDisplay && destDisplay) {
              destDisplay.className = srcDisplay.className;
            }
            ['groupHours', 'colon1', 'groupMinutes', 'colon2', 'groupSeconds', 'ampmBadge'].forEach(elId => {
              const s = document.getElementById(elId);
              const d = pipWindow.document.getElementById(elId);
              if (!s || !d) return;
              d.style.display = s.style.display;
              if (elId === 'ampmBadge') {
                d.className = s.className;
                d.textContent = s.textContent;
              }
            });
            ['card-c1', 'card-c2', 'card-c3', 'card-c4', 'card-c5', 'card-c6'].forEach(cardId => {
              const sCard = document.getElementById(cardId);
              const dCard = pipWindow.document.getElementById(cardId);
              if (!sCard || !dCard) return;
              const sVal = sCard.querySelector('.static-top')?.textContent ?? '0';
              dCard.querySelectorAll('.static-top, .static-bottom, .flap-top, .flap-bottom').forEach(node => {
                if (node.textContent !== sVal) node.textContent = sVal;
              });
            });
          }, 500);

          showToast((i18n[state.lang] || i18n.pt).pipActivated);
          return;
        } catch (e) {
          console.warn('PiP fallback:', e);
        }
      }
      // Fallback para pop-up
      const popup = window.open(window.location.href, 'FlipClockPiP', 'width=520,height=300,menubar=no,toolbar=no');
      if (!popup) {
        showToast((i18n[state.lang] || i18n.pt).pipPopupBlocked);
      }
    }
    btnPiP.addEventListener('click', togglePiP);

    // =========================================================
    // WIDGET DE CLIMA EM TEMPO REAL (OPEN-METEO)
    // =========================================================
    async function fetchWeather() {
      const weatherBadge = document.getElementById('weatherBadge');
      if (!state.showWeather) {
        weatherBadge.classList.remove('visible');
        return;
      }
      weatherBadge.classList.add('visible');

      // Tenta geolocalização ou fallback para São Paulo
      let lat = -23.55, lon = -46.63, cityName = 'São Paulo';

      if ('geolocation' in navigator) {
        try {
          const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 4000 }));
          lat = pos.coords.latitude;
          lon = pos.coords.longitude;
          cityName = (i18n[state.lang] || i18n.pt).weatherLocal;
        } catch (e) {}
      }

      let weatherTimer = null;
      const weatherController = typeof AbortController === 'function' ? new AbortController() : null;
      try {
        if (weatherController) {
          weatherTimer = setTimeout(() => weatherController.abort(), 8000);
        }
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`,
          weatherController ? { signal: weatherController.signal } : undefined
        );
        const data = await res.json();
        const cw = data.current_weather;
        const temp = Math.round(cw.temperature);
        const code = cw.weathercode;

        let icon = '☀️';
        if (code >= 1 && code <= 3) icon = '⛅';
        else if (code >= 45 && code <= 48) icon = '🌫️';
        else if (code >= 51 && code <= 67) icon = '🌧️';
        else if (code >= 71 && code <= 77) icon = '❄️';
        else if (code >= 95) icon = '⛈️';

        document.getElementById('weatherIcon').textContent = icon;
        document.getElementById('weatherText').textContent = `${temp}°C • ${cityName}`;
      } catch (err) {
        document.getElementById('weatherText').textContent = (i18n[state.lang] || i18n.pt).weatherUnavailable;
      } finally {
        if (weatherTimer) clearTimeout(weatherTimer);
      }
    }

    document.getElementById('weatherBadge').addEventListener('click', fetchWeather);

    // =========================================================
    // FOCO DO DIA (MOMENTUM STYLE)
    // =========================================================
    const dailyFocusWrap = document.getElementById('dailyFocusWrap');
    const focusInput = document.getElementById('focusInput');
    const focusCheck = document.getElementById('focusCheck');

    const savedFocus = safeReadJson('flip_daily_focus', null);
    if (savedFocus) {
      focusInput.value = savedFocus.text;
      focusCheck.checked = savedFocus.done;
      focusInput.classList.toggle('completed', savedFocus.done);
    }

    function applyFocusVisibility() {
      dailyFocusWrap.classList.toggle('visible', state.showFocus);
    }
    applyFocusVisibility();

    focusInput.addEventListener('change', () => {
      const val = focusInput.value.trim();
      localStorage.setItem('flip_daily_focus', JSON.stringify({ text: val, done: focusCheck.checked }));
    });

    focusCheck.addEventListener('change', () => {
      focusInput.classList.toggle('completed', focusCheck.checked);
      localStorage.setItem('flip_daily_focus', JSON.stringify({ text: focusInput.value, done: focusCheck.checked }));
    });

    // =========================================================
    // PROTEÇÃO ANTI-BURN-IN (PIXEL SHIFTING PARA TELAS OLED)
    // =========================================================
    let burnInInterval = null;
    function initBurnInProtection() {
      if (burnInInterval) clearInterval(burnInInterval);
      if (!state.burnInProtection) {
        document.getElementById('clockContainer').style.transform = 'none';
        return;
      }

      burnInInterval = setInterval(() => {
        // Desloca sutilmente -2px a +2px de forma imperceptível
        const dx = (Math.random() * 4 - 2).toFixed(1);
        const dy = (Math.random() * 4 - 2).toFixed(1);
        document.getElementById('clockContainer').style.transform = `translate(${dx}px, ${dy}px)`;
      }, 8 * 60 * 1000); // a cada 8 minutos
    }
    initBurnInProtection();

    // =========================================================
    // WAKE LOCK (3 MODOS: DESLIGADO | NATIVO | VÍDEO EM LOOP)
    // =========================================================
    let wakeLockInstance = null;
    let wakeLockReleaseHandler = null;
    let wakeVideoBlobUrl = null;
    let wakeVideoStream = null;
    let wakeVideoRecorder = null;
    let wakeVideoDrawTimer = null;
    let wakeVideoGenId = 0;
    let isPageUnloading = false;
    let wakeLockRuntimeStatus = initialWakeMode === 'off' ? 'off' : 'pending'; // 'off' | 'active-native' | 'active-video' | 'pending' | 'unavailable'

    const btnHeaderWakeLock = document.getElementById('btnHeaderWakeLock');
    const wakePopover = document.getElementById('wakePopover');
    const wakeLiveStatusBadge = document.getElementById('wakeLiveStatusBadge');
    const wakeKeepAliveVideo = document.getElementById('wakeKeepAliveVideo');
    const btnWakeModeOff = document.getElementById('btnWakeModeOff');
    const btnWakeModeNative = document.getElementById('btnWakeModeNative');
    const btnWakeModeVideo = document.getElementById('btnWakeModeVideo');
    const wakeOptOff = document.getElementById('wakeOptOff');
    const wakeOptNative = document.getElementById('wakeOptNative');
    const wakeOptVideo = document.getElementById('wakeOptVideo');

    function syncPopoverOpenClass() {
      const anyOpen = Boolean(
        soundPopover?.classList.contains('open') ||
        eyePopover?.classList.contains('open') ||
        wakePopover?.classList.contains('open') ||
        document.getElementById('scenesPopover')?.classList.contains('open')
      );
      document.body.classList.toggle('popover-open', anyOpen);
    }

    function positionWakePopover() {
      if (!wakePopover || !btnHeaderWakeLock) return;
      const rect = btnHeaderWakeLock.getBoundingClientRect();
      const desiredRight = Math.max(12, Math.round(window.innerWidth - rect.right - 8));
      const maxRight = Math.max(12, window.innerWidth - Math.min(292, window.innerWidth - 24) - 12);
      wakePopover.style.right = `${Math.min(desiredRight, maxRight)}px`;
    }

    function closeWakePopover(returnFocus = false) {
      if (!wakePopover) return;
      wakePopover.classList.remove('open');
      if (btnHeaderWakeLock) btnHeaderWakeLock.setAttribute('aria-expanded', 'false');
      syncPopoverOpenClass();
      if (returnFocus && btnHeaderWakeLock) btnHeaderWakeLock.focus();
    }

    function updateWakeLockUI(mode, runtimeStatus) {
      const effectiveMode = ['off', 'native', 'video'].includes(mode) ? mode : 'off';
      if (runtimeStatus) {
        wakeLockRuntimeStatus = runtimeStatus;
      } else if (effectiveMode === 'off') {
        wakeLockRuntimeStatus = 'off';
      }

      const t = i18n[state.lang] || i18n.pt;
      const isActiveNative = wakeLockRuntimeStatus === 'active-native';
      const isActiveVideo = wakeLockRuntimeStatus === 'active-video';
      const isWarn = effectiveMode !== 'off' && (wakeLockRuntimeStatus === 'pending' || wakeLockRuntimeStatus === 'unavailable');

      if (btnHeaderWakeLock) {
        btnHeaderWakeLock.classList.toggle('active', isActiveNative || isActiveVideo);
        btnHeaderWakeLock.classList.toggle('mode-video', isActiveVideo);
        btnHeaderWakeLock.classList.toggle('mode-warn', isWarn);

        let tooltipKey = 'tooltipWakeOff';
        if (wakeLockRuntimeStatus === 'unavailable') tooltipKey = 'tooltipWakeUnavailable';
        else if (wakeLockRuntimeStatus === 'pending' && effectiveMode !== 'off') tooltipKey = 'tooltipWakePending';
        else if (isActiveVideo) tooltipKey = 'tooltipWakeVideo';
        else if (isActiveNative) tooltipKey = 'tooltipWakeNative';
        btnHeaderWakeLock.setAttribute('data-tooltip-key', tooltipKey);
      }

      if (wakeLiveStatusBadge) {
        wakeLiveStatusBadge.classList.remove('status-off', 'status-native', 'status-video', 'status-warn');
        if (wakeLockRuntimeStatus === 'active-native') {
          wakeLiveStatusBadge.classList.add('status-native');
          wakeLiveStatusBadge.textContent = t.wakeBadgeNativeActive;
        } else if (wakeLockRuntimeStatus === 'active-video') {
          wakeLiveStatusBadge.classList.add('status-video');
          wakeLiveStatusBadge.textContent = t.wakeBadgeVideoActive;
        } else if (wakeLockRuntimeStatus === 'unavailable') {
          wakeLiveStatusBadge.classList.add('status-warn');
          wakeLiveStatusBadge.textContent = t.wakeBadgeUnavailable;
        } else if (wakeLockRuntimeStatus === 'pending' && effectiveMode !== 'off') {
          wakeLiveStatusBadge.classList.add('status-warn');
          wakeLiveStatusBadge.textContent = t.wakeBadgePending;
        } else {
          wakeLiveStatusBadge.classList.add('status-off');
          wakeLiveStatusBadge.textContent = t.wakeBadgeOff;
        }
      }

      if (btnWakeModeOff) btnWakeModeOff.classList.toggle('active', effectiveMode === 'off');
      if (btnWakeModeNative) btnWakeModeNative.classList.toggle('active', effectiveMode === 'native');
      if (btnWakeModeVideo) btnWakeModeVideo.classList.toggle('active', effectiveMode === 'video');

      [
        [wakeOptOff, 'off'],
        [wakeOptNative, 'native'],
        [wakeOptVideo, 'video']
      ].forEach(([el, val]) => {
        if (!el) return;
        const selected = effectiveMode === val;
        el.classList.toggle('selected', selected);
        el.setAttribute('aria-checked', String(selected));
      });
    }

    async function releaseNativeWakeLock() {
      const lock = wakeLockInstance;
      const handler = wakeLockReleaseHandler;
      wakeLockInstance = null;
      wakeLockReleaseHandler = null;
      if (lock) {
        if (handler) {
          try { lock.removeEventListener('release', handler); } catch (e) {}
        }
        try { await lock.release(); } catch (e) {}
      }
    }

    async function requestNativeWakeLock(silent = false) {
      const t = i18n[state.lang] || i18n.pt;
      if (isPageUnloading || state.wakeLockMode !== 'native') return false;
      if (!('wakeLock' in navigator)) {
        updateWakeLockUI('native', 'unavailable');
        if (!silent) showToast(t.wakeToastNativeUnavailable);
        return false;
      }
      if (wakeLockInstance) {
        updateWakeLockUI('native', 'active-native');
        return true;
      }
      try {
        const lock = await navigator.wakeLock.request('screen');
        // Se mudou de modo ou fechou a janela enquanto aguardava a promise, libera imediatamente
        if (isPageUnloading || state.wakeLockMode !== 'native') {
          try { await lock.release(); } catch (e) {}
          return false;
        }
        wakeLockInstance = lock;
        wakeLockReleaseHandler = () => {
          wakeLockInstance = null;
          wakeLockReleaseHandler = null;
          if (!isPageUnloading && document.visibilityState === 'visible' && state.wakeLockMode === 'native') {
            requestNativeWakeLock(true);
          } else if (state.wakeLockMode === 'native') {
            updateWakeLockUI('native', 'pending');
          } else if (state.wakeLockMode !== 'video') {
            updateWakeLockUI('off', 'off');
          }
        };
        lock.addEventListener('release', wakeLockReleaseHandler);
        updateWakeLockUI('native', 'active-native');
        if (!silent) showToast(t.wakeToastNative);
        return true;
      } catch (err) {
        if (state.wakeLockMode === 'native') {
          updateWakeLockUI('native', document.visibilityState === 'visible' ? 'unavailable' : 'pending');
        }
        if (!silent) showToast(t.wakeToastNativeUnavailable);
        return false;
      }
    }

    function stopWakeVideoHelpers() {
      if (wakeVideoDrawTimer) {
        clearInterval(wakeVideoDrawTimer);
        wakeVideoDrawTimer = null;
      }
      if (wakeVideoRecorder) {
        try {
          if (wakeVideoRecorder.state !== 'inactive') wakeVideoRecorder.stop();
        } catch (e) {}
        wakeVideoRecorder = null;
      }
      if (wakeVideoStream) {
        try {
          wakeVideoStream.getTracks().forEach(track => track.stop());
        } catch (e) {}
        wakeVideoStream = null;
      }
    }

    function stopVideoWakeLock(revokeBlob = false) {
      wakeVideoGenId++;
      stopWakeVideoHelpers();
      if (wakeKeepAliveVideo) {
        try { wakeKeepAliveVideo.pause(); } catch (e) {}
        wakeKeepAliveVideo.classList.remove('active');
        try { wakeKeepAliveVideo.srcObject = null; } catch (e) {}
        if (revokeBlob && wakeKeepAliveVideo.getAttribute('src')) {
          wakeKeepAliveVideo.removeAttribute('src');
          try { wakeKeepAliveVideo.load(); } catch (e) {}
        }
      }
      if (revokeBlob && wakeVideoBlobUrl) {
        try { URL.revokeObjectURL(wakeVideoBlobUrl); } catch (e) {}
        wakeVideoBlobUrl = null;
      }
    }

    function buildKeepAliveVideoCanvas() {
      // 320x240 supera o limiar heurístico (240x140) do Chromium para Video Wake Lock
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      let tick = 0;
      const drawFrame = () => {
        if (!ctx) return;
        ctx.fillStyle = '#010101';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Alterna um único pixel para garantir frames novos decodificáveis
        ctx.fillStyle = (tick % 2 === 0) ? '#020202' : '#030303';
        ctx.fillRect(0, 0, 2, 2);
        tick++;
      };
      drawFrame();
      return { canvas, drawFrame };
    }

    function pickSupportedWebmMime() {
      if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
      const candidates = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      return candidates.find(m => MediaRecorder.isTypeSupported(m)) || '';
    }

    function prepareWakeVideoSource(genId) {
      if (wakeVideoBlobUrl) {
        return Promise.resolve({ type: 'blob', url: wakeVideoBlobUrl });
      }
      return new Promise((resolve) => {
        const { canvas, drawFrame } = buildKeepAliveVideoCanvas();
        if (typeof canvas.captureStream !== 'function') {
          resolve(null);
          return;
        }
        let stream;
        try {
          stream = canvas.captureStream(2);
        } catch (e) {
          resolve(null);
          return;
        }
        wakeVideoStream = stream;
        wakeVideoDrawTimer = setInterval(drawFrame, 500);

        const mimeType = pickSupportedWebmMime();
        if (!mimeType) {
          // Fallback direto via srcObject caso MediaRecorder não suporte WebM
          resolve({ type: 'stream', stream });
          return;
        }

        try {
          const chunks = [];
          const recorder = new MediaRecorder(stream, { mimeType });
          wakeVideoRecorder = recorder;

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunks.push(ev.data);
          };

          recorder.onstop = () => {
            if (genId !== wakeVideoGenId || isPageUnloading) {
              stopWakeVideoHelpers();
              resolve(null);
              return;
            }
            if (chunks.length === 0) {
              // Se não gerou chunks, mantém stream ativo como fallback
              wakeVideoRecorder = null;
              resolve({ type: 'stream', stream });
              return;
            }
            const blob = new Blob(chunks, { type: 'video/webm' });
            stopWakeVideoHelpers();
            if (wakeVideoBlobUrl) {
              try { URL.revokeObjectURL(wakeVideoBlobUrl); } catch (e) {}
            }
            wakeVideoBlobUrl = URL.createObjectURL(blob);
            resolve({ type: 'blob', url: wakeVideoBlobUrl });
          };

          recorder.onerror = () => {
            if (genId !== wakeVideoGenId || isPageUnloading) {
              stopWakeVideoHelpers();
              resolve(null);
              return;
            }
            wakeVideoRecorder = null;
            resolve({ type: 'stream', stream });
          };

          recorder.start();
          setTimeout(() => {
            if (recorder.state === 'recording') {
              try { recorder.stop(); } catch (e) {}
            }
          }, 1200);
        } catch (e) {
          wakeVideoRecorder = null;
          resolve({ type: 'stream', stream });
        }
      });
    }

    async function startVideoWakeLock(silent = false) {
      const t = i18n[state.lang] || i18n.pt;
      if (isPageUnloading || state.wakeLockMode !== 'video') return false;
      if (!wakeKeepAliveVideo) {
        updateWakeLockUI('video', 'unavailable');
        if (!silent) showToast(t.wakeToastVideoUnavailable);
        return false;
      }

      stopVideoWakeLock(false);
      const genId = wakeVideoGenId;
      wakeKeepAliveVideo.muted = true;
      wakeKeepAliveVideo.loop = true;
      wakeKeepAliveVideo.playsInline = true;
      wakeKeepAliveVideo.classList.add('active');

      const source = await prepareWakeVideoSource(genId);
      if (genId !== wakeVideoGenId || isPageUnloading || state.wakeLockMode !== 'video') {
        return false;
      }
      if (!source) {
        wakeKeepAliveVideo.classList.remove('active');
        updateWakeLockUI('video', 'unavailable');
        if (!silent) showToast(t.wakeToastVideoUnavailable);
        return false;
      }

      if (source.type === 'blob') {
        try { wakeKeepAliveVideo.srcObject = null; } catch (e) {}
        if (wakeKeepAliveVideo.getAttribute('src') !== source.url) {
          wakeKeepAliveVideo.src = source.url;
        }
      } else {
        wakeKeepAliveVideo.removeAttribute('src');
        wakeKeepAliveVideo.srcObject = source.stream;
      }

      try {
        await wakeKeepAliveVideo.play();
        updateWakeLockUI('video', 'active-video');
        if (!silent) showToast(t.wakeToastVideo);
        return true;
      } catch (err) {
        updateWakeLockUI('video', 'pending');
        if (!silent) showToast(t.wakeToastVideoClick);
        return false;
      }
    }

    async function releaseAllWakeLocks(revokeVideoBlob = false) {
      await releaseNativeWakeLock();
      stopVideoWakeLock(revokeVideoBlob);
    }

    async function setWakeLockMode(mode, showFeedback = true) {
      const t = i18n[state.lang] || i18n.pt;
      const nextMode = ['off', 'native', 'video'].includes(mode) ? mode : 'off';
      state.wakeLockMode = nextMode;
      localStorage.setItem('flip_wake_lock_mode', nextMode);
      localStorage.setItem('flip_wake_lock', String(nextMode !== 'off'));

      if (nextMode === 'native' || nextMode === 'video') {
        state.wakeLockLastMode = nextMode;
        localStorage.setItem('flip_wake_lock_last_mode', nextMode);
      }

      updateWakeLockUI(nextMode, nextMode === 'off' ? 'off' : 'pending');

      if (nextMode === 'native') {
        stopVideoWakeLock(false);
        await requestNativeWakeLock(!showFeedback);
      } else if (nextMode === 'video') {
        await releaseNativeWakeLock();
        await startVideoWakeLock(!showFeedback);
      } else {
        await releaseAllWakeLocks(false);
        updateWakeLockUI('off', 'off');
        if (showFeedback) showToast(t.wakeToastOff);
      }
    }

    if (btnHeaderWakeLock && wakePopover) {
      btnHeaderWakeLock.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !wakePopover.classList.contains('open');
        if (willOpen) {
          soundPopover?.classList.remove('open');
          eyePopover?.classList.remove('open');
          if (typeof closeScenesPopover === 'function') closeScenesPopover(false);
          positionWakePopover();
        }
        wakePopover.classList.toggle('open', willOpen);
        btnHeaderWakeLock.setAttribute('aria-expanded', String(willOpen));
        syncPopoverOpenClass();
      });

      document.addEventListener('click', (e) => {
        if (wakePopover.classList.contains('open') && !wakePopover.contains(e.target) && !btnHeaderWakeLock.contains(e.target)) {
          closeWakePopover(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && wakePopover.classList.contains('open')) {
          closeWakePopover(true);
        }
      });

      window.addEventListener('resize', () => {
        if (wakePopover.classList.contains('open')) positionWakePopover();
      });
    }

    [wakeOptOff, wakeOptNative, wakeOptVideo].forEach(opt => {
      if (!opt) return;
      opt.addEventListener('click', () => {
        const chosen = opt.getAttribute('data-wake-mode');
        setWakeLockMode(chosen, true);
        closeWakePopover(true);
      });
    });
    if (btnWakeModeOff) btnWakeModeOff.addEventListener('click', () => setWakeLockMode('off', true));
    if (btnWakeModeNative) btnWakeModeNative.addEventListener('click', () => setWakeLockMode('native', true));
    if (btnWakeModeVideo) btnWakeModeVideo.addEventListener('click', () => setWakeLockMode('video', true));

    // Reativa o modo configurado ao voltar a janela para visível
    document.addEventListener('visibilitychange', () => {
      if (isPageUnloading || document.visibilityState !== 'visible') return;
      if (state.wakeLockMode === 'native' && !wakeLockInstance) {
        requestNativeWakeLock(true);
      } else if (state.wakeLockMode === 'video' && wakeKeepAliveVideo && wakeKeepAliveVideo.paused) {
        startVideoWakeLock(true);
      }
    });

    // Liberação limpa de locks e mídia no fechamento (evita teardown abrupto no WebView2)
    function handlePageUnload() {
      if (isPageUnloading) return;
      isPageUnloading = true;
      releaseAllWakeLocks(true);
    }
    window.addEventListener('pagehide', handlePageUnload);
    window.addEventListener('beforeunload', handlePageUnload);

    // =========================================================
    // IDIOMA & TOOLTIPS
    // =========================================================
    function applyLanguage(lang) {
      state.lang = lang;
      localStorage.setItem('flip_lang', lang);
      const t = i18n[lang] || i18n.pt;

      document.getElementById('btnLangPT').classList.toggle('active', lang === 'pt');
      document.getElementById('btnLangEN').classList.toggle('active', lang === 'en');

      document.getElementById('brandLogoText').textContent = t.brand;
      document.getElementById('settingsTitle').textContent = t.settingsTitle;
      document.getElementById('languageLabel').textContent = t.languageLabel;
      document.getElementById('formatLabel').textContent = t.formatLabel;
      document.getElementById('secondLabel').textContent = t.secondLabel;
      document.getElementById('dateLabel').textContent = t.dateLabel;
      document.getElementById('weatherLabel').textContent = t.weatherLabel;
      document.getElementById('focusLabel').textContent = t.focusLabel;
      document.getElementById('wakeLockLabel').textContent = t.wakeLockLabel;
      if (document.getElementById('wakePopoverTitle')) document.getElementById('wakePopoverTitle').textContent = t.wakeLockLabel;
      if (document.getElementById('wakeOptOffTitle')) document.getElementById('wakeOptOffTitle').textContent = t.wakePopOffTitle;
      if (document.getElementById('wakeOptOffDesc')) document.getElementById('wakeOptOffDesc').textContent = t.wakePopOffDesc;
      if (document.getElementById('wakeOptNativeTitle')) document.getElementById('wakeOptNativeTitle').textContent = t.wakePopNativeTitle;
      if (document.getElementById('wakeOptNativeDesc')) document.getElementById('wakeOptNativeDesc').textContent = t.wakePopNativeDesc;
      if (document.getElementById('wakeOptVideoTitle')) document.getElementById('wakeOptVideoTitle').textContent = t.wakePopVideoTitle;
      if (document.getElementById('wakeOptVideoDesc')) document.getElementById('wakeOptVideoDesc').textContent = t.wakePopVideoDesc;
      if (document.getElementById('wakePopoverSyncLabel')) document.getElementById('wakePopoverSyncLabel').textContent = t.wakePopSync;
      if (document.getElementById('wakePopoverEscLabel')) document.getElementById('wakePopoverEscLabel').textContent = t.wakePopEsc;
      if (btnWakeModeOff) btnWakeModeOff.textContent = t.wakeModeOff;
      if (btnWakeModeNative) btnWakeModeNative.textContent = t.wakeModeNative;
      if (btnWakeModeVideo) btnWakeModeVideo.textContent = t.wakeModeVideo;
      updateWakeLockUI(state.wakeLockMode);
      document.getElementById('burnInLabel').textContent = t.burnInLabel;
      document.getElementById('clockTemplateTitle').textContent = t.clockTemplateTitle;

      if (document.getElementById('worldClockLabel')) document.getElementById('worldClockLabel').textContent = t.worldClockLabel;
      if (document.getElementById('autoHideLabel')) document.getElementById('autoHideLabel').textContent = t.autoHideLabel;
      if (document.getElementById('lblZenBtnText')) document.getElementById('lblZenBtnText').textContent = state.isZenMode ? t.zenModeActive : t.zenModeBtn;

      // Labels dentro do Popover do Olho
      if (document.getElementById('eyeLblSeconds')) document.getElementById('eyeLblSeconds').textContent = t.secondLabel;
      if (document.getElementById('eyeLblWeather')) document.getElementById('eyeLblWeather').textContent = t.weatherLabel;
      if (document.getElementById('eyeLblWorldClock')) document.getElementById('eyeLblWorldClock').textContent = t.worldClockLabel;
      if (document.getElementById('eyeLblFocus')) document.getElementById('eyeLblFocus').textContent = t.focusLabel;
      if (document.getElementById('eyeLblDate')) document.getElementById('eyeLblDate').textContent = t.dateLabel;
      if (document.getElementById('eyeLblAutoHide')) document.getElementById('eyeLblAutoHide').textContent = t.autoHideLabel;

      document.getElementById('tmplNamePureDark').textContent = t.tmplPureDark;
      document.getElementById('tmplNameDark').textContent = t.tmplDark;
      document.getElementById('tmplNameLight').textContent = t.tmplLight;
      document.getElementById('tmplNameGreen').textContent = t.tmplGreen;
      document.getElementById('tmplNameBlue').textContent = t.tmplBlue;
      document.getElementById('tmplNameRed').textContent = t.tmplRed;
      document.getElementById('tmplNameOrange').textContent = t.tmplOrange;

      document.getElementById('remindersModalTitle').textContent = t.remindersModalTitle;
      document.getElementById('mapModalTitle').textContent = t.mapModalTitle;
      document.getElementById('soundMixerTitle').textContent = t.soundMixerTitle;
      document.getElementById('deadlineUrgentText').textContent = t.deadlineUrgentText;
      document.getElementById('btnActivateDeadlineText').textContent = t.btnActivateDeadlineText;

      if (document.getElementById('tabDeadline')) document.getElementById('tabDeadline').textContent = `⏳ ${t.tabDeadline}`;
      if (document.getElementById('tabTimer')) document.getElementById('tabTimer').textContent = `⏱️ ${t.tabTimer}`;
      if (document.getElementById('tabDateTime')) document.getElementById('tabDateTime').textContent = `🔔 ${t.tabDateTime}`;
      if (document.getElementById('btnCancelDeadlineText')) document.getElementById('btnCancelDeadlineText').textContent = t.btnCancelDeadlineText;
      if (document.getElementById('btnScheduleAlarmText')) document.getElementById('btnScheduleAlarmText').textContent = t.btnScheduleAlarm;
      if (document.getElementById('scheduledAlarmsTitle')) document.getElementById('scheduledAlarmsTitle').textContent = t.alarmScheduledTitle;
      if (document.getElementById('btnSnooze')) document.getElementById('btnSnooze').textContent = t.btnSnooze;
      if (document.getElementById('btnDismiss')) document.getElementById('btnDismiss').textContent = t.btnDismiss;
      if (document.getElementById('dockLblScenes')) document.getElementById('dockLblScenes').textContent = t.dockLblScenes;
      if (document.getElementById('scenesPopoverTitle')) document.getElementById('scenesPopoverTitle').textContent = t.scenesTitle;
      if (document.getElementById('scenesPopoverEscLabel')) document.getElementById('scenesPopoverEscLabel').textContent = t.scenesEscLabel;
      if (document.getElementById('btnPomodoroStatsText')) document.getElementById('btnPomodoroStatsText').textContent = t.btnPomodoroStats;
      if (document.getElementById('btnScenesOpenStatsText')) document.getElementById('btnScenesOpenStatsText').textContent = t.btnScenesOpenStats;
      if (document.getElementById('statsModalTitle')) document.getElementById('statsModalTitle').textContent = t.statsModalTitle;
      if (document.getElementById('statsModalPrivacy')) document.getElementById('statsModalPrivacy').textContent = t.statsModalPrivacy;
      if (document.getElementById('btnCloseStatsModal')) document.getElementById('btnCloseStatsModal').setAttribute('aria-label', t.statsCloseLabel);
      if (document.getElementById('statsWeekTitle')) document.getElementById('statsWeekTitle').textContent = t.statsWeekTitle;
      if (document.getElementById('statsWeekBars')) document.getElementById('statsWeekBars').setAttribute('aria-label', t.statsWeekAria);
      if (document.getElementById('statsTimelineTitle')) document.getElementById('statsTimelineTitle').textContent = t.statsTimelineTitle;
      if (document.getElementById('btnExportStatsJson')) document.getElementById('btnExportStatsJson').textContent = t.statsExportJson;
      if (document.getElementById('btnExportStatsCsv')) document.getElementById('btnExportStatsCsv').textContent = t.statsExportCsv;
      if (document.getElementById('btnClearStats') && !(typeof clearStatsArmed !== 'undefined' && clearStatsArmed)) {
        document.getElementById('btnClearStats').textContent = t.statsClearAll;
      }
      if (typeof renderScenesPopover === 'function') renderScenesPopover();
      if (typeof renderStatsModal === 'function' && document.getElementById('statsModalOverlay')?.classList.contains('active')) {
        renderStatsModal();
      }
      renderAlarmsList();

      updateDateDisplay(new Date());
      updateDeadlineBadge(new Date());
    }

    document.getElementById('btnLangPT').addEventListener('click', () => {
      applyLanguage('pt');
      state.is24Hour = true;
      localStorage.setItem('flip_format_24', 'true');
      updateFormatButtons();
      updateClock();
      showToast('Idioma: Português (Brasil) — 24H');
    });

    document.getElementById('btnLangEN').addEventListener('click', () => {
      applyLanguage('en');
      state.is24Hour = false;
      localStorage.setItem('flip_format_24', 'false');
      updateFormatButtons();
      updateClock();
      showToast('Language: English — 12H (AM/PM)');
    });

    function updateFormatButtons() {
      document.getElementById('btnFmt24').classList.toggle('active', state.is24Hour);
      document.getElementById('btnFmt12').classList.toggle('active', !state.is24Hour);
    }

    document.getElementById('btnFmt24').addEventListener('click', () => {
      state.is24Hour = true;
      localStorage.setItem('flip_format_24', 'true');
      updateFormatButtons();
      state.lastDigits.c1 = '';
      updateClock();
    });

    document.getElementById('btnFmt12').addEventListener('click', () => {
      state.is24Hour = false;
      localStorage.setItem('flip_format_24', 'false');
      updateFormatButtons();
      state.lastDigits.c1 = '';
      updateClock();
    });

    // Tooltips
    const appTooltip = document.getElementById('appTooltip');
    document.querySelectorAll('[data-tooltip-key]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (el.getAttribute('aria-expanded') === 'true') return;
        const key = el.getAttribute('data-tooltip-key');
        const t = i18n[state.lang] || i18n.pt;
        if (!t[key]) return;
        appTooltip.textContent = t[key];
        const rect = el.getBoundingClientRect();
        const tipRect = appTooltip.getBoundingClientRect();
        const margin = 12;
        let left = rect.left + (rect.width / 2) - (tipRect.width / 2);
        left = Math.max(margin, Math.min(left, window.innerWidth - tipRect.width - margin));
        let top = rect.bottom + 10;
        if (top + tipRect.height + margin > window.innerHeight) {
          top = Math.max(margin, rect.top - tipRect.height - 10);
        }
        appTooltip.style.left = `${Math.round(left)}px`;
        appTooltip.style.top = `${Math.round(top)}px`;
        appTooltip.classList.add('show');
      });
      el.addEventListener('mouseleave', () => appTooltip.classList.remove('show'));
    });

    // Settings drawer
    const btnSettings = document.getElementById('btnSettings');
    const settingsDrawer = document.getElementById('settingsDrawer');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const btnCloseDrawer = document.getElementById('btnCloseDrawer');

    function openSettings() {
      settingsDrawer.classList.add('open');
      drawerBackdrop.classList.add('active');
    }
    function closeSettings() {
      settingsDrawer.classList.remove('open');
      drawerBackdrop.classList.remove('active');
    }
    btnSettings.addEventListener('click', openSettings);
    btnCloseDrawer.addEventListener('click', closeSettings);
    drawerBackdrop.addEventListener('click', closeSettings);

    // =========================================================
    // VISIBILIDADE, MODO ZEN & ÍCONE DE OLHO
    // =========================================================
    function updateSecondsVisibility() {
      const groupSeconds = document.getElementById('groupSeconds');
      const colon2 = document.getElementById('colon2');
      if (state.mode === 'clock') {
        if (groupSeconds) groupSeconds.style.display = state.showSeconds ? 'flex' : 'none';
        if (colon2) colon2.style.display = state.showSeconds ? 'flex' : 'none';
      }
    }

    function syncVisibilityUI() {
      // Switches da Gaveta Lateral
      const swSec = document.getElementById('switchSecond');
      const swWea = document.getElementById('switchWeather');
      const swWorld = document.getElementById('switchWorldClock');
      const swFoc = document.getElementById('switchFocus');
      const swDat = document.getElementById('switchDate');
      const swHide = document.getElementById('switchAutoHideIdle');

      // Switches do Popover do Olho
      const eyeSec = document.getElementById('eyeSwitchSeconds');
      const eyeWea = document.getElementById('eyeSwitchWeather');
      const eyeWorld = document.getElementById('eyeSwitchWorldClock');
      const eyeFoc = document.getElementById('eyeSwitchFocus');
      const eyeDat = document.getElementById('eyeSwitchDate');
      const eyeHide = document.getElementById('eyeSwitchAutoHide');

      if (swSec) swSec.checked = state.showSeconds;
      if (eyeSec) eyeSec.checked = state.showSeconds;

      if (swWea) swWea.checked = state.showWeather;
      if (eyeWea) eyeWea.checked = state.showWeather;

      if (swWorld) swWorld.checked = state.showWorldClock;
      if (eyeWorld) eyeWorld.checked = state.showWorldClock;

      if (swFoc) swFoc.checked = state.showFocus;
      if (eyeFoc) eyeFoc.checked = state.showFocus;

      if (swDat) swDat.checked = state.showDate;
      if (eyeDat) eyeDat.checked = state.showDate;

      if (swHide) swHide.checked = state.autoHideOnIdle;
      if (eyeHide) eyeHide.checked = state.autoHideOnIdle;

      // Elementos do DOM
      updateSecondsVisibility();
      document.getElementById('weatherBadge')?.classList.toggle('visible', state.showWeather);
      document.getElementById('dateDisplay')?.classList.toggle('visible', state.showDate);
      document.getElementById('dailyFocusWrap')?.classList.toggle('visible', state.showFocus);

      const worldRow = document.getElementById('worldClockRow');
      if (worldRow) {
        if (state.showWorldClock && state.worldCities.length > 0) {
          worldRow.classList.add('visible');
        } else {
          worldRow.classList.remove('visible');
        }
      }

      // O Dock é permanente e seu aparecimento/desaparecimento é gerido unicamente pelo idle do mouse
      const bDock = document.getElementById('bottomDock');
      if (bDock && bDock.style.display) bDock.style.display = '';

      document.body.classList.toggle('auto-hide-widgets', state.autoHideOnIdle);
      document.body.classList.toggle('zen-mode', state.isZenMode);

      // Botão de Modo Zen no popover
      const btnZen = document.getElementById('btnToggleZenMode');
      if (btnZen) {
        btnZen.classList.toggle('active', state.isZenMode);
        const zenText = document.getElementById('lblZenBtnText');
        if (zenText) {
          const t = i18n[state.lang] || i18n.pt;
          zenText.textContent = state.isZenMode ? t.zenModeActive : t.zenModeBtn;
        }
      }

      updateEyeIconState();
    }

    function updateEyeIconState() {
      const eyeNormal = document.getElementById('eyeIconNormal');
      const eyeOff = document.getElementById('eyeIconOff');
      const btnEye = document.getElementById('btnEyeVisibility');

      const allSecondaryHidden = !state.showWeather && !state.showWorldClock && !state.showFocus && !state.showDate;
      const isOff = state.isZenMode || allSecondaryHidden;

      if (eyeNormal && eyeOff) {
        eyeNormal.style.display = isOff ? 'none' : 'block';
        eyeOff.style.display = isOff ? 'block' : 'none';
      }
      if (btnEye) {
        btnEye.classList.toggle('active', isOff);
      }
    }

    function toggleZenMode() {
      const t = i18n[state.lang] || i18n.pt;
      state.isZenMode = !state.isZenMode;
      localStorage.setItem('flip_zen_mode', String(state.isZenMode));

      if (state.isZenMode) {
        state._zenBackup = {
          weather: state.showWeather,
          world: state.showWorldClock,
          focus: state.showFocus,
          date: state.showDate
        };
        state.showWeather = false;
        state.showWorldClock = false;
        state.showFocus = false;
        state.showDate = false;

        showToast(t.zenToastOn || '✨ Modo Zen ativado');
      } else {
        if (state._zenBackup) {
          state.showWeather = state._zenBackup.weather;
          state.showWorldClock = state._zenBackup.world;
          state.showFocus = state._zenBackup.focus;
          state.showDate = state._zenBackup.date;
        } else {
          state.showWeather = true;
          state.showWorldClock = true;
          state.showFocus = true;
          state.showDate = false;
        }
        showToast(t.zenToastOff || 'Elementos restaurados');
      }

      localStorage.setItem('flip_show_weather', state.showWeather);
      localStorage.setItem('flip_show_world_clock', state.showWorldClock);
      localStorage.setItem('flip_show_focus', state.showFocus);
      localStorage.setItem('flip_show_date', state.showDate);

      syncVisibilityUI();
    }

    // Handlers para os switches de Visibilidade (sincronizados)
    function bindVisibilitySwitch(swId, eyeId, stateProp, storageKey, onToggle) {
      const swEl = document.getElementById(swId);
      const eyeEl = document.getElementById(eyeId);

      const handler = (e) => {
        state[stateProp] = e.target.checked;
        if (state.isZenMode && stateProp !== 'showSeconds' && state[stateProp]) {
          state.isZenMode = false;
          localStorage.setItem('flip_zen_mode', 'false');
        }
        localStorage.setItem(storageKey, state[stateProp]);
        if (onToggle) onToggle();
        syncVisibilityUI();
      };

      if (swEl) swEl.addEventListener('change', handler);
      if (eyeEl) eyeEl.addEventListener('change', handler);
    }

    bindVisibilitySwitch('switchSecond', 'eyeSwitchSeconds', 'showSeconds', 'flip_show_seconds', () => {
      updateClock();
    });

    bindVisibilitySwitch('switchWeather', 'eyeSwitchWeather', 'showWeather', 'flip_show_weather', () => {
      if (state.showWeather) fetchWeather();
    });

    bindVisibilitySwitch('switchWorldClock', 'eyeSwitchWorldClock', 'showWorldClock', 'flip_show_world_clock', () => {
      updateWorldClockDisplays();
    });

    bindVisibilitySwitch('switchFocus', 'eyeSwitchFocus', 'showFocus', 'flip_show_focus', () => {
      applyFocusVisibility();
    });

    bindVisibilitySwitch('switchDate', 'eyeSwitchDate', 'showDate', 'flip_show_date');
    bindVisibilitySwitch('switchAutoHideIdle', 'eyeSwitchAutoHide', 'autoHideOnIdle', 'flip_auto_hide_idle');

    // Popover do Olho
    const btnEyeVisibility = document.getElementById('btnEyeVisibility');
    const eyePopover = document.getElementById('eyePopover');
    const btnToggleZenMode = document.getElementById('btnToggleZenMode');

    if (btnEyeVisibility && eyePopover) {
      btnEyeVisibility.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !eyePopover.classList.contains('open');
        if (willOpen) {
          soundPopover?.classList.remove('open');
          closeWakePopover(false);
          if (typeof closeScenesPopover === 'function') closeScenesPopover(false);
        }
        eyePopover.classList.toggle('open', willOpen);
        syncPopoverOpenClass();
      });

      document.addEventListener('click', (e) => {
        if (!eyePopover.contains(e.target) && e.target !== btnEyeVisibility) {
          eyePopover.classList.remove('open');
          syncPopoverOpenClass();
        }
      });
    }

    if (btnToggleZenMode) {
      btnToggleZenMode.addEventListener('click', toggleZenMode);
    }

    // Switch adicional (Anti-Burn-in)
    document.getElementById('switchBurnIn').addEventListener('change', (e) => {
      state.burnInProtection = e.target.checked;
      localStorage.setItem('flip_burn_in', state.burnInProtection);
      initBurnInProtection();
      showToast(state.burnInProtection ? 'Proteção OLED ativada' : 'Proteção OLED desativada');
    });

    // =========================================================
    // CONTROLES DIRETOS DO POMODORO
    // =========================================================
    function playPomodoroEndChime() {
      initAudioContext();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      try {
        const now = audioCtx.currentTime;
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          const startTime = now + idx * 0.16;
          const stopTime = startTime + 0.65;

          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          // Ataque suave anti-click e decaimento exponencial
          gain.gain.setValueAtTime(0, startTime);
          gain.gain.linearRampToValueAtTime(0.2, startTime + 0.006);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.60);
          gain.gain.linearRampToValueAtTime(0, stopTime);

          osc.connect(gain);
          gain.connect(audioCtx.destination);

          // Desconexão pontual pós reprodução para prevenir acúmulo de nós
          osc.onended = () => {
            try {
              osc.disconnect();
              gain.disconnect();
            } catch(e) {}
          };

          osc.start(startTime);
          osc.stop(stopTime);
        });
      } catch(e) {}
    }

    // Notificações Nativas do Sistema Operacional (Desktop / Mobile)
    function triggerOsNotification(title, body, tag = 'flipclock-alert') {
      if (!('Notification' in window)) return;

      const showNotification = () => {
        try {
          new Notification(title, {
            body: body,
            tag: tag,
            renotify: true,
            requireInteraction: true
          });
        } catch(e) {}
      };

      if (Notification.permission === 'granted') {
        showNotification();
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            showNotification();
          }
        }).catch(() => {});
      }
    }

    function triggerPomodoroNotification() {
      const isPt = state.lang === 'pt';
      const title = isPt ? '🍅 Pomodoro Concluído!' : '🍅 Pomodoro Completed!';
      const body = isPt 
        ? 'Parabéns pelo foco! Hora de fazer uma pausa revigorante.' 
        : 'Great session! Time for a well-deserved break.';
      triggerOsNotification(title, body, 'pomodoro-finished');
    }

    function updatePomodoroUI() {
      const btnToggle = document.getElementById('btnPomodoroToggle');
      const icon = document.getElementById('pomoBtnIcon');
      const text = document.getElementById('pomoBtnText');

      if (!btnToggle || !icon || !text) return;

      const isRunning = state.pomodoro && state.pomodoro.isRunning;
      btnToggle.classList.toggle('running', isRunning);
      icon.textContent = isRunning ? '⏸' : '▶';

      if (isRunning) {
        text.textContent = state.lang === 'pt' ? 'Pausar' : 'Pause';
      } else {
        const isPaused = state.pomodoro && state.pomodoro.remaining > 0 && state.pomodoro.remaining !== state.pomodoro.duration;
        if (isPaused) {
          text.textContent = state.lang === 'pt' ? 'Retomar' : 'Resume';
        } else {
          text.textContent = state.lang === 'pt' ? 'Iniciar Pomodoro' : 'Start Pomodoro';
        }
      }

      const curMins = Math.round((state.pomodoro ? state.pomodoro.duration : 1500) / 60);
      document.querySelectorAll('#pomodoroControlsWrap .pomo-pill').forEach(pill => {
        pill.classList.toggle('active', parseInt(pill.dataset.mins, 10) === curMins);
      });
    }

    function togglePomodoroRun() {
      if (!state.pomodoro) {
        state.pomodoro = { duration: 25 * 60, remaining: 25 * 60, isRunning: false, endTime: null };
      }

      initAudioContext();
      const nowMs = Date.now();
      ensurePomodoroMeta(state.pomodoro);

      if (!state.pomodoro.isRunning) {
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
        if (state.pomodoro.remaining <= 0) {
          state.pomodoro.remaining = state.pomodoro.duration;
          state.pomodoro.sessionId = null;
          state.pomodoro.sessionStartedAt = null;
          state.pomodoro.accumulatedSec = 0;
          state.pomodoro.recorded = false;
        }
        const isFresh = !state.pomodoro.sessionId || state.pomodoro.recorded ||
          (state.pomodoro.remaining === state.pomodoro.duration && (state.pomodoro.accumulatedSec || 0) === 0);
        if (isFresh) {
          state.pomodoro.sessionId = `${nowMs}-${Math.random().toString(36).slice(2, 6)}`;
          state.pomodoro.sessionStartedAt = nowMs;
          state.pomodoro.accumulatedSec = 0;
          state.pomodoro.recorded = false;
        }
        state.pomodoro.runStartedAt = nowMs;
        state.pomodoro.endTime = nowMs + state.pomodoro.remaining * 1000;
        state.pomodoro.isRunning = true;
        showToast(state.lang === 'pt' ? '▶ Pomodoro Iniciado!' : '▶ Pomodoro Started!');
      } else {
        state.pomodoro.accumulatedSec = computeCurrentFocusedSec(state.pomodoro, nowMs);
        state.pomodoro.runStartedAt = null;
        state.pomodoro.remaining = Math.max(0, Math.ceil((state.pomodoro.endTime - nowMs) / 1000));
        state.pomodoro.isRunning = false;
        state.pomodoro.endTime = null;
        showToast(state.lang === 'pt' ? '⏸ Pomodoro Pausado' : '⏸ Pomodoro Paused');
      }

      localStorage.setItem('flip_pomodoro', JSON.stringify(state.pomodoro));
      updatePomodoroUI();
      updateClock();
    }

    function maybeRecordInterruptedPomodoro(pomo) {
      if (!pomo || pomo.recorded) return;
      const nowMs = Date.now();
      const focusedSec = computeCurrentFocusedSec(pomo, nowMs);
      if (focusedSec < STATS_MIN_INTERRUPTED_SEC) return;
      pomo.recorded = true;
      recordPomodoroSession('interrupted', focusedSec, {
        sessionId: pomo.sessionId || null,
        sessionStartedAt: pomo.sessionStartedAt || (nowMs - focusedSec * 1000),
        durationSec: pomo.duration || focusedSec
      }, nowMs);
    }

    function resetPomodoro() {
      if (!state.pomodoro) return;
      maybeRecordInterruptedPomodoro(state.pomodoro);
      state.pomodoro.isRunning = false;
      state.pomodoro.endTime = null;
      state.pomodoro.remaining = state.pomodoro.duration;
      state.pomodoro.sessionId = null;
      state.pomodoro.sessionStartedAt = null;
      state.pomodoro.runStartedAt = null;
      state.pomodoro.accumulatedSec = 0;
      state.pomodoro.recorded = false;
      localStorage.setItem('flip_pomodoro', JSON.stringify(state.pomodoro));
      updatePomodoroUI();
      updateClock();
      showToast(state.lang === 'pt' ? '🔄 Pomodoro reiniciado' : '🔄 Pomodoro reset');
    }

    function setPomodoroDuration(mins, opts = {}) {
      if (state.pomodoro) {
        maybeRecordInterruptedPomodoro(state.pomodoro);
      }
      state.pomodoro = {
        duration: mins * 60,
        remaining: mins * 60,
        isRunning: false,
        endTime: null,
        sessionId: null,
        sessionStartedAt: null,
        runStartedAt: null,
        accumulatedSec: 0,
        recorded: false
      };
      localStorage.setItem('flip_pomodoro', JSON.stringify(state.pomodoro));
      updatePomodoroUI();
      updateClock();
      if (!opts.silent) {
        showToast(`${mins} min`);
      }
    }

    const btnPomodoroToggle = document.getElementById('btnPomodoroToggle');
    const btnPomodoroReset = document.getElementById('btnPomodoroReset');

    if (btnPomodoroToggle) btnPomodoroToggle.addEventListener('click', togglePomodoroRun);
    if (btnPomodoroReset) btnPomodoroReset.addEventListener('click', resetPomodoro);

    document.querySelectorAll('#pomodoroControlsWrap .pomo-pill').forEach(pill => {
      pill.addEventListener('click', () => setPomodoroDuration(parseInt(pill.dataset.mins, 10)));
    });

    // Clique simples nos cartões (Pomodoro) protegido contra duplo clique (Modo Zen)
    let pomoClickTimer = null;
    const clockDisplayEl = document.getElementById('clockDisplay');
    if (clockDisplayEl) {
      clockDisplayEl.addEventListener('click', () => {
        if (state.mode !== 'pomodoro') return;
        if (pomoClickTimer) clearTimeout(pomoClickTimer);
        pomoClickTimer = setTimeout(() => {
          pomoClickTimer = null;
          togglePomodoroRun();
        }, 220);
      });

      clockDisplayEl.addEventListener('dblclick', (e) => {
        if (pomoClickTimer) {
          clearTimeout(pomoClickTimer);
          pomoClickTimer = null;
        }
        if (e.target && typeof e.target.closest === 'function' && e.target.closest('button, a, input, select, textarea')) {
          return;
        }
        toggleZenMode();
      });
    }

    // Fullscreen & Brilho
    document.getElementById('btnFullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    });

    document.getElementById('btnBrightness').addEventListener('click', () => {
      state.isDimmed = !state.isDimmed;
      document.body.classList.toggle('dimmed', state.isDimmed);
      document.getElementById('btnBrightness').classList.toggle('active', state.isDimmed);
    });

    // Templates
    document.querySelectorAll('.template-item').forEach(item => {
      item.addEventListener('click', () => {
        state.theme = item.dataset.theme;
        document.body.setAttribute('data-theme', state.theme);
        localStorage.setItem('flip_theme', state.theme);
        document.querySelectorAll('.template-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        showToast(`Tema: ${item.querySelector('.template-name').textContent}`);
      });
    });

    // Abas de Lembretes / Deadline
    document.getElementById('btnReminders').addEventListener('click', openDeadlineModal);
    document.getElementById('btnCloseReminders').addEventListener('click', () => {
      document.getElementById('remindersOverlay').classList.remove('active');
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    });
    document.getElementById('tabDeadline').addEventListener('click', () => {
      setActiveModalTab('tabDeadline', 'paneDeadline');
    });
    document.getElementById('tabTimer').addEventListener('click', () => {
      setActiveModalTab('tabTimer', 'paneTimer');
    });
    document.getElementById('tabDateTime').addEventListener('click', () => {
      setActiveModalTab('tabDateTime', 'paneDateTime');
    });

    function setActiveModalTab(btnId, paneId) {
      document.querySelectorAll('.modal-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.modal-body .tab-pane').forEach(p => p.classList.remove('active'));
      document.getElementById(btnId).classList.add('active');
      document.getElementById(paneId).classList.add('active');
    }

    // Pomodoro Presets do Modal de Lembretes
    document.querySelectorAll('#paneTimer .preset-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const mins = parseInt(pill.dataset.mins, 10);
        setPomodoroDuration(mins);
        togglePomodoroRun(); // Inicia imediatamente!
        document.getElementById('remindersOverlay').classList.remove('active');
        setDisplayMode('pomodoro');
      });
    });

    document.getElementById('btnStartCustomTimer').addEventListener('click', () => {
      const h = parseInt(document.getElementById('inputTimerHours').value, 10) || 0;
      const m = parseInt(document.getElementById('inputTimerMins').value, 10) || 0;
      const totalMins = h * 60 + m;
      if (totalMins <= 0) return;
      if (totalMins > 99) {
        showToast((i18n[state.lang] || i18n.pt).timerMaxWarning);
        return;
      }
      setPomodoroDuration(totalMins);
      togglePomodoroRun(); // Inicia imediatamente!
      document.getElementById('remindersOverlay').classList.remove('active');
      setDisplayMode('pomodoro');
    });

    // Auto-hide após 3.5s
    let idleTimer = null;
    function resetIdleTimer() {
      document.body.classList.remove('idle');
      clearTimeout(idleTimer);
      if (!settingsDrawer.classList.contains('open') && 
          !document.getElementById('remindersOverlay').classList.contains('active') && 
          !mapModalOverlay.classList.contains('active') && 
          !soundPopover.classList.contains('open') &&
          !eyePopover?.classList.contains('open') &&
          !wakePopover?.classList.contains('open') &&
          !document.getElementById('scenesPopover')?.classList.contains('open')) {
        idleTimer = setTimeout(() => document.body.classList.add('idle'), 3500);
      }
    }
    ['mousemove', 'mousedown', 'touchstart', 'keydown'].forEach(evt => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    let toastTimer = null;
    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
    }

    // =========================================================
    // PERFIS / CENAS EM 1 CLIQUE (ONDA B — flip_scenes)
    // =========================================================
    const SCENES_STORAGE_KEY = 'flip_scenes';
    const MAX_CUSTOM_SCENES = 3;
    const VALID_SCENE_MODES = ['clock', 'pomodoro', 'deadline'];
    const VALID_SCENE_THEMES = ['pure-dark', 'dark', 'light', 'green', 'blue', 'red', 'orange'];
    const VALID_WAKE_MODES = ['off', 'native', 'video'];
    const SCENE_SOUND_KEYS = ['rain', 'fire', 'waves', 'cafe', 'brown'];

    const DEFAULT_SCENES = [
      {
        id: 'focus',
        builtin: true,
        nameKey: 'sceneFocusName',
        descKey: 'sceneFocusDesc',
        icon: '🎯',
        mode: 'pomodoro',
        theme: 'pure-dark',
        pomodoroMins: 50,
        zenMode: true,
        showSeconds: true,
        showWeather: false,
        showWorldClock: false,
        showFocus: false,
        showDate: false,
        wakeLockMode: 'native',
        sound: { rain: 30, fire: 0, waves: 0, cafe: 0, brown: 0 }
      },
      {
        id: 'meeting',
        builtin: true,
        nameKey: 'sceneMeetingName',
        descKey: 'sceneMeetingDesc',
        icon: '💼',
        mode: 'clock',
        theme: 'pure-dark',
        pomodoroMins: 25,
        zenMode: false,
        showSeconds: true,
        showWeather: false,
        showWorldClock: true,
        showFocus: false,
        showDate: false,
        wakeLockMode: 'native',
        sound: { rain: 0, fire: 0, waves: 0, cafe: 0, brown: 0 }
      },
      {
        id: 'closing',
        builtin: true,
        nameKey: 'sceneClosingName',
        descKey: 'sceneClosingDesc',
        icon: '🏁',
        mode: 'deadline',
        theme: 'pure-dark',
        pomodoroMins: 25,
        zenMode: false,
        showSeconds: true,
        showWeather: false,
        showWorldClock: false,
        showFocus: true,
        showDate: true,
        wakeLockMode: 'native',
        sound: { rain: 0, fire: 0, waves: 0, cafe: 0, brown: 0 }
      }
    ];

    const btnScenes = document.getElementById('btnScenes');
    const scenesPopover = document.getElementById('scenesPopover');
    const scenesListEl = document.getElementById('scenesList');
    const btnSaveCurrentScene = document.getElementById('btnSaveCurrentScene');
    const btnSaveCurrentSceneText = document.getElementById('btnSaveCurrentSceneText');
    const scenesCountHint = document.getElementById('scenesCountHint');

    let editingSceneId = null;
    let scenesStore = { schemaVersion: 1, activeSceneId: null, customScenes: [] };

    function clampInt(val, min, max, fallback) {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, Math.round(n)));
    }

    function sanitizeSoundMap(rawSound) {
      const src = rawSound && typeof rawSound === 'object' ? rawSound : {};
      const out = {};
      SCENE_SOUND_KEYS.forEach(k => {
        out[k] = clampInt(src[k], 0, 100, 0);
      });
      return out;
    }

    function sanitizeScene(raw, isBuiltin = false) {
      if (!raw || typeof raw !== 'object') return null;
      const id = typeof raw.id === 'string' ? raw.id.trim() : '';
      if (!id) return null;
      const t = i18n[state.lang] || i18n.pt;
      const fallbackName = t.sceneDefaultCustomName || 'Minha Cena';
      const rawName = typeof raw.name === 'string' ? raw.name.trim() : '';
      const name = (rawName || fallbackName).slice(0, 24);
      const rawIcon = typeof raw.icon === 'string' ? raw.icon.trim() : '';
      const icon = rawIcon ? rawIcon.slice(0, 4) : '✨';
      const mode = VALID_SCENE_MODES.includes(raw.mode) ? raw.mode : 'clock';
      const theme = VALID_SCENE_THEMES.includes(raw.theme) ? raw.theme : 'pure-dark';
      const wakeLockMode = VALID_WAKE_MODES.includes(raw.wakeLockMode) ? raw.wakeLockMode : 'native';
      const pomodoroMins = clampInt(raw.pomodoroMins, 1, 99, 25);

      return {
        id,
        builtin: Boolean(isBuiltin),
        nameKey: isBuiltin ? raw.nameKey : undefined,
        descKey: isBuiltin ? raw.descKey : undefined,
        name,
        icon,
        mode,
        theme,
        pomodoroMins,
        zenMode: Boolean(raw.zenMode),
        showSeconds: raw.showSeconds !== false,
        showWeather: Boolean(raw.showWeather),
        showWorldClock: Boolean(raw.showWorldClock),
        showFocus: Boolean(raw.showFocus),
        showDate: Boolean(raw.showDate),
        wakeLockMode,
        sound: sanitizeSoundMap(raw.sound)
      };
    }

    function findSceneById(id) {
      if (!id) return null;
      return DEFAULT_SCENES.find(s => s.id === id)
        || scenesStore.customScenes.find(s => s.id === id)
        || null;
    }

    function loadScenesStore() {
      const raw = safeReadJson(SCENES_STORAGE_KEY, null);
      const customScenes = [];
      if (raw && typeof raw === 'object' && Array.isArray(raw.customScenes)) {
        for (const item of raw.customScenes) {
          if (customScenes.length >= MAX_CUSTOM_SCENES) break;
          const clean = sanitizeScene(item, false);
          if (clean && !DEFAULT_SCENES.some(p => p.id === clean.id)) {
            customScenes.push(clean);
          }
        }
      }
      const rawActive = raw && typeof raw.activeSceneId === 'string' ? raw.activeSceneId : null;
      const validActive = rawActive && (
        DEFAULT_SCENES.some(p => p.id === rawActive) ||
        customScenes.some(c => c.id === rawActive)
      ) ? rawActive : null;

      return {
        schemaVersion: 1,
        activeSceneId: validActive,
        customScenes
      };
    }

    function saveScenesStore() {
      scenesStore.schemaVersion = 1;
      try {
        localStorage.setItem(SCENES_STORAGE_KEY, JSON.stringify(scenesStore));
      } catch (e) {
        console.warn('[FlipClock] Não foi possível salvar flip_scenes:', e);
      }
    }

    function getSceneDisplayName(scene) {
      const t = i18n[state.lang] || i18n.pt;
      if (scene.builtin && scene.nameKey && t[scene.nameKey]) return t[scene.nameKey];
      return scene.name || t.sceneDefaultCustomName || 'Minha Cena';
    }

    function getSceneDescription(scene) {
      const t = i18n[state.lang] || i18n.pt;
      if (scene.builtin && scene.descKey && t[scene.descKey]) return t[scene.descKey];
      const modeLbl = scene.mode === 'pomodoro'
        ? `Pomo ${scene.pomodoroMins}m`
        : (scene.mode === 'deadline' ? 'Deadline' : (state.lang === 'pt' ? 'Relógio' : 'Clock'));
      const activeAudio = SCENE_SOUND_KEYS.some(k => (scene.sound?.[k] || 0) > 0);
      const parts = [modeLbl];
      if (scene.zenMode) parts.push('Zen');
      parts.push(activeAudio ? '♪' : (state.lang === 'pt' ? 'Silêncio' : 'Mute'));
      return parts.join(' · ');
    }

    function applyThemeQuietly(theme) {
      const nextTheme = VALID_SCENE_THEMES.includes(theme) ? theme : 'pure-dark';
      state.theme = nextTheme;
      document.body.setAttribute('data-theme', nextTheme);
      localStorage.setItem('flip_theme', nextTheme);
      document.querySelectorAll('.template-item').forEach(item => {
        item.classList.toggle('active', item.dataset.theme === nextTheme);
      });
    }

    function applyMixerVolumes(soundObj) {
      const cleanSound = sanitizeSoundMap(soundObj);
      sliders.forEach(s => {
        const val = cleanSound[s.name] || 0;
        const sliderEl = document.getElementById(s.id);
        const valEl = document.getElementById(s.valId);
        if (sliderEl) sliderEl.value = String(val);
        if (valEl) valEl.textContent = `${val}%`;
        if (val > 0 || audioCtx) {
          try {
            setChannelVolume(s.name, val);
          } catch (e) {
            console.warn('[FlipClock] Áudio bloqueado ou indisponível:', e);
          }
        }
      });
    }

    function captureCurrentScene() {
      const t = i18n[state.lang] || i18n.pt;
      const idx = scenesStore.customScenes.length + 1;
      const sound = {};
      sliders.forEach(s => {
        const el = document.getElementById(s.id);
        sound[s.name] = el ? clampInt(el.value, 0, 100, 0) : 0;
      });
      const baseName = `${t.sceneDefaultCustomName || 'Minha Cena'} ${idx}`.slice(0, 24);
      return sanitizeScene({
        id: `custom-${Date.now()}`,
        name: baseName,
        icon: '✨',
        mode: state.mode,
        theme: state.theme,
        pomodoroMins: clampInt(Math.round(((state.pomodoro?.duration) || 25 * 60) / 60), 1, 99, 25),
        zenMode: state.isZenMode,
        showSeconds: state.showSeconds,
        showWeather: state.showWeather,
        showWorldClock: state.showWorldClock,
        showFocus: state.showFocus,
        showDate: state.showDate,
        wakeLockMode: state.wakeLockMode,
        sound
      }, false);
    }

    function applyScene(scene) {
      const normalized = scene.builtin ? scene : sanitizeScene(scene, false);
      if (!normalized) return;
      const t = i18n[state.lang] || i18n.pt;

      // 1. Tema
      applyThemeQuietly(normalized.theme);

      // 2. Visibilidade e Modo Zen (sem corromper _zenBackup)
      if (normalized.zenMode && !state.isZenMode) {
        state._zenBackup = {
          weather: state.showWeather,
          world: state.showWorldClock,
          focus: state.showFocus,
          date: state.showDate
        };
      } else if (!normalized.zenMode) {
        state._zenBackup = null;
      }

      state.isZenMode = normalized.zenMode;
      state.showSeconds = normalized.showSeconds;
      state.showWeather = normalized.showWeather;
      state.showWorldClock = normalized.showWorldClock;
      state.showFocus = normalized.showFocus;
      state.showDate = normalized.showDate;

      localStorage.setItem('flip_zen_mode', String(state.isZenMode));
      localStorage.setItem('flip_show_seconds', String(state.showSeconds));
      localStorage.setItem('flip_show_weather', String(state.showWeather));
      localStorage.setItem('flip_show_world_clock', String(state.showWorldClock));
      localStorage.setItem('flip_show_focus', String(state.showFocus));
      localStorage.setItem('flip_show_date', String(state.showDate));
      syncVisibilityUI();

      // 3. Preparação segura do Pomodoro (sem auto-iniciar e sem resetar timer rodando)
      let keptRunningPomodoro = false;
      if (normalized.mode === 'pomodoro') {
        if (state.pomodoro && state.pomodoro.isRunning) {
          keptRunningPomodoro = true;
        } else {
          setPomodoroDuration(normalized.pomodoroMins, { silent: true });
        }
      }

      // 4. Modo do visor (modo silencioso para 1 único toast consolidado)
      setDisplayMode(normalized.mode, { silent: true });

      // 5. Mixer de áudio offline
      applyMixerVolumes(normalized.sound);

      // 6. Wake Lock (fallback silencioso)
      try {
        Promise.resolve(setWakeLockMode(normalized.wakeLockMode, false)).catch(() => {});
      } catch (_) {}

      // 7. Persistir cena ativa e feedback único
      scenesStore.activeSceneId = normalized.id;
      saveScenesStore();
      renderScenesPopover();
      closeScenesPopover(false);

      const label = getSceneDisplayName(normalized);
      const toastTpl = keptRunningPomodoro ? t.sceneAppliedKeepPomo : t.sceneAppliedToast;
      showToast((toastTpl || 'Cena: {name}').replace('{name}', label));
    }

    function createSceneRowElement(scene) {
      const t = i18n[state.lang] || i18n.pt;
      const isActive = scenesStore.activeSceneId === scene.id;
      const row = document.createElement('div');
      row.className = isActive ? 'scene-item active' : 'scene-item';

      if (!scene.builtin && editingSceneId === scene.id) {
        const form = document.createElement('form');
        form.className = 'scene-rename-form';
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'scene-rename-input';
        input.maxLength = 24;
        input.value = scene.name;
        input.setAttribute('aria-label', t.sceneRenameLabel || 'Renomear cena');

        const commitRename = () => {
          const nextName = input.value.trim().slice(0, 24);
          if (nextName) {
            scene.name = nextName;
            saveScenesStore();
            showToast(t.sceneRenamedToast || 'Cena renomeada');
          }
          editingSceneId = null;
          renderScenesPopover();
        };

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          commitRename();
        });
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            editingSceneId = null;
            renderScenesPopover();
          }
        });

        const okBtn = document.createElement('button');
        okBtn.type = 'submit';
        okBtn.className = 'scene-action-btn';
        okBtn.textContent = '✓';
        okBtn.setAttribute('aria-label', 'OK');

        form.appendChild(input);
        form.appendChild(okBtn);
        row.appendChild(form);
        setTimeout(() => {
          input.focus();
          input.select();
        }, 0);
        return row;
      }

      const mainBtn = document.createElement('button');
      mainBtn.type = 'button';
      mainBtn.className = 'scene-item-main';
      mainBtn.setAttribute('role', 'menuitem');

      const iconEl = document.createElement('span');
      iconEl.className = 'scene-item-icon';
      iconEl.textContent = scene.icon || '✨';

      const textWrap = document.createElement('span');
      textWrap.className = 'scene-item-text';

      const nameEl = document.createElement('span');
      nameEl.className = 'scene-item-name';
      nameEl.textContent = getSceneDisplayName(scene);

      const descEl = document.createElement('span');
      descEl.className = 'scene-item-desc';
      descEl.textContent = getSceneDescription(scene);

      textWrap.appendChild(nameEl);
      textWrap.appendChild(descEl);
      mainBtn.appendChild(iconEl);
      mainBtn.appendChild(textWrap);

      if (isActive) {
        const chk = document.createElement('span');
        chk.className = 'scene-item-check';
        chk.textContent = '✓';
        mainBtn.appendChild(chk);
      }

      mainBtn.addEventListener('click', () => applyScene(scene));
      row.appendChild(mainBtn);

      if (!scene.builtin) {
        const actions = document.createElement('div');
        actions.className = 'scene-item-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'scene-action-btn';
        editBtn.textContent = '✎';
        editBtn.title = t.sceneRenameLabel || 'Renomear cena';
        editBtn.setAttribute('aria-label', t.sceneRenameLabel || 'Renomear cena');
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          editingSceneId = scene.id;
          renderScenesPopover();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'scene-action-btn delete';
        delBtn.textContent = '×';
        delBtn.title = t.sceneDeleteLabel || 'Remover cena';
        delBtn.setAttribute('aria-label', t.sceneDeleteLabel || 'Remover cena');
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          scenesStore.customScenes = scenesStore.customScenes.filter(c => c.id !== scene.id);
          if (scenesStore.activeSceneId === scene.id) {
            scenesStore.activeSceneId = null;
          }
          if (editingSceneId === scene.id) editingSceneId = null;
          saveScenesStore();
          renderScenesPopover();
          showToast(t.sceneRemovedToast || 'Cena removida');
        });

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        row.appendChild(actions);
      }

      return row;
    }

    function renderScenesPopover() {
      if (!scenesListEl) return;
      const t = i18n[state.lang] || i18n.pt;
      const nodes = [];

      const presetsLbl = document.createElement('div');
      presetsLbl.className = 'scenes-section-label';
      presetsLbl.textContent = t.scenesPresetsLabel || 'Presets prontos';
      nodes.push(presetsLbl);

      DEFAULT_SCENES.forEach(s => nodes.push(createSceneRowElement(s)));

      if (scenesStore.customScenes.length > 0) {
        const customLbl = document.createElement('div');
        customLbl.className = 'scenes-section-label';
        customLbl.textContent = t.scenesCustomLabel || 'Personalizadas';
        nodes.push(customLbl);
        scenesStore.customScenes.forEach(s => nodes.push(createSceneRowElement(s)));
      }

      scenesListEl.replaceChildren(...nodes);

      const count = scenesStore.customScenes.length;
      const isFull = count >= MAX_CUSTOM_SCENES;
      if (btnSaveCurrentScene) btnSaveCurrentScene.disabled = isFull;
      if (btnSaveCurrentSceneText) {
        btnSaveCurrentSceneText.textContent = isFull
          ? (t.sceneLimitReached || 'Limite de 3 cenas')
          : (t.sceneSaveBtn || 'Salvar estado atual');
      }
      if (scenesCountHint) scenesCountHint.textContent = `${count}/${MAX_CUSTOM_SCENES}`;
    }

    function closeScenesPopover(returnFocus = false) {
      if (!scenesPopover) return;
      editingSceneId = null;
      scenesPopover.classList.remove('open');
      if (btnScenes) {
        btnScenes.classList.remove('open');
        btnScenes.setAttribute('aria-expanded', 'false');
      }
      syncPopoverOpenClass();
      if (returnFocus && btnScenes) btnScenes.focus();
    }

    function initScenes() {
      scenesStore = loadScenesStore();
      renderScenesPopover();

      if (btnScenes && scenesPopover) {
        btnScenes.addEventListener('click', (e) => {
          e.stopPropagation();
          appTooltip?.classList.remove('show');
          const willOpen = !scenesPopover.classList.contains('open');
          if (willOpen) {
            soundPopover?.classList.remove('open');
            eyePopover?.classList.remove('open');
            closeWakePopover(false);
            editingSceneId = null;
            renderScenesPopover();
          }
          scenesPopover.classList.toggle('open', willOpen);
          btnScenes.classList.toggle('open', willOpen);
          btnScenes.setAttribute('aria-expanded', String(willOpen));
          syncPopoverOpenClass();
        });

        document.addEventListener('click', (e) => {
          if (scenesPopover.classList.contains('open') && !scenesPopover.contains(e.target) && !btnScenes.contains(e.target)) {
            closeScenesPopover(false);
          }
        });

        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && scenesPopover.classList.contains('open') && editingSceneId === null) {
            closeScenesPopover(true);
          }
        });
      }

      if (btnSaveCurrentScene) {
        btnSaveCurrentScene.addEventListener('click', () => {
          if (scenesStore.customScenes.length >= MAX_CUSTOM_SCENES) return;
          const next = captureCurrentScene();
          if (!next) return;
          const t = i18n[state.lang] || i18n.pt;
          scenesStore.customScenes.push(next);
          scenesStore.activeSceneId = next.id;
          editingSceneId = next.id;
          saveScenesStore();
          renderScenesPopover();
          showToast((t.sceneSavedToast || 'Cena salva: {name}').replace('{name}', next.name));
        });
      }
    }

    // =========================================================
    // ONDA C — TIMELINE & ESTATÍSTICAS PRIVADAS OFFLINE (flip_focus_stats)
    // =========================================================
    const STATS_STORAGE_KEY = 'flip_focus_stats';
    const STATS_SCHEMA_VERSION = 1;
    const STATS_SESSION_MAX = 200;
    const STATS_SESSION_DAYS = 30;
    const STATS_DAILY_DAYS = 90;
    const STATS_MIN_INTERRUPTED_SEC = 300;
    const STATS_TIMELINE_VISIBLE_MAX = 30;
    const STATS_DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

    let focusStatsStore = { schemaVersion: STATS_SCHEMA_VERSION, sessions: [], daily: {} };
    let lastStatsTriggerEl = null;
    let clearStatsArmed = false;
    let clearStatsTimer = null;

    function toLocalDayKey(ms) {
      const d = new Date(ms);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    function shiftLocalDayKey(baseDate, offsetDays) {
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
      return toLocalDayKey(d.getTime());
    }

    function clampStatsInt(val, min, max, fallback) {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, Math.round(n)));
    }

    function ensurePomodoroMeta(pomo) {
      if (!pomo || typeof pomo !== 'object') return;
      if (typeof pomo.sessionId !== 'string') pomo.sessionId = null;
      if (!Number.isFinite(pomo.sessionStartedAt)) pomo.sessionStartedAt = null;
      if (!Number.isFinite(pomo.runStartedAt)) pomo.runStartedAt = null;
      if (!Number.isFinite(pomo.accumulatedSec) || pomo.accumulatedSec < 0) pomo.accumulatedSec = 0;
      if (typeof pomo.recorded !== 'boolean') pomo.recorded = false;
    }

    function computeCurrentFocusedSec(pomo, nowMs = Date.now()) {
      if (!pomo || typeof pomo !== 'object') return 0;
      const base = Number.isFinite(pomo.accumulatedSec) && pomo.accumulatedSec > 0 ? pomo.accumulatedSec : 0;
      if (pomo.isRunning && Number.isFinite(pomo.runStartedAt) && pomo.runStartedAt > 0) {
        return Math.max(0, Math.round(base + Math.max(0, (nowMs - pomo.runStartedAt) / 1000)));
      }
      if (pomo.isRunning && Number.isFinite(pomo.endTime) && Number.isFinite(pomo.duration)) {
        // Fallback compatível com Pomodoro legado iniciado antes da Onda C
        const rem = Math.max(0, Math.ceil((pomo.endTime - nowMs) / 1000));
        return Math.max(base, pomo.duration - rem);
      }
      return Math.round(base);
    }

    function pruneFocusStats(store, nowMs = Date.now()) {
      const nowDate = new Date(nowMs);
      const minSessionKey = shiftLocalDayKey(nowDate, -(STATS_SESSION_DAYS - 1));
      const minDailyKey = shiftLocalDayKey(nowDate, -(STATS_DAILY_DAYS - 1));

      const prunedSessions = (Array.isArray(store.sessions) ? store.sessions : [])
        .filter(s => s && STATS_DAY_KEY_RE.test(s.dayKey) && s.dayKey >= minSessionKey)
        .sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0))
        .slice(0, STATS_SESSION_MAX);

      const prunedDaily = {};
      if (store.daily && typeof store.daily === 'object') {
        Object.keys(store.daily).forEach(key => {
          if (!STATS_DAY_KEY_RE.test(key) || key < minDailyKey) return;
          const agg = store.daily[key];
          if (!agg || typeof agg !== 'object') return;
          const focusedSec = clampStatsInt(agg.focusedSec, 0, 864000, 0);
          const completed = clampStatsInt(agg.completed, 0, 1000, 0);
          const interrupted = clampStatsInt(agg.interrupted, 0, 1000, 0);
          if (focusedSec > 0 || completed > 0 || interrupted > 0) {
            prunedDaily[key] = { focusedSec, completed, interrupted };
          }
        });
      }

      return {
        schemaVersion: STATS_SCHEMA_VERSION,
        sessions: prunedSessions,
        daily: prunedDaily
      };
    }

    function sanitizeFocusStats(raw, nowMs = Date.now()) {
      const empty = { schemaVersion: STATS_SCHEMA_VERSION, sessions: [], daily: {} };
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;

      const seenIds = new Set();
      const sessions = [];
      if (Array.isArray(raw.sessions)) {
        raw.sessions.forEach(item => {
          if (!item || typeof item !== 'object') return;
          const status = item.status === 'completed' || item.status === 'interrupted' ? item.status : null;
          if (!status) return;
          const startedAt = Number(item.startedAt);
          const endedAt = Number(item.endedAt);
          if (!Number.isFinite(startedAt) || !Number.isFinite(endedAt) || startedAt <= 0 || endedAt < startedAt) return;
          const dayKey = STATS_DAY_KEY_RE.test(item.dayKey) ? item.dayKey : toLocalDayKey(endedAt);
          const id = typeof item.id === 'string' && item.id.trim()
            ? item.id.trim().slice(0, 40)
            : `${Math.round(endedAt)}-${sessions.length}`;
          if (seenIds.has(id)) return;
          seenIds.add(id);
          const durationSec = clampStatsInt(item.durationSec, 60, 5940, 1500);
          const focusedSec = clampStatsInt(item.focusedSec, 60, 5940, durationSec);
          const sceneId = typeof item.sceneId === 'string' && item.sceneId.trim()
            ? item.sceneId.trim().slice(0, 32)
            : null;
          sessions.push({ id, dayKey, startedAt: Math.round(startedAt), endedAt: Math.round(endedAt), durationSec, focusedSec, status, sceneId });
        });
      }

      const daily = (raw.daily && typeof raw.daily === 'object' && !Array.isArray(raw.daily)) ? raw.daily : {};
      return pruneFocusStats({ schemaVersion: STATS_SCHEMA_VERSION, sessions, daily }, nowMs);
    }

    function loadFocusStats() {
      const raw = safeReadJson(STATS_STORAGE_KEY, null);
      return sanitizeFocusStats(raw);
    }

    function saveFocusStats(store = focusStatsStore) {
      const clean = pruneFocusStats(store);
      focusStatsStore = clean;
      try {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(clean));
        return true;
      } catch (e) {
        if (e && (e.name === 'QuotaExceededError' || e.code === 22)) {
          try {
            const trimmed = {
              schemaVersion: STATS_SCHEMA_VERSION,
              sessions: clean.sessions.slice(0, Math.floor(clean.sessions.length / 2)),
              daily: clean.daily
            };
            focusStatsStore = trimmed;
            localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(trimmed));
            return true;
          } catch (_) {
            console.warn('[FlipClock] Não foi possível salvar flip_focus_stats (quota).');
          }
        }
        return false;
      }
    }

    function recordPomodoroSession(status, rawFocusedSec, meta = null, endedAtMs = Date.now()) {
      if (status !== 'completed' && status !== 'interrupted') return false;
      if (status === 'interrupted' && rawFocusedSec < STATS_MIN_INTERRUPTED_SEC) return false;
      if (status === 'completed' && rawFocusedSec < 1) return false;

      const focusedSec = clampStatsInt(rawFocusedSec, 60, 5940, 60);
      const durationSec = clampStatsInt(meta && meta.durationSec ? meta.durationSec : focusedSec, 60, 5940, focusedSec);
      const endedAt = Math.round(Number.isFinite(endedAtMs) ? endedAtMs : Date.now());
      const startedAt = Math.round(
        meta && Number.isFinite(meta.sessionStartedAt) && meta.sessionStartedAt > 0 && meta.sessionStartedAt <= endedAt
          ? meta.sessionStartedAt
          : Math.max(1, endedAt - focusedSec * 1000)
      );
      const dayKey = toLocalDayKey(endedAt);
      const id = (meta && typeof meta.sessionId === 'string' && meta.sessionId.trim())
        ? meta.sessionId.trim().slice(0, 40)
        : `${endedAt}-${Math.random().toString(36).slice(2, 6)}`;

      if (focusStatsStore.sessions.some(s => s.id === id)) return false;

      const activeSceneId = (typeof scenesStore !== 'undefined' && scenesStore && typeof scenesStore.activeSceneId === 'string' && scenesStore.activeSceneId)
        ? scenesStore.activeSceneId.slice(0, 32)
        : null;

      focusStatsStore.sessions.unshift({
        id,
        dayKey,
        startedAt,
        endedAt,
        durationSec,
        focusedSec,
        status,
        sceneId: activeSceneId
      });

      const prevAgg = focusStatsStore.daily[dayKey] || { focusedSec: 0, completed: 0, interrupted: 0 };
      focusStatsStore.daily[dayKey] = {
        focusedSec: prevAgg.focusedSec + focusedSec,
        completed: prevAgg.completed + (status === 'completed' ? 1 : 0),
        interrupted: prevAgg.interrupted + (status === 'interrupted' ? 1 : 0)
      };

      saveFocusStats(focusStatsStore);

      if (document.getElementById('statsModalOverlay')?.classList.contains('active')) {
        renderStatsModal();
      }
      return true;
    }

    function computeFocusMetrics(store, nowMs = Date.now(), lang = 'pt') {
      const nowDate = new Date(nowMs);
      const todayKey = toLocalDayKey(nowMs);
      const daily = (store && store.daily) || {};
      const todayAgg = daily[todayKey] || { focusedSec: 0, completed: 0, interrupted: 0 };

      const locale = lang === 'en' ? 'en-US' : 'pt-BR';
      const weekDays = [];
      let weekCompleted = 0;
      let weekInterrupted = 0;

      for (let offset = -6; offset <= 0; offset++) {
        const dayDate = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() + offset);
        const key = toLocalDayKey(dayDate.getTime());
        const agg = daily[key] || { focusedSec: 0, completed: 0, interrupted: 0 };
        weekCompleted += agg.completed;
        weekInterrupted += agg.interrupted;
        let shortLabel = dayDate.toLocaleDateString(locale, { weekday: 'short' }).replace('.', '');
        shortLabel = shortLabel.charAt(0).toUpperCase() + shortLabel.slice(1, 3);
        weekDays.push({
          dayKey: key,
          shortLabel: offset === 0 ? ((i18n[lang] || i18n.pt).statsTodayShort || shortLabel) : shortLabel,
          focusedSec: agg.focusedSec,
          completed: agg.completed,
          interrupted: agg.interrupted,
          isToday: offset === 0
        });
      }

      const weekTotal = weekCompleted + weekInterrupted;
      const completionRate = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : null;

      let streak = 0;
      let startOffset = (daily[todayKey] && daily[todayKey].completed > 0) ? 0 : -1;
      for (let i = 0; i < STATS_DAILY_DAYS; i++) {
        const key = shiftLocalDayKey(nowDate, startOffset - i);
        if (daily[key] && daily[key].completed > 0) {
          streak += 1;
        } else {
          break;
        }
      }

      return {
        todayKey,
        todaySec: todayAgg.focusedSec,
        todayCompleted: todayAgg.completed,
        todayInterrupted: todayAgg.interrupted,
        weekDays,
        weekCompleted,
        weekInterrupted,
        completionRate,
        streak
      };
    }

    function formatFocusedDuration(sec, lang = 'pt') {
      const totalMins = Math.max(0, Math.round((Number(sec) || 0) / 60));
      if (totalMins >= 60) {
        const h = Math.floor(totalMins / 60);
        const m = totalMins % 60;
        return m > 0 ? `${h}h ${m}m` : `${h}h`;
      }
      return lang === 'en' ? `${totalMins} min` : `${totalMins} min`;
    }

    function resolveSceneLabel(sceneId) {
      const t = i18n[state.lang] || i18n.pt;
      if (!sceneId) return t.statsNoScene || '—';
      if (typeof DEFAULT_SCENES !== 'undefined' && Array.isArray(DEFAULT_SCENES)) {
        const preset = DEFAULT_SCENES.find(s => s.id === sceneId);
        if (preset) return t[preset.nameKey] || sceneId;
      }
      if (typeof scenesStore !== 'undefined' && scenesStore && Array.isArray(scenesStore.customScenes)) {
        const custom = scenesStore.customScenes.find(s => s.id === sceneId);
        if (custom && custom.name) return custom.name;
      }
      return t.statsNoScene || '—';
    }

    function escapeCsvCell(value) {
      const raw = value === null || value === undefined ? '' : String(value);
      const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${neutralized.replace(/"/g, '""')}"`;
    }

    function triggerLocalDownload(content, filename, mimeType) {
      try {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return true;
      } catch (e) {
        console.warn('[FlipClock] Falha no download local:', e);
        return false;
      }
    }

    function exportStatsJson() {
      const t = i18n[state.lang] || i18n.pt;
      const clean = pruneFocusStats(focusStatsStore);
      const payload = JSON.stringify({
        schemaVersion: clean.schemaVersion,
        exportedAt: new Date().toISOString(),
        sessions: clean.sessions,
        daily: clean.daily
      }, null, 2);
      const ok = triggerLocalDownload(payload, `flipclock-focus-stats-${toLocalDayKey(Date.now())}.json`, 'application/json;charset=utf-8');
      showToast(ok ? t.statsExportJsonToast : t.statsExportErrToast);
    }

    function exportStatsCsv() {
      const t = i18n[state.lang] || i18n.pt;
      const clean = pruneFocusStats(focusStatsStore);
      const header = ['id', 'dayKey', 'startedAt', 'endedAt', 'durationSec', 'focusedSec', 'status', 'sceneId', 'sceneName'].map(escapeCsvCell).join(';');
      const lines = clean.sessions.map(s => [
        s.id,
        s.dayKey,
        new Date(s.startedAt).toISOString(),
        new Date(s.endedAt).toISOString(),
        s.durationSec,
        s.focusedSec,
        s.status,
        s.sceneId || '',
        s.sceneId ? resolveSceneLabel(s.sceneId) : ''
      ].map(escapeCsvCell).join(';'));
      const csv = `\uFEFF${[header, ...lines].join('\r\n')}`;
      const ok = triggerLocalDownload(csv, `flipclock-focus-stats-${toLocalDayKey(Date.now())}.csv`, 'text/csv;charset=utf-8');
      showToast(ok ? t.statsExportCsvToast : t.statsExportErrToast);
    }

    function disarmClearStats() {
      clearStatsArmed = false;
      if (clearStatsTimer) {
        clearTimeout(clearStatsTimer);
        clearStatsTimer = null;
      }
      const btn = document.getElementById('btnClearStats');
      if (btn) {
        const t = i18n[state.lang] || i18n.pt;
        btn.classList.remove('armed');
        btn.textContent = t.statsClearAll;
      }
    }

    function handleClearStatsClick() {
      const t = i18n[state.lang] || i18n.pt;
      const btn = document.getElementById('btnClearStats');
      if (!clearStatsArmed) {
        clearStatsArmed = true;
        if (btn) {
          btn.classList.add('armed');
          btn.textContent = t.statsClearConfirm;
        }
        clearStatsTimer = setTimeout(disarmClearStats, 5000);
        return;
      }
      disarmClearStats();
      focusStatsStore = { schemaVersion: STATS_SCHEMA_VERSION, sessions: [], daily: {} };
      try {
        localStorage.removeItem(STATS_STORAGE_KEY);
      } catch (_) {}
      renderStatsModal();
      showToast(t.statsClearedToast);
    }

    function renderStatsModal() {
      const kpisEl = document.getElementById('statsKpis');
      const barsEl = document.getElementById('statsWeekBars');
      const listEl = document.getElementById('statsTimelineList');
      const emptyEl = document.getElementById('statsEmptyState');
      const btnJson = document.getElementById('btnExportStatsJson');
      const btnCsv = document.getElementById('btnExportStatsCsv');
      const btnClear = document.getElementById('btnClearStats');
      if (!kpisEl || !barsEl || !listEl || !emptyEl) return;

      const t = i18n[state.lang] || i18n.pt;
      const metrics = computeFocusMetrics(focusStatsStore, Date.now(), state.lang);

      // KPIs
      const kpiItems = [
        { label: t.statsKpiToday, value: formatFocusedDuration(metrics.todaySec, state.lang), sub: '' },
        {
          label: t.statsKpiSessions,
          value: String(metrics.todayCompleted),
          sub: metrics.todayInterrupted > 0 ? t.statsInterruptedSub.replace('{n}', String(metrics.todayInterrupted)) : ''
        },
        { label: t.statsKpiRate, value: metrics.completionRate === null ? '—' : `${metrics.completionRate}%`, sub: '' },
        { label: t.statsKpiStreak, value: `${metrics.streak}d`, sub: '' }
      ];
      const kpiNodes = kpiItems.map(item => {
        const card = document.createElement('div');
        card.className = 'stats-kpi-card';
        const lbl = document.createElement('div');
        lbl.className = 'stats-kpi-label';
        lbl.textContent = item.label;
        const val = document.createElement('div');
        val.className = 'stats-kpi-value';
        val.textContent = item.value;
        card.appendChild(lbl);
        card.appendChild(val);
        if (item.sub) {
          const sub = document.createElement('div');
          sub.className = 'stats-kpi-sub';
          sub.textContent = item.sub;
          card.appendChild(sub);
        }
        return card;
      });
      kpisEl.replaceChildren(...kpiNodes);

      // Barras semanais (CSS puro)
      const maxSec = Math.max(60, ...metrics.weekDays.map(d => d.focusedSec));
      const barNodes = metrics.weekDays.map(day => {
        const col = document.createElement('div');
        col.className = day.isToday ? 'stats-bar-col today' : 'stats-bar-col';
        const mins = Math.round(day.focusedSec / 60);
        const aria = `${day.shortLabel}: ${mins} min`;
        col.setAttribute('aria-label', aria);
        col.title = aria;

        const valEl = document.createElement('span');
        valEl.className = 'stats-bar-val';
        valEl.textContent = mins > 0 ? `${mins}m` : '';

        const track = document.createElement('div');
        track.className = 'stats-bar-track';
        const fill = document.createElement('div');
        fill.className = day.focusedSec > 0 ? 'stats-bar-fill' : 'stats-bar-fill empty';
        const pct = day.focusedSec > 0 ? Math.max(10, Math.round((day.focusedSec / maxSec) * 100)) : 5;
        fill.style.height = `${pct}%`;
        track.appendChild(fill);

        const lbl = document.createElement('span');
        lbl.className = 'stats-bar-lbl';
        lbl.textContent = day.shortLabel;

        col.appendChild(valEl);
        col.appendChild(track);
        col.appendChild(lbl);
        return col;
      });
      barsEl.replaceChildren(...barNodes);

      // Timeline
      const sessions = focusStatsStore.sessions.slice(0, STATS_TIMELINE_VISIBLE_MAX);
      const hasAnyData = sessions.length > 0 || Object.keys(focusStatsStore.daily).length > 0;
      if (btnJson) btnJson.disabled = !hasAnyData;
      if (btnCsv) btnCsv.disabled = !hasAnyData;
      if (btnClear) btnClear.disabled = !hasAnyData;

      if (sessions.length === 0) {
        listEl.replaceChildren();
        emptyEl.textContent = t.statsEmptyText;
        emptyEl.classList.add('visible');
      } else {
        emptyEl.classList.remove('visible');
        const locale = state.lang === 'en' ? 'en-US' : 'pt-BR';
        const itemNodes = sessions.map(s => {
          const row = document.createElement('div');
          row.className = 'stats-timeline-item';

          const left = document.createElement('div');
          left.className = 'stats-tl-left';

          const startD = new Date(s.startedAt);
          const endD = new Date(s.endedAt);
          const hhmm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
          const datePrefix = s.dayKey === metrics.todayKey
            ? ''
            : `${startD.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })} · `;

          const timeEl = document.createElement('span');
          timeEl.className = 'stats-tl-time';
          timeEl.textContent = `${datePrefix}${hhmm(startD)}–${hhmm(endD)}`;

          const sceneEl = document.createElement('span');
          sceneEl.className = 'stats-tl-scene';
          sceneEl.textContent = resolveSceneLabel(s.sceneId);

          left.appendChild(timeEl);
          left.appendChild(sceneEl);

          const statusEl = document.createElement('span');
          statusEl.className = `stats-tl-status ${s.status}`;
          const statusTxt = s.status === 'completed' ? t.statsStatusCompleted : t.statsStatusInterrupted;
          statusEl.textContent = `${statusTxt} (${Math.round(s.focusedSec / 60)}m)`;

          row.appendChild(left);
          row.appendChild(statusEl);
          return row;
        });
        listEl.replaceChildren(...itemNodes);
      }
    }

    function openStatsModal(triggerEl) {
      const overlay = document.getElementById('statsModalOverlay');
      if (!overlay) return;
      if (typeof closeScenesPopover === 'function') closeScenesPopover(false);
      soundPopover?.classList.remove('open');
      eyePopover?.classList.remove('open');
      closeWakePopover(false);
      syncPopoverOpenClass();
      appTooltip?.classList.remove('show');
      disarmClearStats();
      lastStatsTriggerEl = triggerEl || document.activeElement;
      renderStatsModal();
      overlay.classList.add('active');
      document.body.classList.add('modal-open');
      document.getElementById('btnCloseStatsModal')?.focus();
    }

    function closeStatsModal() {
      const overlay = document.getElementById('statsModalOverlay');
      if (!overlay || !overlay.classList.contains('active')) return;
      disarmClearStats();
      overlay.classList.remove('active');
      const otherModalOpen = Boolean(
        document.querySelector('.modal-overlay.active, .map-modal-overlay.active, .reminders-overlay.active')
      );
      if (!otherModalOpen) {
        document.body.classList.remove('modal-open');
      }
      if (lastStatsTriggerEl && typeof lastStatsTriggerEl.focus === 'function') {
        lastStatsTriggerEl.focus();
      }
      lastStatsTriggerEl = null;
    }

    function initFocusStats() {
      focusStatsStore = loadFocusStats();
      if (state.pomodoro) ensurePomodoroMeta(state.pomodoro);

      const btnPomoStats = document.getElementById('btnPomodoroStats');
      const btnScenesStats = document.getElementById('btnScenesOpenStats');
      const btnClose = document.getElementById('btnCloseStatsModal');
      const overlay = document.getElementById('statsModalOverlay');
      const btnJson = document.getElementById('btnExportStatsJson');
      const btnCsv = document.getElementById('btnExportStatsCsv');
      const btnClear = document.getElementById('btnClearStats');

      if (btnPomoStats) btnPomoStats.addEventListener('click', () => openStatsModal(btnPomoStats));
      if (btnScenesStats) btnScenesStats.addEventListener('click', () => openStatsModal(document.getElementById('btnScenes') || btnScenesStats));
      if (btnClose) btnClose.addEventListener('click', closeStatsModal);
      if (btnJson) btnJson.addEventListener('click', exportStatsJson);
      if (btnCsv) btnCsv.addEventListener('click', exportStatsCsv);
      if (btnClear) btnClear.addEventListener('click', handleClearStatsClick);

      if (overlay) {
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) closeStatsModal();
        });
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay && overlay.classList.contains('active')) {
          e.stopPropagation();
          closeStatsModal();
        }
      });
    }

    // Inicialização
    applyLanguage(state.lang);
    updateFormatButtons();
    setDisplayMode(state.mode);
    initScenes();
    initFocusStats();
    fetchWeather();
    syncVisibilityUI();
    syncDeadlineModalUI();
    renderAlarmsList();
    updateReminderDot();
    updateDeadlineBadge(new Date());
    updateClock();
    setInterval(updateClock, 1000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        const now = new Date();
        updateDateDisplay(now);
        updateClock();
      }
    });

    updateWakeLockUI(state.wakeLockMode, state.wakeLockMode === 'off' ? 'off' : 'pending');
    if (state.wakeLockMode === 'native') {
      if (document.readyState === 'complete') requestNativeWakeLock(true);
      else window.addEventListener('load', () => requestNativeWakeLock(true));
      document.addEventListener('click', () => {
        if (!isPageUnloading && !wakeLockInstance && state.wakeLockMode === 'native') {
          requestNativeWakeLock(true);
        }
      }, { once: true });
    } else if (state.wakeLockMode === 'video') {
      if (document.readyState === 'complete') startVideoWakeLock(true);
      else window.addEventListener('load', () => startVideoWakeLock(true));
      document.addEventListener('click', () => {
        if (!isPageUnloading && state.wakeLockMode === 'video' && wakeKeepAliveVideo && wakeKeepAliveVideo.paused) {
          startVideoWakeLock(true);
        }
      }, { once: true });
    }