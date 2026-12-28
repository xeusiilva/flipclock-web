/* Flip Clock Online — Estatísticas privadas offline (flip_focus_stats) */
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
      window.FlipA11y?.syncAriaStates();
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
      window.FlipA11y?.syncAriaStates();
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
