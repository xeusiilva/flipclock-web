/* Flip Clock Online — Mixer de Sons Ambientes Multi-Camadas (Web Audio offline v21) */
    // =========================================================
    // MIXER DE SONS AMBIENTES MULTI-CAMADAS (100% OFFLINE)
    // Cenas distintas com zero binários em web/ (UTF-8 estrito)
    // =========================================================
    const SOUND_STORAGE_KEY = 'flip_sound_state';
    const SOUND_PRESETS = {
      focus: { rain: 20, fire: 0,  waves: 0,  cafe: 0,  brown: 70 },
      rain:  { rain: 75, fire: 20, waves: 0,  cafe: 0,  brown: 0  },
      cafe:  { rain: 25, fire: 0,  waves: 0,  cafe: 70, brown: 0  },
      beach: { rain: 0,  fire: 0,  waves: 80, cafe: 0,  brown: 15 },
      fire:  { rain: 30, fire: 75, waves: 0,  cafe: 0,  brown: 0  }
    };

    let audioCtx = null;
    let masterGain = null;
    let masterCompressor = null;
    const soundNodes = {
      rain: null,
      fire: null,
      waves: null,
      cafe: null,
      brown: null
    };
    const channelLevels = {
      rain: 0,
      fire: 0,
      waves: 0,
      cafe: 0,
      brown: 0
    };
    let masterLevel = 80;
    let lastMasterBeforeMute = 80;
    let activePreset = null;
    const noiseBufferCache = {};
    let suspendTimeout = null;
    let needsUserResume = false;

    function loadSoundState() {
      try {
        const raw = localStorage.getItem(SOUND_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : null;
      } catch (err) {
        return null;
      }
    }

    function saveSoundState() {
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify({
          master: masterLevel,
          preset: activePreset,
          channels: { ...channelLevels }
        }));
      } catch (err) {
        // Ignora falhas de storage em contextos restritos
      }
    }

    function initAudioContext() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = (masterLevel / 100) * 0.72;

        masterCompressor = audioCtx.createDynamicsCompressor();
        masterCompressor.threshold.value = -12;
        masterCompressor.knee.value = 12;
        masterCompressor.ratio.value = 4;
        masterCompressor.attack.value = 0.01;
        masterCompressor.release.value = 0.16;

        masterGain.connect(masterCompressor);
        masterCompressor.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function scheduleAudioSuspension() {
      if (suspendTimeout) clearTimeout(suspendTimeout);
      suspendTimeout = setTimeout(() => {
        if (!audioCtx || audioCtx.state !== 'running') return;
        const hasActiveChannel = Object.values(channelLevels).some(v => v > 0);
        if (!hasActiveChannel && (!state.pomodoro || !state.pomodoro.isRunning)) {
          audioCtx.suspend().catch(() => {});
        }
      }, 5000);
    }

    function setResumeHintVisible(show) {
      const hint = document.getElementById('soundResumeHint');
      if (!hint) return;
      hint.hidden = !show;
    }

    function activateSavedAudioIfNeeded() {
      if (!needsUserResume) return;
      needsUserResume = false;
      setResumeHintVisible(false);
      initAudioContext();
      Object.keys(channelLevels).forEach((name) => {
        if (channelLevels[name] > 0) applyChannelGain(name, channelLevels[name]);
      });
    }

    // Desbloqueio antecipado no primeiro gesto do usuário
    window.addEventListener('pointerdown', () => {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      activateSavedAudioIfNeeded();
    }, { once: false });

    // Buffer estéreo decorrelacionado (L e R independentes) com crossfade suave nas bordas
    function getNoiseBuffer(type) {
      if (noiseBufferCache[type]) return noiseBufferCache[type];
      initAudioContext();
      const secs = type === 'brown' ? 6 : 5;
      const len = audioCtx.sampleRate * secs;
      const buffer = audioCtx.createBuffer(2, len, audioCtx.sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        if (type === 'brown') {
          let last = 0;
          for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            last = (last + 0.02 * white) / 1.02;
            data[i] = last * 3.2;
          }
        } else if (type === 'white') {
          for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
          }
        } else {
          // Pink noise de 7 polos (Paul Kellet) — espectro natural -3 dB/oitava
          let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
          for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + w * 0.0555179;
            b1 = 0.99332 * b1 + w * 0.0750759;
            b2 = 0.96900 * b2 + w * 0.1538520;
            b3 = 0.86650 * b3 + w * 0.3104856;
            b4 = 0.55000 * b4 + w * 0.5329522;
            b5 = -0.7616 * b5 - w * 0.0168980;
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.14;
            b6 = w * 0.115926;
          }
        }

        // Crossfade de bordas para loop sem cliques
        const fadeLen = Math.min(2048, Math.floor(len / 8));
        for (let i = 0; i < fadeLen; i++) {
          const r = i / fadeLen;
          const blended = (1 - r) * data[len - fadeLen + i] + r * data[i];
          data[i] = blended;
          data[len - fadeLen + i] = blended;
        }
      }
      noiseBufferCache[type] = buffer;
      return buffer;
    }

    function makeStereoPanner(panVal) {
      if (typeof audioCtx.createStereoPanner === 'function') {
        const p = audioCtx.createStereoPanner();
        p.pan.value = panVal;
        return p;
      }
      return null;
    }

    function connectWithPan(src, dest, panVal) {
      const panner = makeStereoPanner(panVal);
      if (panner) {
        src.connect(panner);
        panner.connect(dest);
      } else {
        src.connect(dest);
      }
    }

    // Dispara micro-eventos apenas enquanto o canal está ativo (> 0%)
    function scheduleOrganicEvent(channelName, minMs, maxMs, fn) {
      let timerId = null;
      const tick = () => {
        if (channelLevels[channelName] > 0 && audioCtx && audioCtx.state === 'running') {
          try { fn(); } catch (err) {}
        }
        const delay = minMs + Math.random() * (maxMs - minMs);
        timerId = setTimeout(tick, delay);
      };
      timerId = setTimeout(tick, 180 + Math.random() * minMs);
      return () => clearTimeout(timerId);
    }

    function triggerRainDrop(outGain) {
      const now = audioCtx.currentTime;
      const dur = 0.012 + Math.random() * 0.018;
      const src = audioCtx.createBufferSource();
      src.buffer = getNoiseBuffer('white');
      const offset = Math.random() * (src.buffer.duration - 0.1);

      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2200 + Math.random() * 4000;
      bp.Q.value = 2.8 + Math.random() * 2.4;

      const env = audioCtx.createGain();
      const peak = 0.18 + Math.random() * 0.24;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(peak, now + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp);
      bp.connect(env);
      connectWithPan(env, outGain, (Math.random() * 1.6) - 0.8);
      src.start(now, offset, dur + 0.01);
      src.stop(now + dur + 0.02);
    }

    function triggerFireCrackle(outGain) {
      const bursts = Math.random() < 0.35 ? 2 + Math.floor(Math.random() * 2) : 1;
      for (let i = 0; i < bursts; i++) {
        const now = audioCtx.currentTime + i * (0.018 + Math.random() * 0.045);
        const dur = 0.005 + Math.random() * 0.012;
        const src = audioCtx.createBufferSource();
        src.buffer = getNoiseBuffer('white');
        const offset = Math.random() * (src.buffer.duration - 0.08);

        const hp = audioCtx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 1400 + Math.random() * 3800;
        hp.Q.value = 1.4 + Math.random() * 1.6;

        const env = audioCtx.createGain();
        const peak = 0.42 + Math.random() * 0.56;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(peak, now + 0.0012);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(hp);
        hp.connect(env);
        connectWithPan(env, outGain, (Math.random() * 1.1) - 0.55);
        src.start(now, offset, dur + 0.01);
        src.stop(now + dur + 0.02);
      }
    }

    function triggerCupClink(outGain) {
      const now = audioCtx.currentTime;
      const baseFreq = 2200 + Math.random() * 900;
      const freqs = [baseFreq, baseFreq * 2.12];
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const env = audioCtx.createGain();
        const peak = idx === 0 ? 0.055 : 0.026;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(peak, now + 0.003);
        env.gain.exponentialRampToValueAtTime(0.0001, now + (idx === 0 ? 0.14 : 0.08));
        osc.connect(env);
        connectWithPan(env, outGain, (Math.random() * 1.4) - 0.7);
        osc.start(now);
        osc.stop(now + 0.16);
      });
    }

    function createSoundChannel(type) {
      initAudioContext();
      const channelGain = audioCtx.createGain();
      channelGain.gain.value = 0;
      channelGain.connect(masterGain);

      if (type === 'rain') {
        // Camada 1: cama de chuva na janela (bandpass + lowpass)
        const bed = audioCtx.createBufferSource();
        bed.buffer = getNoiseBuffer('pink');
        bed.loop = true;
        const hp = audioCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 520;
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 5200;
        const bedGain = audioCtx.createGain();
        bedGain.gain.value = 0.45;
        bed.connect(hp);
        hp.connect(lp);
        lp.connect(bedGain);
        bedGain.connect(channelGain);
        bed.start();

        // Camada 2: leve brisa modulando o corte da chuva
        const windLfo = audioCtx.createOscillator();
        windLfo.frequency.value = 0.11;
        const windDepth = audioCtx.createGain();
        windDepth.gain.value = 480;
        windLfo.connect(windDepth);
        windDepth.connect(lp.frequency);
        windLfo.start();

        // Camada 3: gotas e pingos estéreo no vidro
        const stopDrops = scheduleOrganicEvent('rain', 65, 220, () => triggerRainDrop(channelGain));
        return { gain: channelGain, stopExtra: stopDrops };
      }

      if (type === 'fire') {
        // Camada 1: braseiro grave pulsante
        const rumble = audioCtx.createBufferSource();
        rumble.buffer = getNoiseBuffer('brown');
        rumble.loop = true;
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 220;
        const rumbleGain = audioCtx.createGain();
        rumbleGain.gain.value = 0.38;
        rumble.connect(lp);
        lp.connect(rumbleGain);
        rumbleGain.connect(channelGain);
        rumble.start();

        const lfo = audioCtx.createOscillator();
        lfo.frequency.value = 0.27;
        const depth = audioCtx.createGain();
        depth.gain.value = 75;
        lfo.connect(depth);
        depth.connect(lp.frequency);
        lfo.start();

        // Camada 2: crepitar / estalos secos orgânicos
        const stopCrackle = scheduleOrganicEvent('fire', 140, 560, () => triggerFireCrackle(channelGain));
        return { gain: channelGain, stopExtra: stopCrackle };
      }

      if (type === 'waves') {
        // Camada única dinâmica: 2 LFOs lentos assíncronos varrendo filtro e ganho (vai-e-vem de maré)
        const surf = audioCtx.createBufferSource();
        surf.buffer = getNoiseBuffer('pink');
        surf.loop = true;
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 980;
        lp.Q.value = 0.7;

        const envGain = audioCtx.createGain();
        envGain.gain.value = 0.48;

        const lfoA = audioCtx.createOscillator();
        lfoA.frequency.value = 0.085; // ~11.8s
        const lfoAFreq = audioCtx.createGain();
        lfoAFreq.gain.value = 820;
        const lfoAGain = audioCtx.createGain();
        lfoAGain.gain.value = 0.3;
        lfoA.connect(lfoAFreq);
        lfoAFreq.connect(lp.frequency);
        lfoA.connect(lfoAGain);
        lfoAGain.connect(envGain.gain);

        const lfoB = audioCtx.createOscillator();
        lfoB.frequency.value = 0.13; // ~7.7s (assíncrono evita ciclo mecânico)
        const lfoBGain = audioCtx.createGain();
        lfoBGain.gain.value = 0.14;
        lfoB.connect(lfoBGain);
        lfoBGain.connect(envGain.gain);

        surf.connect(lp);
        lp.connect(envGain);
        envGain.connect(channelGain);
        surf.start();
        lfoA.start();
        lfoB.start();
        return { gain: channelGain };
      }

      if (type === 'cafe') {
        // Camada 1: room tone quente
        const room = audioCtx.createBufferSource();
        room.buffer = getNoiseBuffer('pink');
        room.loop = true;
        const roomLp = audioCtx.createBiquadFilter();
        roomLp.type = 'lowpass';
        roomLp.frequency.value = 380;
        const roomGain = audioCtx.createGain();
        roomGain.gain.value = 0.42;
        room.connect(roomLp);
        roomLp.connect(roomGain);
        roomGain.connect(channelGain);
        room.start();

        // Camada 2: três bandas formantes de murmúrio distante e presença moduladas em taxas distintas
        [
          { freq: 340, q: 1.8, rate: 0.41, base: 0.28, depth: 0.16, pan: -0.35 },
          { freq: 760, q: 2.0, rate: 0.63, base: 0.24, depth: 0.15, pan: 0.35 },
          { freq: 1850, q: 1.3, rate: 0.51, base: 0.16, depth: 0.11, pan: 0.0 }
        ].forEach((b) => {
          const src = audioCtx.createBufferSource();
          src.buffer = getNoiseBuffer('pink');
          src.loop = true;
          const bp = audioCtx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = b.freq;
          bp.Q.value = b.q;
          const g = audioCtx.createGain();
          g.gain.value = b.base;
          const lfo = audioCtx.createOscillator();
          lfo.frequency.value = b.rate;
          const d = audioCtx.createGain();
          d.gain.value = b.depth;
          lfo.connect(d);
          d.connect(g.gain);
          src.connect(bp);
          bp.connect(g);
          connectWithPan(g, channelGain, b.pan);
          src.start(0, Math.random() * 2);
          lfo.start();
        });

        // Camada 3: tilintares raros e suaves de xícara/pires
        const stopClinks = scheduleOrganicEvent('cafe', 3800, 9500, () => triggerCupClink(channelGain));
        return { gain: channelGain, stopExtra: stopClinks };
      }

      // 'brown' — ruído marrom estéreo real (L/R decorrelacionado) com low-shelf aveludado
      const brownSrc = audioCtx.createBufferSource();
      brownSrc.buffer = getNoiseBuffer('brown');
      brownSrc.loop = true;
      const shelf = audioCtx.createBiquadFilter();
      shelf.type = 'lowshelf';
      shelf.frequency.value = 140;
      shelf.gain.value = 4;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320;
      const g = audioCtx.createGain();
      g.gain.value = 0.92;
      brownSrc.connect(shelf);
      shelf.connect(lp);
      lp.connect(g);
      g.connect(channelGain);
      brownSrc.start();
      return { gain: channelGain };
    }

    function applyChannelGain(channelName, valPercent) {
      if (!initAudioContext()) return;
      if (!soundNodes[channelName]) {
        soundNodes[channelName] = createSoundChannel(channelName);
      }
      const gainVal = (valPercent / 100) * 0.65;
      soundNodes[channelName].gain.gain.setTargetAtTime(gainVal, audioCtx.currentTime, 0.08);
      if (gainVal <= 0.001) scheduleAudioSuspension();
    }

    function setChannelVolume(channelName, valPercent) {
      const clamped = Math.max(0, Math.min(100, parseInt(valPercent, 10) || 0));
      channelLevels[channelName] = clamped;
      needsUserResume = false;
      setResumeHintVisible(false);
      applyChannelGain(channelName, clamped);
      saveSoundState();
    }

    function setMasterVolume(valPercent) {
      masterLevel = Math.max(0, Math.min(100, parseInt(valPercent, 10) || 0));
      if (masterLevel > 0) lastMasterBeforeMute = masterLevel;
      const valEl = document.getElementById('valMaster');
      const slEl = document.getElementById('sliderMaster');
      if (valEl) valEl.textContent = `${masterLevel}%`;
      if (slEl && slEl.value !== String(masterLevel)) slEl.value = String(masterLevel);
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime((masterLevel / 100) * 0.72, audioCtx.currentTime, 0.06);
      }
      saveSoundState();
    }

    function toggleMuteMaster() {
      const t = (typeof i18n !== 'undefined' && i18n[state.lang]) || {};
      if (masterLevel > 0) {
        lastMasterBeforeMute = masterLevel;
        setMasterVolume(0);
        const msg = t.soundMasterMutedToast || (state.lang === 'en' ? 'Master muted (M)' : 'Master silenciado (M)');
        if (typeof showToast === 'function') showToast(msg);
        window.FlipA11y?.announce(msg);
      } else {
        const restore = lastMasterBeforeMute > 0 ? lastMasterBeforeMute : 80;
        setMasterVolume(restore);
        const tpl = t.soundMasterRestoredToast || (state.lang === 'en' ? 'Master restored: {v}%' : 'Master restaurado: {v}%');
        const msg = tpl.replace('{v}', String(restore));
        if (typeof showToast === 'function') showToast(msg);
        window.FlipA11y?.announce(msg);
      }
    }

    function syncPresetChips() {
      document.querySelectorAll('.sound-preset-chip').forEach((chip) => {
        const isAct = chip.dataset.preset === activePreset;
        chip.classList.toggle('active', isAct);
        chip.setAttribute('aria-pressed', String(isAct));
      });
    }

    function applySoundPreset(presetKey) {
      const preset = SOUND_PRESETS[presetKey];
      if (!preset) return;
      activePreset = presetKey;
      syncPresetChips();
      sliders.forEach((s) => {
        const val = preset[s.name] || 0;
        const sl = document.getElementById(s.id);
        const vl = document.getElementById(s.valId);
        if (sl) sl.value = String(val);
        if (vl) vl.textContent = `${val}%`;
        channelLevels[s.name] = val;
        applyChannelGain(s.name, val);
      });
      needsUserResume = false;
      setResumeHintVisible(false);
      saveSoundState();
      const chipLabel = document.querySelector(`.sound-preset-chip[data-preset="${presetKey}"]`)?.textContent || presetKey;
      if (typeof showToast === 'function') showToast(`Mix: ${chipLabel}`);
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
      if (!sliderEl) return;
      sliderEl.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) || 0;
        if (valEl) valEl.textContent = `${val}%`;
        activePreset = null;
        syncPresetChips();
        setChannelVolume(s.name, val);
      });
    });

    const sliderMasterEl = document.getElementById('sliderMaster');
    if (sliderMasterEl) {
      sliderMasterEl.addEventListener('input', (e) => {
        setMasterVolume(e.target.value);
      });
    }

    document.querySelectorAll('.sound-preset-chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', 'false');
      chip.addEventListener('click', () => {
        applySoundPreset(chip.dataset.preset);
      });
    });

    document.getElementById('btnMuteAllSounds').addEventListener('click', () => {
      activePreset = null;
      syncPresetChips();
      needsUserResume = false;
      setResumeHintVisible(false);
      sliders.forEach(s => {
        const sl = document.getElementById(s.id);
        const vl = document.getElementById(s.valId);
        if (sl) sl.value = '0';
        if (vl) vl.textContent = '0%';
        channelLevels[s.name] = 0;
        if (soundNodes[s.name] && audioCtx) {
          soundNodes[s.name].gain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
        }
      });
      scheduleAudioSuspension();
      saveSoundState();
      showToast(state.lang === 'en' ? 'Sounds muted.' : 'Sons silenciados.');
    });

    // Restaura estado salvo no localStorage sem violar política de autoplay
    (function restoreSoundUI() {
      const saved = loadSoundState();
      if (!saved) return;
      if (typeof saved.master === 'number') {
        masterLevel = Math.max(0, Math.min(100, Math.round(saved.master)));
        if (masterLevel > 0) lastMasterBeforeMute = masterLevel;
        const slM = document.getElementById('sliderMaster');
        const vlM = document.getElementById('valMaster');
        if (slM) slM.value = String(masterLevel);
        if (vlM) vlM.textContent = `${masterLevel}%`;
      }
      if (saved.preset && SOUND_PRESETS[saved.preset]) {
        activePreset = saved.preset;
      }
      let hasAny = false;
      if (saved.channels && typeof saved.channels === 'object') {
        sliders.forEach((s) => {
          const val = Math.max(0, Math.min(100, parseInt(saved.channels[s.name], 10) || 0));
          channelLevels[s.name] = val;
          if (val > 0) hasAny = true;
          const sl = document.getElementById(s.id);
          const vl = document.getElementById(s.valId);
          if (sl) sl.value = String(val);
          if (vl) vl.textContent = `${val}%`;
        });
      }
      syncPresetChips();
      if (hasAny) {
        needsUserResume = true;
        setResumeHintVisible(true);
      }
    })();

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
      window.FlipA11y?.syncAriaStates();
    });

    document.addEventListener('click', (e) => {
      if (!soundPopover.contains(e.target) && e.target !== btnSoundMixer) {
        if (soundPopover.classList.contains('open')) {
          soundPopover.classList.remove('open');
          syncPopoverOpenClass();
          window.FlipA11y?.syncAriaStates();
        }
      }
    });
