/* Flip Clock Online — Perfis / Cenas em 1 clique (flip_scenes) */
    // =========================================================
    // PERFIS / CENAS EM 1 CLIQUE (ONDA B — flip_scenes)
    // =========================================================
    const SCENES_STORAGE_KEY = 'flip_scenes';
    const MAX_CUSTOM_SCENES = 3;
    const VALID_SCENE_MODES = ['clock', 'pomodoro', 'deadline'];
    const VALID_SCENE_THEMES = ['pure-dark', 'dark', 'light', 'braun', 'paper', 'amber', 'nordic', 'matcha', 'espresso'];
    const LEGACY_SCENE_THEME_MAP = { green: 'matcha', blue: 'nordic', red: 'espresso', orange: 'braun' };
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
        sound: sanitizeSoundMap(raw.sound),
        masterVolume: (raw.masterVolume !== null && raw.masterVolume !== undefined && Number.isFinite(Number(raw.masterVolume)))
          ? clampInt(raw.masterVolume, 0, 100, 80)
          : null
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
      if (activeAudio) {
        parts.push(scene.masterVolume !== null && scene.masterVolume !== undefined ? `♪ ${scene.masterVolume}%` : '♪');
      } else {
        parts.push(state.lang === 'pt' ? 'Silêncio' : 'Mute');
      }
      return parts.join(' · ');
    }

    function applyThemeQuietly(theme) {
      const mapped = LEGACY_SCENE_THEME_MAP[theme] || theme;
      const nextTheme = VALID_SCENE_THEMES.includes(mapped) ? mapped : 'pure-dark';
      state.theme = nextTheme;
      document.body.setAttribute('data-theme', nextTheme);
      localStorage.setItem('flip_theme', nextTheme);
      document.querySelectorAll('.template-item').forEach(item => {
        const isCurrent = item.dataset.theme === nextTheme;
        item.classList.toggle('active', isCurrent);
        item.setAttribute('aria-pressed', String(isCurrent));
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
        sound,
        masterVolume: typeof masterLevel === 'number' ? clampInt(masterLevel, 0, 100, 80) : 80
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

      // 5. Mixer de áudio offline (+ Volume Master opcional da cena)
      if (normalized.masterVolume !== null && normalized.masterVolume !== undefined && typeof setMasterVolume === 'function') {
        try {
          setMasterVolume(normalized.masterVolume);
        } catch (e) {
          console.warn('[FlipClock] Volume master indisponível:', e);
        }
      }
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
