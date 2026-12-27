/* Flip Clock Online — Mixer de Sons Ambientes (Web Audio offline) */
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
