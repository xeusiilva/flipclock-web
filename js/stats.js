/* Flip Clock Online — Estatísticas privadas offline (flip_focus_stats) */
    // =========================================================
    // ONDA C — TIMELINE & ESTATÍSTICAS PRIVADAS OFFLINE (flip_focus_stats)
    // =========================================================
    const STATS_STORAGE_KEY = 'flip_focus_stats';
    const STATS_SCHEMA_VERSION = 2;
    const STATS_DEFAULT_GOAL_MINS = 120;
    const STATS_GOAL_MIN = 15;
    const STATS_GOAL_MAX = 720;
    const STATS_TASK_MAX_LEN = 60;
    const BACKUP_MAX_BYTES = 2 * 1024 * 1024;
    const STATS_SESSION_MAX = 200;
    const STATS_SESSION_DAYS = 30;
    const STATS_DAILY_DAYS = 90;
    const STATS_MIN_INTERRUPTED_SEC = 300;
    const STATS_TIMELINE_VISIBLE_MAX = 30;
    const STATS_DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

    let focusStatsStore = {
      schemaVersion: STATS_SCHEMA_VERSION,
      dailyGoalMins: STATS_DEFAULT_GOAL_MINS,
      sessions: [],
      daily: {}
    };
    let lastStatsTriggerEl = null;
    let clearStatsArmed = false;
    let clearStatsTimer = null;
    let pendingBackupImport = null;

    function sanitizeTaskLabel(raw) {
      if (typeof raw !== 'string') return null;
      const clean = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, STATS_TASK_MAX_LEN);
      return clean || null;
    }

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
        dailyGoalMins: clampStatsInt(store.dailyGoalMins, STATS_GOAL_MIN, STATS_GOAL_MAX, STATS_DEFAULT_GOAL_MINS),
        sessions: prunedSessions,
        daily: prunedDaily
      };
    }

    function sanitizeFocusStats(raw, nowMs = Date.now()) {
      const empty = {
        schemaVersion: STATS_SCHEMA_VERSION,
        dailyGoalMins: STATS_DEFAULT_GOAL_MINS,
        sessions: [],
        daily: {}
      };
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
          const taskLabel = sanitizeTaskLabel(item.taskLabel);
          sessions.push({
            id,
            dayKey,
            startedAt: Math.round(startedAt),
            endedAt: Math.round(endedAt),
            durationSec,
            focusedSec,
            status,
            sceneId,
            taskLabel
          });
        });
      }

      const daily = (raw.daily && typeof raw.daily === 'object' && !Array.isArray(raw.daily)) ? raw.daily : {};
      const dailyGoalMins = clampStatsInt(raw.dailyGoalMins, STATS_GOAL_MIN, STATS_GOAL_MAX, STATS_DEFAULT_GOAL_MINS);
      return pruneFocusStats({ schemaVersion: STATS_SCHEMA_VERSION, dailyGoalMins, sessions, daily }, nowMs);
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
      const taskLabel = sanitizeTaskLabel(
        meta && meta.taskLabel !== undefined
          ? meta.taskLabel
          : (typeof getCurrentFocusTaskLabel === 'function' ? getCurrentFocusTaskLabel() : null)
      );

      focusStatsStore.sessions.unshift({
        id,
        dayKey,
        startedAt,
        endedAt,
        durationSec,
        focusedSec,
        status,
        sceneId: activeSceneId,
        taskLabel
      });

      const prevAgg = focusStatsStore.daily[dayKey] || { focusedSec: 0, completed: 0, interrupted: 0 };
      focusStatsStore.daily[dayKey] = {
        focusedSec: prevAgg.focusedSec + focusedSec,
        completed: prevAgg.completed + (status === 'completed' ? 1 : 0),
        interrupted: prevAgg.interrupted + (status === 'interrupted' ? 1 : 0)
      };

      saveFocusStats(focusStatsStore);
      updatePomodoroTaskAndGoalUI();

      if (document.getElementById('statsModalOverlay')?.classList.contains('active')) {
        renderStatsModal();
      }
      return true;
    }

    function setDailyGoalMins(rawMins) {
      const next = clampStatsInt(rawMins, STATS_GOAL_MIN, STATS_GOAL_MAX, STATS_DEFAULT_GOAL_MINS);
      focusStatsStore.dailyGoalMins = next;
      saveFocusStats(focusStatsStore);
      updatePomodoroTaskAndGoalUI();
      if (document.getElementById('statsModalOverlay')?.classList.contains('active')) {
        renderStatsModal();
      }
      return next;
    }

    function computeTodayTaskStats(taskLabel) {
      const cleanTarget = sanitizeTaskLabel(taskLabel);
      if (!cleanTarget) return null;
      const norm = cleanTarget.toLowerCase();
      const todayKey = toLocalDayKey(Date.now());
      let completed = 0;
      let focusedSec = 0;
      for (const s of focusStatsStore.sessions) {
        if (s.dayKey !== todayKey) continue;
        if (!s.taskLabel || s.taskLabel.toLowerCase() !== norm) continue;
        focusedSec += s.focusedSec || 0;
        if (s.status === 'completed') completed += 1;
      }
      return { label: cleanTarget, completed, focusedMins: Math.round(focusedSec / 60) };
    }

    function updatePomodoroTaskAndGoalUI() {
      const goalMini = document.getElementById('pomoGoalMini');
      const goalMiniLbl = document.getElementById('pomoGoalMiniLabel');
      const goalMiniFill = document.getElementById('pomoGoalMiniFill');
      const goalMiniVal = document.getElementById('pomoGoalMiniVal');
      const taskChip = document.getElementById('pomoTaskChip');
      const t = i18n[state.lang] || i18n.pt;

      const todayKey = toLocalDayKey(Date.now());
      const todayAgg = (focusStatsStore.daily && focusStatsStore.daily[todayKey]) || { focusedSec: 0 };
      const todayMins = Math.round((todayAgg.focusedSec || 0) / 60);
      const goalMins = clampStatsInt(focusStatsStore.dailyGoalMins, STATS_GOAL_MIN, STATS_GOAL_MAX, STATS_DEFAULT_GOAL_MINS);
      const pct = Math.min(100, Math.round((todayMins / goalMins) * 100));
      const goalMet = todayMins >= goalMins;

      if (goalMini && goalMiniFill && goalMiniVal) {
        if (goalMiniLbl) goalMiniLbl.textContent = goalMet ? '✓' : (t.statsGoalMiniLabel || 'Meta');
        goalMiniFill.style.width = `${pct}%`;
        goalMiniVal.textContent = `${todayMins}/${goalMins}m`;
        goalMini.classList.toggle('goal-met', goalMet);
        const ariaTpl = t.statsGoalMiniAria || 'Meta diária: {cur} de {goal} min ({pct}%)';
        goalMini.setAttribute('aria-label', ariaTpl
          .replace('{cur}', String(todayMins))
          .replace('{goal}', String(goalMins))
          .replace('{pct}', String(pct)));
      }

      if (taskChip) {
        const currentTask = typeof getCurrentFocusTaskLabel === 'function'
          ? getCurrentFocusTaskLabel()
          : sanitizeTaskLabel(document.getElementById('focusInput')?.value || '');
        if (!currentTask) {
          taskChip.hidden = true;
          taskChip.textContent = '';
        } else {
          const ts = computeTodayTaskStats(currentTask);
          const shortTask = currentTask.length > 26 ? `${currentTask.slice(0, 25)}…` : currentTask;
          const suffix = ts && (ts.completed > 0 || ts.focusedMins > 0)
            ? ` · ${ts.completed}✓ (${ts.focusedMins}m)`
            : '';
          taskChip.textContent = `🎯 ${shortTask}${suffix}`;
          taskChip.title = currentTask;
          taskChip.hidden = false;
        }
      }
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

    function collectFullBackupPayload() {
      const cleanStats = pruneFocusStats(focusStatsStore);
      const rawScenes = safeReadJson('flip_scenes', null);
      const rawSound = safeReadJson('flip_sound_state', null);
      const rawFocus = safeReadJson('flip_daily_focus', null);
      const rawCities = safeReadJson('flip_world_cities', null);

      const preferences = {
        theme: localStorage.getItem('flip_theme') || state.theme || 'pure-dark',
        lang: localStorage.getItem('flip_lang') || state.lang || 'pt',
        format24: localStorage.getItem('flip_format_24') !== 'false',
        showSeconds: localStorage.getItem('flip_show_seconds') !== 'false',
        showWeather: localStorage.getItem('flip_show_weather') === 'true',
        showWorldClock: localStorage.getItem('flip_show_world_clock') === 'true',
        showFocus: localStorage.getItem('flip_show_focus') === 'true',
        showDate: localStorage.getItem('flip_show_date') !== 'false',
        zenMode: localStorage.getItem('flip_zen_mode') === 'true',
        burnInProtection: localStorage.getItem('flip_burn_in') !== 'false',
        autoHideIdle: localStorage.getItem('flip_auto_hide_idle') !== 'false',
        wakeLockMode: localStorage.getItem('flip_wake_lock_mode') || state.wakeLockMode || 'off',
        dailyFocus: rawFocus && typeof rawFocus === 'object' ? {
          text: sanitizeTaskLabel(rawFocus.text) || '',
          done: Boolean(rawFocus.done)
        } : null,
        worldCities: Array.isArray(rawCities) ? rawCities.slice(0, 2) : null
      };

      return {
        schemaVersion: 2,
        app: 'flipclock-web',
        exportedAt: new Date().toISOString(),
        stats: {
          schemaVersion: cleanStats.schemaVersion,
          dailyGoalMins: cleanStats.dailyGoalMins,
          sessions: cleanStats.sessions,
          daily: cleanStats.daily
        },
        scenes: rawScenes && typeof rawScenes === 'object' ? rawScenes : null,
        sound: rawSound && typeof rawSound === 'object' ? rawSound : null,
        preferences
      };
    }

    function exportStatsJson() {
      const t = i18n[state.lang] || i18n.pt;
      const payload = JSON.stringify(collectFullBackupPayload(), null, 2);
      const ok = triggerLocalDownload(payload, `flipclock-backup-${toLocalDayKey(Date.now())}.json`, 'application/json;charset=utf-8');
      showToast(ok ? (t.statsBackupExportedToast || t.statsExportJsonToast) : t.statsExportErrToast);
    }

    function parseBackupPayload(rawText) {
      if (typeof rawText !== 'string' || !rawText.trim()) {
        return { error: 'empty' };
      }
      if (rawText.length > BACKUP_MAX_BYTES) {
        return { error: 'size' };
      }
      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch (_) {
        return { error: 'json' };
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { error: 'shape' };
      }

      // Compatível com v2 (backup completo) e v1 (stats-only { sessions, daily })
      const isV2 = parsed.schemaVersion === 2 && parsed.stats && typeof parsed.stats === 'object';
      const statsRaw = isV2 ? parsed.stats : parsed;
      if (!isV2 && !Array.isArray(statsRaw.sessions) && (!statsRaw.daily || typeof statsRaw.daily !== 'object')) {
        return { error: 'shape' };
      }
      const cleanStats = sanitizeFocusStats(statsRaw);
      const hasGoal = Number.isFinite(Number(statsRaw.dailyGoalMins));
      const customScenes = [];
      if (isV2 && parsed.scenes && Array.isArray(parsed.scenes.customScenes) && typeof sanitizeScene === 'function') {
        parsed.scenes.customScenes.forEach(sc => {
          const clean = sanitizeScene(sc, false);
          if (clean) customScenes.push(clean);
        });
      }

      const sound = isV2 && parsed.sound && typeof parsed.sound === 'object' ? {
        master: clampStatsInt(parsed.sound.master, 0, 100, 80),
        preset: (typeof SOUND_PRESETS !== 'undefined' && parsed.sound.preset && SOUND_PRESETS[parsed.sound.preset]) ? parsed.sound.preset : null,
        channels: parsed.sound.channels && typeof parsed.sound.channels === 'object' ? parsed.sound.channels : {}
      } : null;

      const prefs = isV2 && parsed.preferences && typeof parsed.preferences === 'object' ? parsed.preferences : null;

      return {
        format: isV2 ? 'v2' : 'v1',
        stats: cleanStats,
        hasGoal,
        customScenes,
        sound,
        preferences: prefs
      };
    }

    function hideImportPreview() {
      pendingBackupImport = null;
      const box = document.getElementById('statsImportPreview');
      if (box) box.hidden = true;
      const input = document.getElementById('inputImportStatsJson');
      if (input) input.value = '';
    }

    function showImportPreview(parsed) {
      const t = i18n[state.lang] || i18n.pt;
      const box = document.getElementById('statsImportPreview');
      const sumEl = document.getElementById('statsImportSummary');
      if (!box || !sumEl) return;

      const existingIds = new Set(focusStatsStore.sessions.map(s => s.id));
      const newSessionsCount = parsed.stats.sessions.filter(s => !existingIds.has(s.id)).length;
      const totalSessions = parsed.stats.sessions.length;
      const scenesCount = parsed.customScenes.length;
      const parts = [];
      parts.push((t.statsImportSessionsInfo || '{total} sessões ({new} novas)')
        .replace('{total}', String(totalSessions))
        .replace('{new}', String(newSessionsCount)));
      if (parsed.hasGoal) {
        parts.push((t.statsImportGoalInfo || 'meta {g}m').replace('{g}', String(parsed.stats.dailyGoalMins)));
      }
      if (scenesCount > 0) {
        parts.push((t.statsImportScenesInfo || '{c} cena(s)').replace('{c}', String(scenesCount)));
      }
      if (parsed.preferences) {
        parts.push(t.statsImportPrefsInfo || 'preferências');
      }

      sumEl.textContent = `${parsed.format === 'v2' ? 'Backup v2' : 'Backup v1'}: ${parts.join(' · ')}`;
      pendingBackupImport = parsed;
      box.hidden = false;
      document.getElementById('btnImportMerge')?.focus();
    }

    function applyBackupPreferences(prefs) {
      if (!prefs || typeof prefs !== 'object') return;
      if (typeof prefs.theme === 'string' && typeof applyThemeQuietly === 'function') {
        applyThemeQuietly(prefs.theme);
      }
      if (prefs.lang === 'pt' || prefs.lang === 'en') {
        state.lang = prefs.lang;
        localStorage.setItem('flip_lang', prefs.lang);
      }
      const boolMap = [
        ['format24', 'flip_format_24', 'is24Hour'],
        ['showSeconds', 'flip_show_seconds', 'showSeconds'],
        ['showWeather', 'flip_show_weather', 'showWeather'],
        ['showWorldClock', 'flip_show_world_clock', 'showWorldClock'],
        ['showFocus', 'flip_show_focus', 'showFocus'],
        ['showDate', 'flip_show_date', 'showDate'],
        ['zenMode', 'flip_zen_mode', 'isZenMode'],
        ['burnInProtection', 'flip_burn_in', 'burnInProtection'],
        ['autoHideIdle', 'flip_auto_hide_idle', 'autoHideOnIdle']
      ];
      boolMap.forEach(([pk, lk, sk]) => {
        if (typeof prefs[pk] === 'boolean') {
          state[sk] = prefs[pk];
          localStorage.setItem(lk, String(prefs[pk]));
        }
      });
      if (prefs.dailyFocus && typeof prefs.dailyFocus === 'object') {
        const cleanTxt = sanitizeTaskLabel(prefs.dailyFocus.text) || '';
        const cleanDone = Boolean(prefs.dailyFocus.done);
        localStorage.setItem('flip_daily_focus', JSON.stringify({ text: cleanTxt, done: cleanDone }));
        const inp = document.getElementById('focusInput');
        const chk = document.getElementById('focusCheck');
        if (inp) {
          inp.value = cleanTxt;
          inp.classList.toggle('completed', cleanDone);
        }
        if (chk) chk.checked = cleanDone;
      }
      if (Array.isArray(prefs.worldCities)) {
        localStorage.setItem('flip_world_cities', JSON.stringify(prefs.worldCities.slice(0, 2)));
        if (typeof loadWorldCities === 'function') {
          try { loadWorldCities(); } catch (_) {}
        }
      }
      if (typeof syncVisibilityUI === 'function') syncVisibilityUI();
      if (typeof applyLanguage === 'function') applyLanguage(state.lang);
      if (typeof updatePomodoroUI === 'function') updatePomodoroUI();
      if (typeof initBurnInProtection === 'function') initBurnInProtection();
    }

    function applyPendingBackup(mode) {
      if (!pendingBackupImport) return;
      const t = i18n[state.lang] || i18n.pt;
      const data = pendingBackupImport;

      if (mode === 'replace') {
        const nextDaily = (data.stats.daily && Object.keys(data.stats.daily).length > 0)
          ? data.stats.daily
          : data.stats.sessions.reduce((acc, s) => {
              const dk = s.dayKey;
              if (!acc[dk]) acc[dk] = { focusedSec: 0, completed: 0, interrupted: 0 };
              acc[dk].focusedSec += s.focusedSec || 0;
              if (s.status === 'completed') acc[dk].completed += 1;
              else if (s.status === 'interrupted') acc[dk].interrupted += 1;
              return acc;
            }, {});
        focusStatsStore = sanitizeFocusStats({
          schemaVersion: STATS_SCHEMA_VERSION,
          dailyGoalMins: data.hasGoal ? data.stats.dailyGoalMins : focusStatsStore.dailyGoalMins,
          sessions: data.stats.sessions,
          daily: nextDaily
        });
        saveFocusStats(focusStatsStore);

        if (typeof scenesStore !== 'undefined' && data.format === 'v2') {
          scenesStore.customScenes = data.customScenes.slice(0, typeof MAX_CUSTOM_SCENES === 'number' ? MAX_CUSTOM_SCENES : 3);
          if (typeof saveScenesStore === 'function') saveScenesStore();
          if (typeof renderScenesPopover === 'function') renderScenesPopover();
        }
        if (data.sound) {
          if (typeof setMasterVolume === 'function') setMasterVolume(data.sound.master);
          if (typeof applyMixerVolumes === 'function') applyMixerVolumes(data.sound.channels);
        }
        if (data.preferences) applyBackupPreferences(data.preferences);
      } else {
        // Mesclar seguro: deduplica sessões por id e adiciona apenas os segundos/contadores das novas sessões em daily
        const existingIds = new Set(focusStatsStore.sessions.map(s => s.id));
        const mergedSessions = focusStatsStore.sessions.slice();
        const mergedDaily = { ...focusStatsStore.daily };
        const addedByDay = {};
        data.stats.sessions.forEach(s => {
          if (existingIds.has(s.id)) return;
          existingIds.add(s.id);
          mergedSessions.push(s);
          const dk = s.dayKey;
          if (!addedByDay[dk]) addedByDay[dk] = { focusedSec: 0, completed: 0, interrupted: 0 };
          addedByDay[dk].focusedSec += s.focusedSec || 0;
          if (s.status === 'completed') addedByDay[dk].completed += 1;
          else if (s.status === 'interrupted') addedByDay[dk].interrupted += 1;
        });
        Object.keys(addedByDay).forEach(dk => {
          const prev = mergedDaily[dk] || { focusedSec: 0, completed: 0, interrupted: 0 };
          mergedDaily[dk] = {
            focusedSec: prev.focusedSec + addedByDay[dk].focusedSec,
            completed: prev.completed + addedByDay[dk].completed,
            interrupted: prev.interrupted + addedByDay[dk].interrupted
          };
        });
        // Dias antigos (>30d) presentes só no backup e não cobertos por sessions
        Object.keys(data.stats.daily).forEach(dk => {
          if (!mergedDaily[dk]) mergedDaily[dk] = { ...data.stats.daily[dk] };
        });

        focusStatsStore = sanitizeFocusStats({
          schemaVersion: STATS_SCHEMA_VERSION,
          dailyGoalMins: data.hasGoal ? data.stats.dailyGoalMins : focusStatsStore.dailyGoalMins,
          sessions: mergedSessions,
          daily: mergedDaily
        });
        saveFocusStats(focusStatsStore);

        if (typeof scenesStore !== 'undefined' && data.customScenes.length > 0) {
          const maxC = typeof MAX_CUSTOM_SCENES === 'number' ? MAX_CUSTOM_SCENES : 3;
          const sceneIds = new Set(scenesStore.customScenes.map(c => c.id));
          data.customScenes.forEach(c => {
            if (scenesStore.customScenes.length < maxC && !sceneIds.has(c.id)) {
              scenesStore.customScenes.push(c);
              sceneIds.add(c.id);
            }
          });
          if (typeof saveScenesStore === 'function') saveScenesStore();
          if (typeof renderScenesPopover === 'function') renderScenesPopover();
        }
      }

      hideImportPreview();
      updatePomodoroTaskAndGoalUI();
      renderStatsModal();
      const msg = mode === 'replace'
        ? (t.statsImportReplacedToast || 'Backup restaurado')
        : (t.statsImportMergedToast || 'Backup mesclado com sucesso');
      showToast(msg);
      window.FlipA11y?.announce(msg);
    }

    function handleImportFileSelected(e) {
      const t = i18n[state.lang] || i18n.pt;
      const file = e.target && e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > BACKUP_MAX_BYTES) {
        showToast(t.statsImportSizeErrToast || 'Arquivo acima do limite de 2 MB');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const res = parseBackupPayload(String(reader.result || ''));
        if (res.error) {
          showToast(t.statsImportInvalidToast || 'JSON inválido ou incompatível');
          e.target.value = '';
          return;
        }
        showImportPreview(res);
      };
      reader.onerror = () => {
        showToast(t.statsImportInvalidToast || 'Erro ao ler arquivo JSON');
        e.target.value = '';
      };
      reader.readAsText(file, 'utf-8');
    }

    function exportStatsCsv() {
      const t = i18n[state.lang] || i18n.pt;
      const clean = pruneFocusStats(focusStatsStore);
      const header = ['id', 'dayKey', 'startedAt', 'endedAt', 'durationSec', 'focusedSec', 'status', 'sceneId', 'sceneName', 'taskLabel'].map(escapeCsvCell).join(';');
      const lines = clean.sessions.map(s => [
        s.id,
        s.dayKey,
        new Date(s.startedAt).toISOString(),
        new Date(s.endedAt).toISOString(),
        s.durationSec,
        s.focusedSec,
        s.status,
        s.sceneId || '',
        s.sceneId ? resolveSceneLabel(s.sceneId) : '',
        s.taskLabel || ''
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
      const preservedGoal = clampStatsInt(focusStatsStore.dailyGoalMins, STATS_GOAL_MIN, STATS_GOAL_MAX, STATS_DEFAULT_GOAL_MINS);
      focusStatsStore = { schemaVersion: STATS_SCHEMA_VERSION, dailyGoalMins: preservedGoal, sessions: [], daily: {} };
      saveFocusStats(focusStatsStore);
      updatePomodoroTaskAndGoalUI();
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

      // Meta diária (v22)
      const goalMins = clampStatsInt(focusStatsStore.dailyGoalMins, STATS_GOAL_MIN, STATS_GOAL_MAX, STATS_DEFAULT_GOAL_MINS);
      const todayMins = Math.round((metrics.todaySec || 0) / 60);
      const goalPct = Math.min(100, Math.round((todayMins / goalMins) * 100));
      const goalMet = todayMins >= goalMins;
      const goalCardEl = document.getElementById('statsGoalCard');
      const goalStatusEl = document.getElementById('statsGoalStatus');
      const goalFillEl = document.getElementById('statsGoalFill');
      const goalProgEl = document.getElementById('statsGoalProgress');
      const goalInputEl = document.getElementById('inputDailyGoal');
      if (goalCardEl) goalCardEl.classList.toggle('goal-met', goalMet);
      if (goalStatusEl) {
        goalStatusEl.textContent = goalMet
          ? (t.statsGoalMetText || '✓ {cur} / {goal} min · Meta batida!')
            .replace('{cur}', String(todayMins))
            .replace('{goal}', String(goalMins))
          : `${todayMins} / ${goalMins} min (${goalPct}%)`;
      }
      if (goalFillEl) goalFillEl.style.width = `${goalPct}%`;
      if (goalProgEl) goalProgEl.setAttribute('aria-valuenow', String(goalPct));
      if (goalInputEl && document.activeElement !== goalInputEl) {
        goalInputEl.value = String(goalMins);
      }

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
      if (btnJson) btnJson.disabled = false;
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

          if (s.taskLabel) {
            const taskEl = document.createElement('span');
            taskEl.className = 'stats-tl-task';
            taskEl.textContent = `🎯 ${s.taskLabel}`;
            taskEl.title = s.taskLabel;
            left.appendChild(taskEl);
          }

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
      hideImportPreview();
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
      const btnImport = document.getElementById('btnImportStatsJson');
      const inputImport = document.getElementById('inputImportStatsJson');
      const btnMerge = document.getElementById('btnImportMerge');
      const btnReplace = document.getElementById('btnImportReplace');
      const btnCancelImp = document.getElementById('btnImportCancel');
      const btnCsv = document.getElementById('btnExportStatsCsv');
      const btnClear = document.getElementById('btnClearStats');
      const btnGoalDec = document.getElementById('btnGoalDec');
      const btnGoalInc = document.getElementById('btnGoalInc');
      const inputGoal = document.getElementById('inputDailyGoal');
      const btnGoalMini = document.getElementById('pomoGoalMini');

      if (btnPomoStats) btnPomoStats.addEventListener('click', () => openStatsModal(btnPomoStats));
      if (btnScenesStats) btnScenesStats.addEventListener('click', () => openStatsModal(document.getElementById('btnScenes') || btnScenesStats));
      if (btnGoalMini) btnGoalMini.addEventListener('click', () => openStatsModal(btnGoalMini));
      if (btnClose) btnClose.addEventListener('click', closeStatsModal);
      if (btnJson) btnJson.addEventListener('click', exportStatsJson);
      if (btnImport && inputImport) btnImport.addEventListener('click', () => inputImport.click());
      if (inputImport) inputImport.addEventListener('change', handleImportFileSelected);
      if (btnMerge) btnMerge.addEventListener('click', () => applyPendingBackup('merge'));
      if (btnReplace) btnReplace.addEventListener('click', () => applyPendingBackup('replace'));
      if (btnCancelImp) btnCancelImp.addEventListener('click', hideImportPreview);
      if (btnCsv) btnCsv.addEventListener('click', exportStatsCsv);
      if (btnClear) btnClear.addEventListener('click', handleClearStatsClick);

      if (btnGoalDec) btnGoalDec.addEventListener('click', () => setDailyGoalMins((focusStatsStore.dailyGoalMins || STATS_DEFAULT_GOAL_MINS) - 15));
      if (btnGoalInc) btnGoalInc.addEventListener('click', () => setDailyGoalMins((focusStatsStore.dailyGoalMins || STATS_DEFAULT_GOAL_MINS) + 15));
      if (inputGoal) {
        inputGoal.addEventListener('change', () => {
          const val = setDailyGoalMins(inputGoal.value);
          inputGoal.value = String(val);
        });
      }

      updatePomodoroTaskAndGoalUI();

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
