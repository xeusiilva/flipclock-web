/* Flip Clock Online — Wake Lock (desligado | nativo | vídeo loop) */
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
        document.getElementById('scenesPopover')?.classList.contains('open') ||
        document.getElementById('pomoCustomPopover')?.classList.contains('open') ||
        document.getElementById('mobileMoreSheet')?.classList.contains('open')
      );
      document.body.classList.toggle('popover-open', anyOpen);
      if (window.FlipA11y && typeof window.FlipA11y.syncAriaStates === 'function') {
        window.FlipA11y.syncAriaStates();
      }
    }

    function positionWakePopover() {
      if (!wakePopover || !btnHeaderWakeLock) return;
      if (window.matchMedia('(max-width: 620px), (max-height: 500px) and (orientation: landscape)').matches) {
        wakePopover.style.right = '';
        return;
      }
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
