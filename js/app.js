/**
     * FLIP CLOCK WORKSTATION PRO
     * Modos: Relógio (HH:MM:SS), Pomodoro (MM:SS) e Deadline Contábil (DD:HH:MM)
     * Mixer de Sons de Foco (Web Audio offline), World Clock com Mini-Mapa SVG,
     * PiP nativo, Clima Open-Meteo, Anti-Burn-in e Foco do Dia
     */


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

    const LEGACY_THEME_MAP = { green: 'matcha', blue: 'nordic', red: 'espresso', orange: 'braun' };
    const VALID_THEMES = ['pure-dark', 'dark', 'light', 'braun', 'paper', 'amber', 'nordic', 'matcha', 'espresso'];
    function normalizeThemeId(id) {
      const mapped = LEGACY_THEME_MAP[id] || id;
      return VALID_THEMES.includes(mapped) ? mapped : 'pure-dark';
    }
    const rawSavedTheme = localStorage.getItem('flip_theme') || 'pure-dark';
    const initialTheme = normalizeThemeId(rawSavedTheme);
    if (initialTheme !== rawSavedTheme) {
      try { localStorage.setItem('flip_theme', initialTheme); } catch (e) {}
    }

    const state = {
      lang: savedLang,
      theme: initialTheme,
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
        isFlipping: false,
        flipTimer: null
      };
    }

    function setCardImmediate(cardObj, val) {
      if (cardObj.flipTimer !== null) {
        clearTimeout(cardObj.flipTimer);
        cardObj.flipTimer = null;
      }
      cardObj.el.classList.remove('flipping');
      cardObj.isFlipping = false;
      cardObj.staticTop.textContent = val;
      cardObj.staticBottom.textContent = val;
      cardObj.flapTop.textContent = val;
      cardObj.flapBottom.textContent = val;
    }

    function flipDigit(cardObj, nextVal) {
      if (cardObj.isFlipping) {
        setCardImmediate(cardObj, nextVal);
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

      cardObj.flipTimer = setTimeout(() => {
        cardObj.flipTimer = null;
        setCardImmediate(cardObj, nextVal);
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
        deadlineBadgeText: document.getElementById('deadlineBadgeText'),
        pomoChassisBadge: document.getElementById('pomoChassisBadge'),
        pomoChassisBadgeIcon: document.getElementById('pomoChassisBadgeIcon'),
        pomoChassisBadgeText: document.getElementById('pomoChassisBadgeText'),
        pomoChassisProgressFill: document.getElementById('pomoChassisProgressFill')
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
                durationSec: state.pomodoro.duration || finishedFocusedSec,
                taskLabel: typeof getCurrentFocusTaskLabel === 'function' ? getCurrentFocusTaskLabel() : null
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
        Object.keys(cards).forEach(k => setCardImmediate(cards[k], next[k]));
        state.lastDigits = { ...next };
        updateDateDisplay(now);
        updateDeadlineBadge(now);
        updatePomodoroChassisBadge();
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
      updatePomodoroChassisBadge();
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
        const isActive = btn.dataset.mode === mode;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      // Se for deadline e não tiver deadline configurada, abre modal
      if (mode === 'deadline' && !state.deadline) {
        openDeadlineModal();
      }

      updateClock();
      if (!opts.silent) {
        showToast(`Modo: ${modeTitles[mode]}`);
        const tA11y = i18n[state.lang] || i18n.pt;
        const announceMap = {
          clock: tA11y.a11yModeClock || modeTitles.clock,
          pomodoro: tA11y.a11yModePomodoro || modeTitles.pomodoro,
          deadline: tA11y.a11yModeDeadline || modeTitles.deadline
        };
        window.FlipA11y?.announce(announceMap[mode] || modeTitles[mode]);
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

    // Atalhos globais seguros: 1/2/3 (modos), Z (Zen), Espaço (pausar/retomar), E/+ (+5 min),
    // R (reiniciar Pomodoro), M (mutar master), F (tela cheia), S (mixer), C (cenas), T (estatísticas)
    document.addEventListener('keydown', (e) => {
      const statsOv = document.getElementById('statsModalOverlay');
      const keyLower = (e.key || '').toLowerCase();
      if (statsOv?.classList.contains('active')) {
        if (keyLower === 't' && !shouldIgnoreKeyboardShortcut(e)) {
          e.preventDefault();
          if (typeof closeStatsModal === 'function') closeStatsModal();
        }
        return;
      }
      const isSpace = e.code === 'Space' || e.key === ' ';
      if (shouldIgnoreKeyboardShortcut(e, { blockButtons: isSpace })) return;

      const blockingModalOpen = Boolean(
        document.querySelector('.modal-overlay.active, .map-modal-overlay.active, .reminders-overlay.active, .alarm-popup-overlay.active')
      );
      if (blockingModalOpen) return;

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
      } else if (keyLower === 'r' && state.mode === 'pomodoro') {
        e.preventDefault();
        resetPomodoro();
      } else if (keyLower === 'm') {
        e.preventDefault();
        if (typeof toggleMuteMaster === 'function') toggleMuteMaster();
      } else if (keyLower === 'f') {
        e.preventDefault();
        document.getElementById('btnFullscreen')?.click();
      } else if (keyLower === 's') {
        e.preventDefault();
        document.getElementById('btnSoundMixer')?.click();
      } else if (keyLower === 'c') {
        e.preventDefault();
        document.getElementById('btnScenes')?.click();
      } else if (keyLower === 't') {
        e.preventDefault();
        if (typeof openStatsModal === 'function') openStatsModal(document.getElementById('btnPomodoroStats'));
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
      const ov = document.getElementById('deadlineOverlay');
      if (ov) ov.classList.add('active');
      syncDeadlineModalUI();
      window.FlipA11y?.syncAriaStates();
      window.FlipA11y?.saveTrigger('deadline', document.activeElement);
      setTimeout(() => document.getElementById('btnCloseDeadline')?.focus(), 0);
    }

    function openRemindersModal() {
      const ov = document.getElementById('remindersOverlay');
      if (ov) ov.classList.add('active');
      window.FlipA11y?.syncAriaStates();
      window.FlipA11y?.saveTrigger('reminders', document.activeElement);
      setTimeout(() => (document.getElementById('inputAlarmTitle') || document.getElementById('btnCloseReminders'))?.focus(), 0);
    }

    function closeDeadlineModal(returnFocus = false) {
      const ov = document.getElementById('deadlineOverlay');
      if (ov) ov.classList.remove('active');
      window.FlipA11y?.syncAriaStates();
      if (returnFocus) {
        window.FlipA11y?.restoreTrigger('deadline', document.getElementById('dockBtnDeadline'));
      } else if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    }

    function closeRemindersModal(returnFocus = false) {
      const ov = document.getElementById('remindersOverlay');
      if (ov) ov.classList.remove('active');
      window.FlipA11y?.syncAriaStates();
      if (returnFocus) {
        window.FlipA11y?.restoreTrigger('reminders', document.getElementById('btnReminders'));
      } else if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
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

    function updatePomodoroChassisBadge() {
      const {
        pomoChassisBadge: badge,
        pomoChassisBadgeIcon: iconEl,
        pomoChassisBadgeText: textEl,
        pomoChassisProgressFill: fillEl
      } = getClockDom();
      if (!badge || !iconEl || !textEl) return;

      const pomo = state.pomodoro;
      const duration = pomo ? Number(pomo.duration || 0) : 0;
      const remaining = pomo ? Math.max(0, Number(pomo.remaining || 0)) : 0;
      const isRunning = Boolean(pomo && pomo.isRunning);
      const isPaused = Boolean(pomo && !isRunning && remaining > 0 && remaining < duration);

      if (!pomo || duration <= 0 || (!isRunning && !isPaused)) {
        badge.classList.remove('visible', 'is-running', 'is-paused', 'is-break');
        if (fillEl) fillEl.style.width = '0%';
        return;
      }

      const t = i18n[state.lang] || i18n.pt;
      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);
      const mmss = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const isBreak = duration === 5 * 60 || duration === 15 * 60;
      const statusLabel = isRunning
        ? (isBreak ? (t.pomoBadgeBreak || 'Pausa') : (t.pomoBadgeFocus || 'Foco'))
        : (t.pomoBadgePaused || 'Pausado');

      badge.classList.add('visible');
      badge.classList.toggle('is-running', isRunning);
      badge.classList.toggle('is-paused', isPaused);
      badge.classList.toggle('is-break', isRunning && isBreak);

      iconEl.textContent = isRunning ? (isBreak ? '☕' : '🍅') : '⏸';
      textEl.textContent = `${statusLabel} · ${mmss}`;

      if (fillEl) {
        const pct = Math.min(100, Math.max(0, ((duration - remaining) / duration) * 100));
        fillEl.style.width = `${pct.toFixed(1)}%`;
      }
    }

    const inputDeadlineDateTime = document.getElementById('inputDeadlineDateTime');
    const inputDeadlineTitle = document.getElementById('inputDeadlineTitle');
    const btnActivateDeadline = document.getElementById('btnActivateDeadline');
    const btnCancelDeadline = document.getElementById('btnCancelDeadline');
    const deadlineBadge = document.getElementById('deadlineBadge');
    const pomoChassisBadge = document.getElementById('pomoChassisBadge');
    const switchDeadlineSound = document.getElementById('switchDeadlineSound');

    if (deadlineBadge) {
      deadlineBadge.addEventListener('click', (e) => {
        e.stopPropagation();
        openDeadlineModal();
      });
      deadlineBadge.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          openDeadlineModal();
        }
      });
    }

    if (pomoChassisBadge) {
      pomoChassisBadge.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.mode !== 'pomodoro') {
          setDisplayMode('pomodoro');
        } else {
          togglePomodoroRun();
        }
      });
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
      closeDeadlineModal();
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
        closeDeadlineModal();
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
      window.FlipA11y?.saveTrigger('alarm', document.activeElement);
      window.FlipA11y?.announce(`${t.alarmPopupTitle}: ${due.title}`, 'assertive');
      setTimeout(() => document.getElementById('btnSnooze')?.focus(), 0);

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
        window.FlipA11y?.restoreTrigger('alarm', document.getElementById('btnReminders'));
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
        window.FlipA11y?.restoreTrigger('alarm', document.getElementById('btnReminders'));
      });
    }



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

    document.getElementById('weatherBadge').addEventListener('click', (e) => {
      e.stopPropagation();
      fetchWeather();
    });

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

    function getCurrentFocusTaskLabel() {
      const el = document.getElementById('focusInput');
      if (!el) return null;
      const txt = el.value.trim().slice(0, 60);
      return txt || null;
    }

    focusInput.addEventListener('input', () => {
      if (typeof updatePomodoroTaskAndGoalUI === 'function') updatePomodoroTaskAndGoalUI();
    });

    focusInput.addEventListener('change', () => {
      const val = focusInput.value.trim();
      localStorage.setItem('flip_daily_focus', JSON.stringify({ text: val, done: focusCheck.checked }));
      if (typeof updatePomodoroTaskAndGoalUI === 'function') updatePomodoroTaskAndGoalUI();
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
    // IDIOMA & TOOLTIPS
    // =========================================================
    function applyLanguage(lang) {
      const nextLang = (lang === 'en' || lang === 'pt')
        ? lang
        : ((state.lang === 'en' || state.lang === 'pt') ? state.lang : 'pt');
      lang = nextLang;
      state.lang = lang;
      localStorage.setItem('flip_lang', lang);
      const t = i18n[lang] || i18n.pt;

      document.getElementById('btnLangPT').classList.toggle('active', lang === 'pt');
      document.getElementById('btnLangEN').classList.toggle('active', lang === 'en');

      document.getElementById('brandLogoText').textContent = t.brand;
      document.getElementById('settingsTitle').textContent = t.settingsTitle;
      if (document.getElementById('settingsEyebrow')) document.getElementById('settingsEyebrow').textContent = t.settingsEyebrow;
      if (document.getElementById('settingsGroupGeneral')) document.getElementById('settingsGroupGeneral').textContent = t.settingsGroupGeneral;
      if (document.getElementById('settingsGroupDisplay')) document.getElementById('settingsGroupDisplay').textContent = t.settingsGroupDisplay;
      if (document.getElementById('settingsGroupPower')) document.getElementById('settingsGroupPower').textContent = t.settingsGroupPower;
      if (document.getElementById('settingsGroupThemes')) document.getElementById('settingsGroupThemes').textContent = t.settingsGroupThemes;
      if (document.getElementById('settingsFooterStatus')) document.getElementById('settingsFooterStatus').textContent = t.settingsFooterStatus;
      if (document.getElementById('settingsFooterEsc')) document.getElementById('settingsFooterEsc').textContent = t.settingsFooterEsc;
      document.getElementById('languageLabel').textContent = t.languageLabel;
      document.getElementById('formatLabel').textContent = t.formatLabel;
      document.getElementById('secondLabel').textContent = t.secondLabel;
      document.getElementById('dateLabel').textContent = t.dateLabel;
      document.getElementById('weatherLabel').textContent = t.weatherLabel;
      document.getElementById('focusLabel').textContent = t.focusLabel;
      if (document.getElementById('focusRibbonTag')) document.getElementById('focusRibbonTag').textContent = t.focusRibbonTag;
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
      if (document.getElementById('tmplNameBraun')) document.getElementById('tmplNameBraun').textContent = t.tmplBraun;
      if (document.getElementById('tmplNamePaper')) document.getElementById('tmplNamePaper').textContent = t.tmplPaper;
      if (document.getElementById('tmplNameAmber')) document.getElementById('tmplNameAmber').textContent = t.tmplAmber;
      if (document.getElementById('tmplNameNordic')) document.getElementById('tmplNameNordic').textContent = t.tmplNordic;
      if (document.getElementById('tmplNameMatcha')) document.getElementById('tmplNameMatcha').textContent = t.tmplMatcha;
      if (document.getElementById('tmplNameEspresso')) document.getElementById('tmplNameEspresso').textContent = t.tmplEspresso;
      if (document.getElementById('lblSoundMaster')) document.getElementById('lblSoundMaster').textContent = t.soundMasterLabel;
      if (document.getElementById('soundResumeHint')) document.getElementById('soundResumeHint').textContent = t.soundResumeHint;
      if (document.getElementById('presetFocus')) document.getElementById('presetFocus').textContent = t.soundPresetFocus;
      if (document.getElementById('presetRain')) document.getElementById('presetRain').textContent = t.soundPresetRain;
      if (document.getElementById('presetCafe')) document.getElementById('presetCafe').textContent = t.soundPresetCafe;
      if (document.getElementById('presetBeach')) document.getElementById('presetBeach').textContent = t.soundPresetBeach;
      if (document.getElementById('presetFire')) document.getElementById('presetFire').textContent = t.soundPresetFire;

      const elDeadlineTitle = document.getElementById('deadlineModalTitle');
      if (elDeadlineTitle) elDeadlineTitle.textContent = t.deadlineModalTitle;
      const elRemindersTitle = document.getElementById('remindersOnlyModalTitle');
      if (elRemindersTitle) elRemindersTitle.textContent = t.remindersOnlyModalTitle;
      document.getElementById('mapModalTitle').textContent = t.mapModalTitle;
      document.getElementById('soundMixerTitle').textContent = t.soundMixerTitle;
      document.getElementById('deadlineUrgentText').textContent = t.deadlineUrgentText;
      document.getElementById('btnActivateDeadlineText').textContent = t.btnActivateDeadlineText;

      if (document.getElementById('pomoCustomTitle')) document.getElementById('pomoCustomTitle').textContent = t.pomoCustomTitle;
      if (document.getElementById('pomoCustomRange')) document.getElementById('pomoCustomRange').textContent = t.pomoCustomRange;
      if (document.getElementById('pomoCustomLabel')) document.getElementById('pomoCustomLabel').textContent = t.pomoCustomLabel;
      if (document.getElementById('btnPomoQuickEye')) document.getElementById('btnPomoQuickEye').textContent = t.pomoCustomEye;
      if (document.getElementById('btnPomoQuickWalk')) document.getElementById('btnPomoQuickWalk').textContent = t.pomoCustomWalk;
      if (typeof syncPomoCustomSubmitLabel === 'function') syncPomoCustomSubmitLabel();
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
      if (document.getElementById('mobileMoreTitle')) document.getElementById('mobileMoreTitle').textContent = t.moreControlsTitle;
      if (document.getElementById('mobileMoreHint')) document.getElementById('mobileMoreHint').textContent = t.moreCloseHint;
      if (document.getElementById('moreLblWorldClock')) document.getElementById('moreLblWorldClock').textContent = t.moreWorldClock;
      if (document.getElementById('moreLblZen')) document.getElementById('moreLblZen').textContent = t.moreZen;
      if (document.getElementById('moreLblBrightness')) document.getElementById('moreLblBrightness').textContent = t.moreBrightness;
      if (document.getElementById('moreLblWake')) document.getElementById('moreLblWake').textContent = t.moreWake;
      if (document.getElementById('moreLblFullscreen')) document.getElementById('moreLblFullscreen').textContent = t.moreFullscreen;
      if (document.getElementById('moreLblPiP')) document.getElementById('moreLblPiP').textContent = t.morePiP;
      if (document.getElementById('btnHeaderMore')) document.getElementById('btnHeaderMore').setAttribute('aria-label', t.moreControlsTitle);
      if (document.getElementById('statsWeekBars')) document.getElementById('statsWeekBars').setAttribute('aria-label', t.statsWeekAria);
      if (document.getElementById('statsTimelineTitle')) document.getElementById('statsTimelineTitle').textContent = t.statsTimelineTitle;
      if (document.getElementById('btnExportStatsJson')) document.getElementById('btnExportStatsJson').textContent = t.statsExportJson;
      if (document.getElementById('btnImportStatsJson')) document.getElementById('btnImportStatsJson').textContent = t.statsImportJson;
      if (document.getElementById('btnImportMerge')) document.getElementById('btnImportMerge').textContent = t.statsImportMerge;
      if (document.getElementById('btnImportReplace')) document.getElementById('btnImportReplace').textContent = t.statsImportReplace;
      if (document.getElementById('btnImportCancel')) document.getElementById('btnImportCancel').textContent = t.statsImportCancel;
      if (document.getElementById('statsGoalTitle')) document.getElementById('statsGoalTitle').textContent = t.statsGoalTitle;
      if (document.getElementById('btnGoalDec')) document.getElementById('btnGoalDec').setAttribute('aria-label', t.statsGoalDecAria);
      if (document.getElementById('btnGoalInc')) document.getElementById('btnGoalInc').setAttribute('aria-label', t.statsGoalIncAria);
      if (document.getElementById('inputDailyGoal')) document.getElementById('inputDailyGoal').setAttribute('aria-label', t.statsGoalInputAria);
      if (document.getElementById('settingsGroupShortcuts')) document.getElementById('settingsGroupShortcuts').textContent = t.settingsGroupShortcuts;
      if (document.getElementById('shortcutModes')) document.getElementById('shortcutModes').textContent = t.shortcutModes;
      if (document.getElementById('shortcutSpace')) document.getElementById('shortcutSpace').textContent = t.shortcutSpace;
      if (document.getElementById('shortcutReset')) document.getElementById('shortcutReset').textContent = t.shortcutReset;
      if (document.getElementById('shortcutExtend')) document.getElementById('shortcutExtend').textContent = t.shortcutExtend;
      if (document.getElementById('shortcutZen')) document.getElementById('shortcutZen').textContent = t.shortcutZen;
      if (document.getElementById('shortcutMute')) document.getElementById('shortcutMute').textContent = t.shortcutMute;
      if (document.getElementById('shortcutMixer')) document.getElementById('shortcutMixer').textContent = t.shortcutMixer;
      if (document.getElementById('shortcutScenes')) document.getElementById('shortcutScenes').textContent = t.shortcutScenes;
      if (document.getElementById('shortcutStats')) document.getElementById('shortcutStats').textContent = t.shortcutStats;
      if (document.getElementById('shortcutFs')) document.getElementById('shortcutFs').textContent = t.shortcutFs;
      if (document.getElementById('btnExportStatsCsv')) document.getElementById('btnExportStatsCsv').textContent = t.statsExportCsv;
      if (document.getElementById('btnClearStats') && !(typeof clearStatsArmed !== 'undefined' && clearStatsArmed)) {
        document.getElementById('btnClearStats').textContent = t.statsClearAll;
      }
      if (typeof updatePomodoroTaskAndGoalUI === 'function') updatePomodoroTaskAndGoalUI();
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
        if (typeof hasOpenOverlay === 'function' && hasOpenOverlay()) return;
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
      el.addEventListener('click', () => appTooltip.classList.remove('show'));
    });

    // Settings drawer
    const btnSettings = document.getElementById('btnSettings');
    const settingsDrawer = document.getElementById('settingsDrawer');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const btnCloseDrawer = document.getElementById('btnCloseDrawer');

    function openSettings() {
      window.FlipA11y?.saveTrigger('settings', document.activeElement);
      settingsDrawer.classList.add('open');
      drawerBackdrop.classList.add('active');
      window.FlipA11y?.syncAriaStates();
      setTimeout(() => btnCloseDrawer?.focus(), 0);
    }
    function closeSettings(returnFocus = false) {
      settingsDrawer.classList.remove('open');
      drawerBackdrop.classList.remove('active');
      window.FlipA11y?.syncAriaStates();
      if (returnFocus) {
        window.FlipA11y?.restoreTrigger('settings', btnSettings);
      }
    }
    btnSettings.addEventListener('click', openSettings);
    btnCloseDrawer.addEventListener('click', () => closeSettings(true));
    drawerBackdrop.addEventListener('click', () => closeSettings(false));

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
      const fixedMins = new Set([25, 50, 15, 5]);
      document.querySelectorAll('#pomodoroControlsWrap .pomo-pill[data-mins]').forEach(pill => {
        pill.classList.toggle('active', parseInt(pill.dataset.mins, 10) === curMins);
      });
      const btnCustom = document.getElementById('btnPomoCustom');
      const btnCustomText = document.getElementById('pomoCustomBtnText');
      if (btnCustom && btnCustomText) {
        const isCustom = !fixedMins.has(curMins);
        btnCustom.classList.toggle('active', isCustom);
        btnCustomText.textContent = isCustom
          ? `⏱ ${curMins} min`
          : ((i18n[state.lang] || i18n.pt).pomoCustomBtn || '⏱ + Custom');
      }
      if (typeof updatePomodoroChassisBadge === 'function') updatePomodoroChassisBadge();
      if (typeof updatePomodoroTaskAndGoalUI === 'function') updatePomodoroTaskAndGoalUI();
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
        window.FlipA11y?.announce((i18n[state.lang] || i18n.pt).a11yPomoStarted || 'Pomodoro iniciado');
      } else {
        state.pomodoro.accumulatedSec = computeCurrentFocusedSec(state.pomodoro, nowMs);
        state.pomodoro.runStartedAt = null;
        state.pomodoro.remaining = Math.max(0, Math.ceil((state.pomodoro.endTime - nowMs) / 1000));
        state.pomodoro.isRunning = false;
        state.pomodoro.endTime = null;
        showToast(state.lang === 'pt' ? '⏸ Pomodoro Pausado' : '⏸ Pomodoro Paused');
        window.FlipA11y?.announce((i18n[state.lang] || i18n.pt).a11yPomoPaused || 'Pomodoro pausado');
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
        durationSec: pomo.duration || focusedSec,
        taskLabel: typeof getCurrentFocusTaskLabel === 'function' ? getCurrentFocusTaskLabel() : null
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
      window.FlipA11y?.announce((i18n[state.lang] || i18n.pt).a11yPomoReset || 'Pomodoro reiniciado');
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

    document.querySelectorAll('#pomodoroControlsWrap .pomo-pill[data-mins]').forEach(pill => {
      pill.addEventListener('click', () => {
        if (typeof closePomoCustomPopover === 'function') closePomoCustomPopover(false);
        setPomodoroDuration(parseInt(pill.dataset.mins, 10));
      });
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
      const btnBr = document.getElementById('btnBrightness');
      btnBr.classList.toggle('active', state.isDimmed);
      btnBr.setAttribute('aria-pressed', String(state.isDimmed));
    });

    // Templates
    function selectThemeItem(item) {
      if (!item) return;
      state.theme = item.dataset.theme;
      document.body.setAttribute('data-theme', state.theme);
      localStorage.setItem('flip_theme', state.theme);
      document.querySelectorAll('.template-item').forEach(i => {
        const isCurrent = i === item;
        i.classList.toggle('active', isCurrent);
        i.setAttribute('aria-pressed', String(isCurrent));
      });
      const themeName = item.querySelector('.template-name')?.textContent || state.theme;
      showToast(`Tema: ${themeName}`);
      const tA11y = i18n[state.lang] || i18n.pt;
      window.FlipA11y?.announce(`${tA11y.a11yThemeChanged || 'Tema alterado para'} ${themeName}`);
    }
    document.querySelectorAll('.template-item').forEach(item => {
      item.addEventListener('click', () => selectThemeItem(item));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectThemeItem(item);
        }
      });
    });

    // Modais dedicados: Deadline e Lembretes / Alarmes
    const btnRemindersEl = document.getElementById('btnReminders');
    const btnCloseRemindersEl = document.getElementById('btnCloseReminders');
    const btnCloseDeadlineEl = document.getElementById('btnCloseDeadline');
    const deadlineOverlayEl = document.getElementById('deadlineOverlay');
    const remindersOverlayEl = document.getElementById('remindersOverlay');

    if (btnRemindersEl) btnRemindersEl.addEventListener('click', openRemindersModal);
    if (btnCloseRemindersEl) btnCloseRemindersEl.addEventListener('click', () => closeRemindersModal(true));
    if (btnCloseDeadlineEl) btnCloseDeadlineEl.addEventListener('click', () => closeDeadlineModal(true));
    if (deadlineOverlayEl) {
      deadlineOverlayEl.addEventListener('click', (e) => {
        if (e.target === deadlineOverlayEl) closeDeadlineModal(false);
      });
    }
    if (remindersOverlayEl) {
      remindersOverlayEl.addEventListener('click', (e) => {
        if (e.target === remindersOverlayEl) closeRemindersModal(false);
      });
    }

    // Popover "+ Custom" do Pomodoro (1–99 min + atalhos 20m Visão e 45m Caminhada)
    const btnPomoCustom = document.getElementById('btnPomoCustom');
    const pomoCustomPopover = document.getElementById('pomoCustomPopover');
    const inputPomoCustomMins = document.getElementById('inputPomoCustomMins');
    const btnPomoStepMinus = document.getElementById('btnPomoStepMinus');
    const btnPomoStepPlus = document.getElementById('btnPomoStepPlus');
    const btnStartPomoCustom = document.getElementById('btnStartPomoCustom');
    const btnStartPomoCustomText = document.getElementById('btnStartPomoCustomText');

    function clampPomoCustomMins(val) {
      const n = parseInt(val, 10);
      if (Number.isNaN(n)) return 1;
      return Math.min(99, Math.max(1, n));
    }

    function syncPomoCustomSubmitLabel() {
      if (!btnStartPomoCustomText || !inputPomoCustomMins) return;
      const t = i18n[state.lang] || i18n.pt;
      const mins = clampPomoCustomMins(inputPomoCustomMins.value);
      btnStartPomoCustomText.textContent = `▶ ${t.pomoCustomStart || 'Iniciar'} ${mins} min`;
    }

    function positionPomoCustomPopover() {
      if (!pomoCustomPopover || !btnPomoCustom) return;
      if (window.matchMedia('(max-width: 620px), (max-height: 500px) and (orientation: landscape)').matches) {
        pomoCustomPopover.style.top = '';
        pomoCustomPopover.style.left = '';
        pomoCustomPopover.removeAttribute('data-placement');
        return;
      }
      const btnRect = btnPomoCustom.getBoundingClientRect();
      const popW = pomoCustomPopover.offsetWidth || 268;
      const popH = pomoCustomPopover.offsetHeight || 200;
      const dockEl = document.getElementById('bottomDock');
      const dockTop = dockEl ? dockEl.getBoundingClientRect().top : window.innerHeight - 72;
      const margin = 12;

      let left = 0;
      let top = 0;
      let placement = 'top';

      // Preferência desktop: abrir à direita do chip "+ Custom" (evita cobrir chassi e botões)
      if (btnRect.right + margin + popW <= window.innerWidth - margin) {
        placement = 'right';
        left = btnRect.right + margin;
        top = Math.min(dockTop - popH - margin, Math.max(margin, btnRect.bottom - popH + 6));
      } else if (btnRect.bottom + margin + popH <= dockTop - margin) {
        placement = 'bottom';
        left = Math.min(window.innerWidth - popW - margin, Math.max(margin, btnRect.right - popW));
        top = btnRect.bottom + margin;
      } else {
        placement = 'top';
        left = Math.min(window.innerWidth - popW - margin, Math.max(margin, btnRect.right - popW));
        top = Math.max(margin, btnRect.top - popH - margin);
      }

      pomoCustomPopover.setAttribute('data-placement', placement);
      pomoCustomPopover.style.left = `${Math.round(left)}px`;
      pomoCustomPopover.style.top = `${Math.round(top)}px`;
    }

    function closePomoCustomPopover(returnFocus = false) {
      if (!pomoCustomPopover) return;
      pomoCustomPopover.classList.remove('open');
      if (btnPomoCustom) {
        btnPomoCustom.classList.remove('is-open');
        btnPomoCustom.setAttribute('aria-expanded', 'false');
      }
      if (typeof syncPopoverOpenClass === 'function') syncPopoverOpenClass();
      if (returnFocus && btnPomoCustom) btnPomoCustom.focus();
    }

    function startCustomPomodoroMins(mins) {
      const safe = parseInt(mins, 10);
      if (Number.isNaN(safe) || safe < 1) return;
      if (safe > 99) {
        showToast((i18n[state.lang] || i18n.pt).timerMaxWarning);
        return;
      }
      setPomodoroDuration(safe);
      togglePomodoroRun();
      closePomoCustomPopover(false);
      setDisplayMode('pomodoro');
    }

    if (btnPomoCustom && pomoCustomPopover) {
      btnPomoCustom.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !pomoCustomPopover.classList.contains('open');
        if (willOpen) {
          closeAllPopoversAndSheets();
          const curMins = Math.round((state.pomodoro ? state.pomodoro.duration : 1500) / 60);
          if (inputPomoCustomMins && ![25, 50, 15, 5].includes(curMins)) {
            inputPomoCustomMins.value = String(clampPomoCustomMins(curMins));
          }
          syncPomoCustomSubmitLabel();
        }
        pomoCustomPopover.classList.toggle('open', willOpen);
        btnPomoCustom.classList.toggle('is-open', willOpen);
        btnPomoCustom.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen) positionPomoCustomPopover();
        if (typeof syncPopoverOpenClass === 'function') syncPopoverOpenClass();
        if (willOpen && inputPomoCustomMins) {
          setTimeout(() => { inputPomoCustomMins.focus(); inputPomoCustomMins.select(); }, 40);
        }
      });

      window.addEventListener('resize', () => {
        if (pomoCustomPopover.classList.contains('open')) positionPomoCustomPopover();
      }, { passive: true });

      pomoCustomPopover.addEventListener('click', (e) => e.stopPropagation());

      if (btnPomoStepMinus && inputPomoCustomMins) {
        btnPomoStepMinus.addEventListener('click', () => {
          inputPomoCustomMins.value = String(clampPomoCustomMins((parseInt(inputPomoCustomMins.value, 10) || 1) - 1));
          syncPomoCustomSubmitLabel();
        });
      }
      if (btnPomoStepPlus && inputPomoCustomMins) {
        btnPomoStepPlus.addEventListener('click', () => {
          inputPomoCustomMins.value = String(clampPomoCustomMins((parseInt(inputPomoCustomMins.value, 10) || 1) + 1));
          syncPomoCustomSubmitLabel();
        });
      }
      if (inputPomoCustomMins) {
        inputPomoCustomMins.addEventListener('input', syncPomoCustomSubmitLabel);
        inputPomoCustomMins.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            startCustomPomodoroMins(inputPomoCustomMins.value);
          }
        });
      }
      if (btnStartPomoCustom && inputPomoCustomMins) {
        btnStartPomoCustom.addEventListener('click', () => startCustomPomodoroMins(inputPomoCustomMins.value));
      }
      pomoCustomPopover.querySelectorAll('.pomo-quick-btn[data-custom-mins]').forEach((btn) => {
        btn.addEventListener('click', () => startCustomPomodoroMins(btn.dataset.customMins));
      });

      document.addEventListener('click', (e) => {
        if (pomoCustomPopover.classList.contains('open') &&
            !pomoCustomPopover.contains(e.target) &&
            e.target !== btnPomoCustom &&
            !btnPomoCustom.contains(e.target)) {
          closePomoCustomPopover(false);
        }
      });

      syncPomoCustomSubmitLabel();
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (pomoCustomPopover?.classList.contains('open')) {
        closePomoCustomPopover(true);
      } else if (deadlineOverlayEl?.classList.contains('active')) {
        closeDeadlineModal(false);
      } else if (remindersOverlayEl?.classList.contains('active')) {
        closeRemindersModal(true);
      }
    });

    // Menu "Mais controles" (Bottom Sheet mobile — delega cliques aos botões originais)
    const btnHeaderMore = document.getElementById('btnHeaderMore');
    const mobileMoreSheet = document.getElementById('mobileMoreSheet');
    const mobileSheetBackdrop = document.getElementById('mobileSheetBackdrop');
    const moreStatusDot = document.getElementById('moreStatusDot');
    const mqMobileLandscape = window.matchMedia('(max-height: 500px) and (orientation: landscape)');
    const mqMobileNarrow = window.matchMedia('(max-width: 620px)');

    function isMobilePortrait() {
      return mqMobileNarrow.matches && !mqMobileLandscape.matches;
    }

    function isMobileCompact() {
      return mqMobileNarrow.matches || mqMobileLandscape.matches;
    }

    function syncMobileMoreTiles() {
      const wakeActive = state.wakeLockMode && state.wakeLockMode !== 'off';
      const dimActive = Boolean(state.isDimmed);
      const zenActive = Boolean(state.isZenMode);
      const fsActive = Boolean(document.fullscreenElement);
      document.getElementById('moreTileWake')?.classList.toggle('active', wakeActive);
      document.getElementById('moreTileBrightness')?.classList.toggle('active', dimActive);
      document.getElementById('moreTileZen')?.classList.toggle('active', zenActive);
      document.getElementById('moreTileFullscreen')?.classList.toggle('active', fsActive);
      if (moreStatusDot) {
        moreStatusDot.classList.toggle('show', wakeActive || dimActive || zenActive);
      }
    }

    function closeMobileMoreSheet(returnFocus = false) {
      if (!mobileMoreSheet) return;
      mobileMoreSheet.classList.remove('open');
      if (btnHeaderMore) btnHeaderMore.setAttribute('aria-expanded', 'false');
      syncPopoverOpenClass();
      if (returnFocus && btnHeaderMore) btnHeaderMore.focus();
    }

    function closeAllPopoversAndSheets() {
      soundPopover?.classList.remove('open');
      eyePopover?.classList.remove('open');
      closeWakePopover(false);
      if (typeof closeScenesPopover === 'function') closeScenesPopover(false);
      if (typeof closePomoCustomPopover === 'function') closePomoCustomPopover(false);
      closeMobileMoreSheet(false);
      syncPopoverOpenClass();
    }

    if (btnHeaderMore && mobileMoreSheet) {
      btnHeaderMore.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !mobileMoreSheet.classList.contains('open');
        if (willOpen) {
          soundPopover?.classList.remove('open');
          eyePopover?.classList.remove('open');
          closeWakePopover(false);
          if (typeof closeScenesPopover === 'function') closeScenesPopover(false);
          syncMobileMoreTiles();
        }
        mobileMoreSheet.classList.toggle('open', willOpen);
        btnHeaderMore.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        syncPopoverOpenClass();
      });

      mobileMoreSheet.querySelectorAll('.mobile-more-tile').forEach((tile) => {
        tile.addEventListener('click', (e) => {
          e.stopPropagation();
          const targetId = tile.getAttribute('data-proxy-btn');
          closeMobileMoreSheet(false);
          const targetBtn = targetId ? document.getElementById(targetId) : null;
          if (targetBtn) {
            setTimeout(() => {
              targetBtn.click();
              syncMobileMoreTiles();
            }, 0);
          }
        });
      });

      document.addEventListener('click', (e) => {
        if (mobileMoreSheet.classList.contains('open') &&
            !mobileMoreSheet.contains(e.target) &&
            e.target !== btnHeaderMore &&
            !btnHeaderMore.contains(e.target)) {
          closeMobileMoreSheet(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMoreSheet.classList.contains('open')) {
          closeMobileMoreSheet(true);
        }
      });
    }

    if (mobileSheetBackdrop) {
      mobileSheetBackdrop.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllPopoversAndSheets();
      });
    }

    // Gestos mobile 1: arrastar Bottom Sheet para fechar (drag-to-dismiss)
    function enableBottomSheetSwipeClose(sheetEl, onClose) {
      if (!sheetEl || typeof onClose !== 'function') return;
      let startY = 0;
      let startX = 0;
      let startTime = 0;
      let lastDy = 0;
      let dragging = false;
      let eligible = false;

      sheetEl.addEventListener('touchstart', (e) => {
        if (!isMobileCompact() || !sheetEl.classList.contains('open') || e.touches.length !== 1) {
          eligible = false;
          return;
        }
        const target = e.target;
        if (target && typeof target.closest === 'function' && target.closest('input[type="range"], select')) {
          eligible = false;
          return;
        }
        const touch = e.touches[0];
        const rect = sheetEl.getBoundingClientRect();
        const inHandleZone = (touch.clientY - rect.top) <= 52;
        if (!inHandleZone && sheetEl.scrollTop > 0) {
          eligible = false;
          return;
        }
        eligible = true;
        dragging = false;
        startY = touch.clientY;
        startX = touch.clientX;
        startTime = Date.now();
        lastDy = 0;
      }, { passive: true });

      sheetEl.addEventListener('touchmove', (e) => {
        if (!eligible || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const dy = touch.clientY - startY;
        const dx = touch.clientX - startX;

        if (!dragging) {
          if (dy <= 6) return;
          if (Math.abs(dx) > Math.abs(dy) * 0.9) {
            eligible = false;
            return;
          }
          dragging = true;
          sheetEl.classList.add('is-dragging');
          if (mobileSheetBackdrop) mobileSheetBackdrop.classList.add('is-dragging');
        }

        const clampedDy = Math.max(0, dy);
        lastDy = clampedDy;
        sheetEl.style.setProperty('transform', `translateY(${clampedDy}px)`, 'important');
        if (mobileSheetBackdrop) {
          const h = Math.max(180, sheetEl.offsetHeight || 260);
          const ratio = Math.max(0, 1 - clampedDy / (h * 1.2));
          mobileSheetBackdrop.style.opacity = ratio.toFixed(2);
        }
        if (e.cancelable) e.preventDefault();
      }, { passive: false });

      function finishDrag() {
        if (!eligible) return;
        const wasDragging = dragging;
        eligible = false;
        dragging = false;
        sheetEl.classList.remove('is-dragging');
        sheetEl.style.removeProperty('transform');
        if (mobileSheetBackdrop) {
          mobileSheetBackdrop.classList.remove('is-dragging');
          mobileSheetBackdrop.style.opacity = '';
        }
        if (!wasDragging) return;
        const elapsed = Math.max(1, Date.now() - startTime);
        const velocity = lastDy / elapsed;
        const threshold = Math.min(110, Math.max(64, (sheetEl.offsetHeight || 240) * 0.28));
        if (lastDy >= threshold || (lastDy > 48 && velocity > 0.45)) {
          onClose();
        }
        lastDy = 0;
      }

      sheetEl.addEventListener('touchend', finishDrag, { passive: true });
      sheetEl.addEventListener('touchcancel', finishDrag, { passive: true });
    }

    enableBottomSheetSwipeClose(soundPopover, () => {
      soundPopover?.classList.remove('open');
      syncPopoverOpenClass();
    });
    enableBottomSheetSwipeClose(eyePopover, () => {
      eyePopover?.classList.remove('open');
      syncPopoverOpenClass();
    });
    enableBottomSheetSwipeClose(wakePopover, () => closeWakePopover(false));
    enableBottomSheetSwipeClose(document.getElementById('scenesPopover'), () => {
      if (typeof closeScenesPopover === 'function') closeScenesPopover(false);
    });
    enableBottomSheetSwipeClose(pomoCustomPopover, () => {
      if (typeof closePomoCustomPopover === 'function') closePomoCustomPopover(false);
    });
    enableBottomSheetSwipeClose(mobileMoreSheet, () => closeMobileMoreSheet(false));

    // Gestos mobile 2: swipe horizontal entre modos (Relógio ↔ Pomodoro ↔ Deadline)
    (function initMobileModeSwipe() {
      const swipeArea = document.querySelector('.clock-container');
      if (!swipeArea) return;
      const modeOrder = ['clock', 'pomodoro', 'deadline'];
      let startX = 0;
      let startY = 0;
      let startTime = 0;
      let tracking = false;

      swipeArea.addEventListener('touchstart', (e) => {
        if (!isMobileCompact() || hasOpenOverlay() || e.touches.length !== 1) {
          tracking = false;
          return;
        }
        const t = e.target;
        if (t && typeof t.closest === 'function' &&
            t.closest('button, input, textarea, select, a, .bottom-dock, .header-bar, .settings-drawer, .modal-overlay, .map-modal-overlay, .pomo-custom-popover, .scenes-popover, .sound-popover, .eye-popover, .wake-popover, .mobile-more-sheet')) {
          tracking = false;
          return;
        }
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = Date.now();
        tracking = true;
      }, { passive: true });

      swipeArea.addEventListener('touchend', (e) => {
        if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
        tracking = false;
        if (!isMobileCompact() || hasOpenOverlay()) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        const elapsed = Date.now() - startTime;
        if (elapsed > 650 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;

        const curIdx = modeOrder.indexOf(state.mode);
        if (curIdx < 0) return;
        const nextIdx = dx < 0
          ? Math.min(modeOrder.length - 1, curIdx + 1)
          : Math.max(0, curIdx - 1);
        if (nextIdx === curIdx) return;

        const nextMode = modeOrder[nextIdx];
        setDisplayMode(nextMode);
        const cd = getClockDom().clockDisplay;
        if (cd) {
          const animCls = dx < 0 ? 'swipe-next' : 'swipe-prev';
          cd.classList.remove('swipe-next', 'swipe-prev');
          void cd.offsetWidth;
          cd.classList.add(animCls);
          setTimeout(() => cd.classList.remove(animCls), 240);
        }
      }, { passive: true });

      swipeArea.addEventListener('touchcancel', () => { tracking = false; }, { passive: true });
    })();

    ['btnSoundMixer', 'btnScenes', 'btnReminders', 'btnSettings'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => {
        if (mobileMoreSheet?.classList.contains('open')) closeMobileMoreSheet(false);
      });
    });

    // Auto-hide após 3.5s (no mobile: automático apenas em Paisagem; em Retrato fica visível até toque)
    let idleTimer = null;
    function hasOpenOverlay() {
      return (
        settingsDrawer.classList.contains('open') ||
        document.getElementById('deadlineOverlay')?.classList.contains('active') ||
        document.getElementById('remindersOverlay')?.classList.contains('active') ||
        mapModalOverlay.classList.contains('active') ||
        document.getElementById('statsModalOverlay')?.classList.contains('active') ||
        soundPopover.classList.contains('open') ||
        eyePopover?.classList.contains('open') ||
        wakePopover?.classList.contains('open') ||
        document.getElementById('scenesPopover')?.classList.contains('open') ||
        document.getElementById('pomoCustomPopover')?.classList.contains('open') ||
        mobileMoreSheet?.classList.contains('open')
      );
    }

    function resetIdleTimer() {
      document.body.classList.remove('idle');
      clearTimeout(idleTimer);
      if (isMobilePortrait()) return;
      if (!hasOpenOverlay()) {
        idleTimer = setTimeout(() => document.body.classList.add('idle'), 3500);
      }
    }

    ['mousemove', 'mousedown', 'keydown'].forEach(evt => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    window.addEventListener('orientationchange', () => {
      resetIdleTimer();
      syncMobileMoreTiles();
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (isMobilePortrait()) {
        clearTimeout(idleTimer);
      }
    }, { passive: true });

    // No celular, tocar em área livre alterna mostrar/ocultar header e dock
    document.addEventListener('click', (e) => {
      if (!isMobileCompact() || hasOpenOverlay()) return;
      if (e.target.closest('button, input, select, textarea, label, a, .header-bar, .bottom-dock, .sound-popover, .eye-popover, .wake-popover, .scenes-popover, .mobile-more-sheet, .settings-drawer, .modal-card, .map-modal-card, .stats-modal-card, .alarm-popup-card, .pomodoro-controls-wrap, .world-clock-chip, .deadline-badge, .weather-badge')) {
        return;
      }
      if (document.body.classList.contains('idle')) {
        resetIdleTimer();
      } else {
        clearTimeout(idleTimer);
        document.body.classList.add('idle');
      }
    });

    resetIdleTimer();

    let toastTimer = null;
    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
    }



    // Inicialização (após todos os módulos clássicos carregarem)
    document.addEventListener('DOMContentLoaded', () => {
      applyLanguage(state.lang);
      updateFormatButtons();
      setDisplayMode(state.mode);
      initScenes();
      initFocusStats();
      fetchWeather();
      syncVisibilityUI();
      syncMobileMoreTiles();
      syncDeadlineModalUI();
      renderAlarmsList();
      updateReminderDot();
      updateDeadlineBadge(new Date());
      updatePomodoroChassisBadge();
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
      window.FlipA11y?.syncAriaStates();
    });

    // =========================================================
    // ACESSIBILIDADE v20 — HELPERS, FOCUS-TRAP & ESCAPE GLOBAL
    // =========================================================
    (function initFlipA11y() {
      const savedTriggers = new Map();
      const FOCUSABLE_SEL = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

      function getFocusable(container) {
        if (!container) return [];
        return Array.from(container.querySelectorAll(FOCUSABLE_SEL)).filter((el) => {
          if (el.getAttribute('aria-hidden') === 'true') return false;
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          return el.offsetParent !== null || style.position === 'fixed';
        });
      }

      function trapFocus(container, event) {
        if (!container || event.key !== 'Tab') return false;
        const list = getFocusable(container);
        if (list.length === 0) {
          event.preventDefault();
          return true;
        }
        const first = list[0];
        const last = list[list.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (!container.contains(active) || active === first) {
            event.preventDefault();
            last.focus();
            return true;
          }
        } else if (!container.contains(active) || active === last) {
          event.preventDefault();
          first.focus();
          return true;
        }
        return false;
      }

      function announce(message, politeness = 'polite') {
        if (!message) return;
        const id = politeness === 'assertive' ? 'a11yLiveAssertive' : 'a11yLivePolite';
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = '';
        requestAnimationFrame(() => {
          el.textContent = message;
        });
      }

      function saveTrigger(key, el) {
        if (key && el && el !== document.body && el !== document.documentElement && typeof el.focus === 'function') {
          savedTriggers.set(key, el);
        }
      }

      function restoreTrigger(key, fallbackEl) {
        const el = savedTriggers.get(key) || fallbackEl;
        savedTriggers.delete(key);
        if (el && typeof el.focus === 'function' && document.contains(el)) {
          el.focus();
        }
      }

      function syncAriaStates() {
        const pairs = [
          ['btnSoundMixer', 'soundPopover', 'open'],
          ['btnEyeVisibility', 'eyePopover', 'open'],
          ['btnHeaderWakeLock', 'wakePopover', 'open'],
          ['btnScenes', 'scenesPopover', 'open'],
          ['btnPomoCustom', 'pomoCustomPopover', 'open'],
          ['btnHeaderMore', 'mobileMoreSheet', 'open'],
          ['btnSettings', 'settingsDrawer', 'open'],
          ['btnReminders', 'remindersOverlay', 'active'],
          ['btnWorldClock', 'mapModalOverlay', 'active'],
          ['btnPomodoroStats', 'statsModalOverlay', 'active']
        ];
        for (const [btnId, targetId, cls] of pairs) {
          const btn = document.getElementById(btnId);
          const target = document.getElementById(targetId);
          if (btn && target) {
            const isOpen = target.classList.contains(cls);
            btn.setAttribute('aria-expanded', String(isOpen));
            if (isOpen) {
              document.getElementById('appTooltip')?.classList.remove('show');
            }
          }
        }
        const btnZen = document.getElementById('btnToggleZenMode');
        if (btnZen) btnZen.setAttribute('aria-pressed', String(Boolean(state.isZenMode)));
        const btnBr = document.getElementById('btnBrightness');
        if (btnBr) btnBr.setAttribute('aria-pressed', String(Boolean(state.isDimmed)));
        document.querySelectorAll('.template-item').forEach((item) => {
          item.setAttribute('aria-pressed', String(item.dataset.theme === state.theme));
        });
      }

      function getTopActiveSurface() {
        const order = [
          { id: 'alarmPopupOverlay', cls: 'active', close: null },
          { id: 'deadlineOverlay', cls: 'active', close: () => closeDeadlineModal(true) },
          { id: 'remindersOverlay', cls: 'active', close: () => closeRemindersModal(true) },
          { id: 'statsModalOverlay', cls: 'active', close: () => { if (typeof closeStatsModal === 'function') closeStatsModal(); } },
          { id: 'mapModalOverlay', cls: 'active', close: () => { if (typeof closeWorldClockModal === 'function') closeWorldClockModal(true); } },
          { id: 'settingsDrawer', cls: 'open', close: () => closeSettings(true) },
          { id: 'pomoCustomPopover', cls: 'open', close: null },
          { id: 'mobileMoreSheet', cls: 'open', close: null },
          { id: 'scenesPopover', cls: 'open', close: null },
          { id: 'wakePopover', cls: 'open', close: null },
          { id: 'eyePopover', cls: 'open', close: () => {
            document.getElementById('eyePopover')?.classList.remove('open');
            if (typeof syncPopoverOpenClass === 'function') syncPopoverOpenClass();
            document.getElementById('btnEyeVisibility')?.focus();
          }},
          { id: 'soundPopover', cls: 'open', close: () => {
            document.getElementById('soundPopover')?.classList.remove('open');
            if (typeof syncPopoverOpenClass === 'function') syncPopoverOpenClass();
            document.getElementById('btnSoundMixer')?.focus();
          }}
        ];
        for (const item of order) {
          const el = document.getElementById(item.id);
          if (el && el.classList.contains(item.cls)) {
            return { el, close: item.close };
          }
        }
        return null;
      }

      document.addEventListener('keydown', (e) => {
        const top = getTopActiveSurface();
        if (!top) return;
        if (e.key === 'Tab') {
          trapFocus(top.el, e);
        } else if (e.key === 'Escape' && typeof top.close === 'function') {
          e.preventDefault();
          e.stopPropagation();
          top.close();
        }
      });

      window.FlipA11y = {
        announce,
        getFocusable,
        trapFocus,
        saveTrigger,
        restoreTrigger,
        syncAriaStates
      };
    })();
