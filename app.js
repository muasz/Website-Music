/**
 * MUSIC2D — Application Controller
 * Handles UI interactions, vinyl turntable physics, waveform visualization,
 * category filtering, playlist selection, and user feedback.
 */

// ---------------------------------------------------------------------------
// YouTube IFrame API — module-level globals accessible everywhere in this file
// ---------------------------------------------------------------------------
let _ytPlayer = null;
let _ytPlayerReady = false;
let _ytInstanceReady = false;
let _ytCurrentVideoId = null;
let _ytPendingAutoplay = false;
let _ytTimeInterval = null;

// Called automatically by the YT IFrame API script after it loads
window.onYouTubeIframeAPIReady = function () { _ytPlayerReady = true; };

document.addEventListener('DOMContentLoaded', () => {
  const engine = window.audioEngine;

  // DOM Elements
  const masterPlayBtn = document.getElementById('masterPlayBtn');
  const iconPause = masterPlayBtn.querySelector('.icon-pause');
  const iconPlay = masterPlayBtn.querySelector('.icon-play');
  
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const repeatBtn = document.getElementById('repeatBtn');
  const shuffleBtn = document.getElementById('shuffleBtn');

  const vinylRecord = document.getElementById('vinylRecord');
  const tonearmWand = document.getElementById('tonearmWand');
  const strobeIndicator = document.getElementById('strobeIndicator');
  const turntablePowerBtn = document.getElementById('turntablePowerBtn');
  const pitchSlider = document.getElementById('pitchSlider');
  const rpm33Btn = document.getElementById('rpm33Btn');
  const rpm45Btn = document.getElementById('rpm45Btn');
  const playerColumn = document.querySelector('.player-column');
  const contentGrid = document.querySelector('.content-grid');
  const youtubePlayerContainer = document.getElementById('youtubePlayerContainer');

  const currentTrackTitle = document.getElementById('currentTrackTitle');
  const currentTrackArtist = document.getElementById('currentTrackArtist');
  const currentTrackGenre = document.getElementById('currentTrackGenre');
  const likeCount = document.getElementById('likeCount');
  const likeCounterBtn = document.getElementById('likeCounterBtn');
  const labelCode = document.getElementById('labelCode');

  const currentTimeLabel = document.getElementById('currentTimeLabel');
  const totalTimeLabel = document.getElementById('totalTimeLabel');
  const waveformBarsContainer = document.getElementById('waveformBars');
  
  const cracklePill = document.getElementById('cracklePill');
  const crackleLed = document.getElementById('crackleLed');
  const soundFxToggle = document.getElementById('soundFxToggle');
  const volumeSlider = document.getElementById('volumeSlider');

  const homeLyricsPanel = document.getElementById('homeLyricsPanel');
  const tracksLibraryPanel = document.getElementById('tracksLibraryPanel');
  const equalizerPanel = document.getElementById('equalizerPanel');
  const resetEqBtn = document.getElementById('resetEqBtn');
  const eqPresetsList = document.getElementById('eqPresetsList');
  const eqBassSlider = document.getElementById('eqBassSlider');
  const eqMidSlider = document.getElementById('eqMidSlider');
  const eqTrebleSlider = document.getElementById('eqTrebleSlider');
  const eqPitchSlider = document.getElementById('eqPitchSlider');
  const eqBassVal = document.getElementById('eqBassVal');
  const eqMidVal = document.getElementById('eqMidVal');
  const eqTrebleVal = document.getElementById('eqTrebleVal');
  const eqPitchVal = document.getElementById('eqPitchVal');
  const pitchPresetsList = document.getElementById('pitchPresetsList');
  const libraryPanelTitle = document.getElementById('libraryPanelTitle');
  const libraryTrackActions = document.getElementById('libraryTrackActions');
  const fetchLyricsBtn = document.getElementById('fetchLyricsBtn');
  const tapSyncBtn = document.getElementById('tapSyncBtn');
  const editLyricsBtn = document.getElementById('editLyricsBtn');
  const tapSyncBar = document.getElementById('tapSyncBar');
  const tapSyncHint = document.getElementById('tapSyncHint');
  const tapSyncMarkBtn = document.getElementById('tapSyncMarkBtn');
  const tapSyncDoneBtn = document.getElementById('tapSyncDoneBtn');
  const lyricsTrackMeta = document.getElementById('lyricsTrackMeta');
  const lyricModeBadge = document.getElementById('lyricModeBadge');
  const lyricSyncMinus5Btn = document.getElementById('lyricSyncMinus5Btn');
  const lyricSyncMinusBtn = document.getElementById('lyricSyncMinusBtn');
  const lyricSyncPlusBtn = document.getElementById('lyricSyncPlusBtn');
  const lyricSyncPlus5Btn = document.getElementById('lyricSyncPlus5Btn');
  const lyricSyncOffsetLabel = document.getElementById('lyricSyncOffsetLabel');
  const lyricsDisplay = document.getElementById('lyricsDisplay');
  const lyricsEditorWrap = document.getElementById('lyricsEditorWrap');
  const lyricsTextarea = document.getElementById('lyricsTextarea');
  const cancelLyricsBtn = document.getElementById('cancelLyricsBtn');
  const saveLyricsBtn = document.getElementById('saveLyricsBtn');
  const categoryPillsList = document.getElementById('categoryPillsList');
  const getCategoryPills = () => categoryPillsList.querySelectorAll('.cat-pill');
  const albumCardsRow = document.getElementById('albumCardsRow');
  const addTrackBtn = document.getElementById('addTrackBtn');
  const addYoutubeTrackBtn = document.getElementById('addYoutubeTrackBtn');
  const clearAllTracksBtn = document.getElementById('clearAllTracksBtn');
  const trackFileInput = document.getElementById('trackFileInput');
  const youtubeTrackDialog = document.getElementById('youtubeTrackDialog');
  const youtubeTrackForm = document.getElementById('youtubeTrackForm');
  const youtubeUrlInput = document.getElementById('youtubeUrlInput');
  const youtubeTitleInput = document.getElementById('youtubeTitleInput');
  const youtubeArtistInput = document.getElementById('youtubeArtistInput');
  const youtubeCategoryInput = document.getElementById('youtubeCategoryInput');
  const youtubeCustomCategoryInput = document.getElementById('youtubeCustomCategoryInput');
  const youtubeAutoFillStatus = document.getElementById('youtubeAutoFillStatus');
  const cancelYoutubeTrackBtn = document.getElementById('cancelYoutubeTrackBtn');
  const localTrackCategoryDialog = document.getElementById('localTrackCategoryDialog');
  const localTrackCategoryForm = document.getElementById('localTrackCategoryForm');
  const localFilesSummary = document.getElementById('localFilesSummary');
  const localCategoryInput = document.getElementById('localCategoryInput');
  const localCustomCategoryInput = document.getElementById('localCustomCategoryInput');
  const cancelLocalTrackBtn = document.getElementById('cancelLocalTrackBtn');
  const playlistList = document.getElementById('playlistList');
  const favoritePlaylistCount = document.getElementById('favoritePlaylistCount');
  const toastPopup = document.getElementById('toastPopup');
  const toastMsg = document.getElementById('toastMsg');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const getAlbumCards = () => albumCardsRow.querySelectorAll('.album-card');

  // Application State
  let isPlaying = false;
  let isTurntablePowered = true;
  let currentRpm = 33;
  let isShuffle = false;
  let isRepeat = false;
  let isScrubbingWaveform = false;
  let scrubPercent = 0;
  let activeSidebarTab = 'home';
  let baseWaveHeights = [];
  const TOTAL_BARS = 44;
  const FAVORITES_STORAGE_KEY = 'music2d-favorites';
  const favoriteTrackIds = new Set(
    (() => {
      try {
        return JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) || '[]');
      } catch {
        return [];
      }
    })()
  );

  function saveFavorites() {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...favoriteTrackIds]));
    } catch (error) {
      console.error('Could not save favorites:', error);
    }
  }

  // Format seconds to mm:ss
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  // ==========================================================================
  // WAVEFORM GENERATION & SYNC
  // ==========================================================================
  function generateWaveform() {
    waveformBarsContainer.innerHTML = '';
    baseWaveHeights = [];

    // Static naturalistic distribution inspired by the uploaded reference image
    for (let i = 0; i < TOTAL_BARS; i++) {
      // Natural music waveform envelope (peaks and valleys)
      const centerFactor = 1 - Math.abs(i - TOTAL_BARS / 2) / (TOTAL_BARS / 2);
      const randomVariance = Math.random() * 0.45 + 0.35;
      const heightPercent = Math.min(95, Math.max(15, (centerFactor * 0.8 + randomVariance) * 85));
      baseWaveHeights.push(heightPercent);

      const bar = document.createElement('div');
      bar.className = 'wave-bar';
      bar.style.height = `${heightPercent}%`;
      bar.dataset.index = i;

      waveformBarsContainer.appendChild(bar);
    }
  }

  function getWaveformPercentFromPointer(clientX) {
    const rect = waveformBarsContainer.getBoundingClientRect();
    if (!rect.width) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  }

  function renderWaveformProgress(progressPercent, currentSeconds, durationSeconds) {
    currentTimeLabel.textContent = formatTime(currentSeconds);
    totalTimeLabel.textContent = formatTime(durationSeconds);

    const bars = waveformBarsContainer.querySelectorAll('.wave-bar');
    const playedIndex = Math.floor(progressPercent * TOTAL_BARS);

    bars.forEach((bar, idx) => {
      if (idx <= playedIndex) {
        bar.classList.add('played');
      } else {
        bar.classList.remove('played');
      }
    });

    if (typeof syncActiveLyricLine === 'function') {
      syncActiveLyricLine(currentSeconds);
    }
  }

  function commitWaveformSeek(percent) {
    const track = engine.getCurrentTrack();
    if (!track) return;
    engine.seek(percent);
    if (track.youtubeVideoId && _ytPlayer && typeof _ytPlayer.seekTo === 'function') {
      _ytPlayer.seekTo(engine.trackTime, true);
    }
    updateProgressUI();
    showToast(`Seeked to ${formatTime(engine.trackTime)}`);
  }

  waveformBarsContainer.addEventListener('pointerdown', (e) => {
    const track = engine.getCurrentTrack();
    if (!track) return;
    isScrubbingWaveform = true;
    waveformBarsContainer.classList.add('scrubbing');
    if (typeof waveformBarsContainer.setPointerCapture === 'function') {
      waveformBarsContainer.setPointerCapture(e.pointerId);
    }
    scrubPercent = getWaveformPercentFromPointer(e.clientX);
    const duration = engine.trackDuration || track.duration || 0;
    renderWaveformProgress(scrubPercent, scrubPercent * duration, duration);
  });

  waveformBarsContainer.addEventListener('pointermove', (e) => {
    if (!isScrubbingWaveform) return;
    const track = engine.getCurrentTrack();
    if (!track) return;
    scrubPercent = getWaveformPercentFromPointer(e.clientX);
    const duration = engine.trackDuration || track.duration || 0;
    renderWaveformProgress(scrubPercent, scrubPercent * duration, duration);
  });

  function finishWaveformScrub(e, shouldCommit) {
    if (!isScrubbingWaveform) return;
    isScrubbingWaveform = false;
    waveformBarsContainer.classList.remove('scrubbing');
    if (typeof waveformBarsContainer.releasePointerCapture === 'function') {
      try {
        waveformBarsContainer.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
    if (shouldCommit) {
      scrubPercent = getWaveformPercentFromPointer(e.clientX);
      commitWaveformSeek(scrubPercent);
    } else {
      updateProgressUI();
    }
  }

  waveformBarsContainer.addEventListener('pointerup', (e) => finishWaveformScrub(e, true));
  waveformBarsContainer.addEventListener('pointercancel', (e) => finishWaveformScrub(e, false));

  function updateProgressUI() {
    if (isScrubbingWaveform) return;
    const track = engine.getCurrentTrack();
    if (!track) {
      currentTimeLabel.textContent = '0:00';
      totalTimeLabel.textContent = '0:00';
      waveformBarsContainer.querySelectorAll('.wave-bar').forEach(bar => {
        bar.classList.remove('played');
      });
      return;
    }

    const duration = engine.trackDuration || track.duration;
    const current = Math.min(engine.trackTime, duration);
    const progressPercent = duration > 0 ? current / duration : 0;

    renderWaveformProgress(progressPercent, current, duration);
  }

  // Live dynamic audio frequency visualization
  function animateWaveformFrequencies() {
    if (isPlaying) {
      const freqData = engine.getFrequencyData();
      if (freqData) {
        const bars = waveformBarsContainer.querySelectorAll('.wave-bar');
        bars.forEach((bar, idx) => {
          const freqIndex = Math.floor((idx / TOTAL_BARS) * (freqData.length / 2));
          const freqVal = freqData[freqIndex] || 0;
          const boost = (freqVal / 255) * 35;
          const newHeight = Math.min(98, baseWaveHeights[idx] + boost);
          bar.style.height = `${newHeight}%`;
        });
      }
      updateProgressUI();
      requestAnimationFrame(animateWaveformFrequencies);
    } else {
      // Return bars to baseline
      const bars = waveformBarsContainer.querySelectorAll('.wave-bar');
      bars.forEach((bar, idx) => {
        bar.style.height = `${baseWaveHeights[idx]}%`;
      });
      updateProgressUI();
    }
  }

  // ==========================================================================
  // PLAYBACK CONTROL LOGIC
  // ==========================================================================
  function clearYoutubePlayer() {
    // Visual layout reset only — keep the YT iframe in DOM so audio can keep running
    playerColumn.classList.remove('youtube-active');
    delete youtubePlayerContainer.dataset.videoId;
  }

  // ---- YouTube IFrame API helpers ----

  /**
   * Create or reuse the hidden YT player for the given videoId.
   * autoplay=true  → starts playback immediately (or as soon as the player is ready).
   * autoplay=false → cues the video without playing.
   */
  function getClosestYtRate(targetRate) {
    const supported = (_ytPlayer && typeof _ytPlayer.getAvailablePlaybackRates === 'function')
      ? _ytPlayer.getAvailablePlaybackRates()
      : [];
    const rates = supported.length ? supported : [0.5, 0.75, 1, 1.25, 1.5, 2];
    return rates.reduce((prev, curr) =>
      Math.abs(curr - targetRate) < Math.abs(prev - targetRate) ? curr : prev
    );
  }

  function syncYtSettings() {
    if (!_ytPlayer || !_ytInstanceReady) return;
    if (typeof _ytPlayer.setVolume === 'function') {
      const vol = Math.round(parseFloat(volumeSlider.value) * 100);
      _ytPlayer.setVolume(Math.max(0, Math.min(100, vol)));
    }
    if (typeof _ytPlayer.setPlaybackRate === 'function') {
      const pitchRate = parseFloat(pitchSlider.value) || 1.0;
      const rpmFactor = currentRpm === 45 ? 1.35 : 1.0;
      _ytPlayer.setPlaybackRate(getClosestYtRate(pitchRate * rpmFactor));
    }
  }

  function ensureYtPlayer(videoId, autoplay) {
    _ytPendingAutoplay = autoplay;

    if (!_ytPlayerReady && window.YT && typeof window.YT.Player === 'function') {
      _ytPlayerReady = true;
    }

    if (!_ytPlayerReady) {
      // API not ready yet — retry shortly
      setTimeout(() => ensureYtPlayer(videoId, _ytPendingAutoplay), 250);
      return;
    }

    if (!_ytPlayer) {
      // First time: create the player inside the hidden container
      _ytInstanceReady = false;
      _ytCurrentVideoId = videoId;
      _ytPlayer = new YT.Player('youtubePlayerContainer', {
        height: '180',
        width: '320',
        videoId: videoId,
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          controls: 0,
          disablekb: 1,
          rel: 0,
          playsinline: 1,
          origin: window.location.protocol.startsWith('http') ? window.location.origin : undefined
        },
        events: {
          onReady: (e) => {
            _ytInstanceReady = true;
            syncYtSettings();
            if (_ytCurrentVideoId && _ytCurrentVideoId !== videoId) {
              if (_ytPendingAutoplay) {
                e.target.loadVideoById(_ytCurrentVideoId);
              } else {
                e.target.cueVideoById(_ytCurrentVideoId);
              }
            } else if (_ytPendingAutoplay) {
              e.target.playVideo();
            }
          },
          onStateChange: onYtStateChange,
          onError: onYtError
        }
      });
    } else if (!_ytInstanceReady) {
      // Player created but onReady hasn't fired yet — onReady will pick up _ytCurrentVideoId
      _ytCurrentVideoId = videoId;
    } else if (_ytCurrentVideoId !== videoId) {
      // Different video — load it
      if (autoplay) {
        _ytPlayer.loadVideoById(videoId);  // loads and plays
      } else {
        _ytPlayer.cueVideoById(videoId);   // loads, does not play
      }
      _ytCurrentVideoId = videoId;
    } else if (autoplay) {
      // Same video, just ensure it's playing
      if (typeof _ytPlayer.getPlayerState === 'function') {
        const state = _ytPlayer.getPlayerState();
        if (state !== 1 && state !== 3) {
          _ytPlayer.playVideo();
        }
      } else {
        _ytPlayer.playVideo();
      }
    }
  }

  function onYtError(event) {
    stopYtTimeSync();
    setPlayState(false);
    const messages = {
      2: 'Invalid YouTube video link.',
      5: 'YouTube player failed to play this video.',
      100: 'YouTube video not found or private.',
      101: 'This YouTube video cannot be embedded here.',
      150: 'This YouTube video cannot be embedded here.'
    };
    const fallback = window.location.protocol === 'file:'
      ? 'YouTube embeds require http://localhost (not file://).'
      : `YouTube playback error (code ${event.data}).`;
    showToast(messages[event.data] || fallback);
  }

  /** Handles YT player state changes (ended, buffering, cued, playing) */
  function onYtStateChange(event) {
    // YT.PlayerState.ENDED = 0
    if (event.data === 0) {
      stopYtTimeSync();
      if (engine.isRepeat) {
        _ytPlayer.seekTo(0, true);
        setPlayState(true);
      } else {
        // Auto-advance to the next track
        setPlayState(false);
        const track = engine.nextTrack();
        if (track) {
          loadTrackMeta(track, Boolean(track.youtubeVideoId));
          setPlayState(true);
        }
      }
    }
    // YT.PlayerState.BUFFERING = 3
    if (event.data === 3 && isPlaying) {
      showToast('Buffering YouTube audio...');
    }
    // YT.PlayerState.CUED = 5 — if user already hit play, start immediately once cued
    if (event.data === 5 && (_ytPendingAutoplay || isPlaying) && _ytPlayer) {
      _ytPlayer.playVideo();
    }
    // YT.PlayerState.PLAYING = 1 — sync duration and speed/volume once playing
    if (event.data === 1 && _ytPlayer) {
      syncYtSettings();
      const dur = _ytPlayer.getDuration();
      if (dur > 0) {
        engine.trackDuration = dur;
        const t = engine.getCurrentTrack();
        if (t) t.duration = dur;
        if (engine.onTrackDurationChange) engine.onTrackDurationChange();
      }
    }
  }

  /** Poll the YT player for current time and feed it into the engine so the
   *  waveform progress bar and lyric tracing stay in sync. */
  function startYtTimeSync() {
    stopYtTimeSync();
    _ytTimeInterval = setInterval(() => {
      if (!_ytPlayer || typeof _ytPlayer.getCurrentTime !== 'function') return;
      const state = typeof _ytPlayer.getPlayerState === 'function' ? _ytPlayer.getPlayerState() : -1;
      // Only sync time while actively playing (1) or paused (2) on the current video
      if (state !== 1 && state !== 2) return;
      const loadedVideoId = typeof _ytPlayer.getVideoData === 'function'
        ? _ytPlayer.getVideoData()?.video_id
        : _ytCurrentVideoId;
      if (loadedVideoId && _ytCurrentVideoId && loadedVideoId !== _ytCurrentVideoId) return;
      if (isScrubbingWaveform) return;

      engine.trackTime = _ytPlayer.getCurrentTime() || 0;
      const dur = _ytPlayer.getDuration();
      if (dur > 0) {
        engine.trackDuration = dur;
        const t = engine.getCurrentTrack();
        if (t) t.duration = dur;
      }
    }, 250);
  }

  function stopYtTimeSync() {
    if (_ytTimeInterval) {
      clearInterval(_ytTimeInterval);
      _ytTimeInterval = null;
    }
  }
  function setPlayState(play) {
    const track = engine.getCurrentTrack();
    if (play && !track) {
      isPlaying = false;
      showToast('No songs in library. Add a song first.');
      return;
    }

    isPlaying = play;

    if (isPlaying) {
      // Turntable animation — runs for ALL track types including YouTube
      if (isTurntablePowered) {
        vinylRecord.classList.remove('paused');
        vinylRecord.classList.add(currentRpm === 45 ? 'spinning-fast' : 'spinning');
        tonearmWand.classList.add('playing');
        strobeIndicator.classList.add('active');
        strobeIndicator.classList.remove('inactive');
      }

      // Buttons icon
      iconPause.classList.remove('hidden');
      iconPlay.classList.add('hidden');

      // engine.start() handles crackle + local audio (for YouTube: crackle only)
      engine.start();
      if (track && track.youtubeVideoId) {
        ensureYtPlayer(track.youtubeVideoId, true);
        startYtTimeSync();
      }
      requestAnimationFrame(animateWaveformFrequencies);
    } else {
      // Turntable paused
      vinylRecord.classList.add('paused');
      tonearmWand.classList.remove('playing');

      iconPause.classList.add('hidden');
      iconPlay.classList.remove('hidden');

      if (track && track.youtubeVideoId) {
        if (_ytPlayer && typeof _ytPlayer.pauseVideo === 'function') _ytPlayer.pauseVideo();
        stopYtTimeSync();
      }
      engine.stop(); // fades crackle + pauses local audio
    }
  }

  // Master Play/Pause button
  masterPlayBtn.addEventListener('click', () => {
    const track = engine.getCurrentTrack();
    if (!track) {
      showToast('No songs in library. Add a song first.');
      return;
    }
    setPlayState(!isPlaying);
    showToast(isPlaying ? `Playing: ${track.title}` : 'Playback Paused');
  });

  // Previous & Next Track
  function navigateTrack(direction) {
    if (engine.tracks.length === 0) {
      showToast('No songs in library.');
      return;
    }
    const shouldResume = isPlaying;
    setPlayState(false);
    const track = direction === 'previous' ? engine.prevTrack() : engine.nextTrack();
    if (!track) return;
    loadTrackMeta(track, shouldResume && Boolean(track.youtubeVideoId));
    if (shouldResume) setPlayState(true);
    showToast(shouldResume && track.youtubeVideoId ? `Loading YouTube: ${track.title}` : `Track: ${track.title}`);
  }

  prevBtn.addEventListener('click', () => navigateTrack('previous'));
  nextBtn.addEventListener('click', () => navigateTrack('next'));

  repeatBtn.addEventListener('click', () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);
    engine.setRepeat(isRepeat);
    showToast(isRepeat ? 'Repeat Track: ON' : 'Repeat Track: OFF');
  });

  shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
    showToast(isShuffle ? 'Shuffle Mode: ON' : 'Shuffle Mode: OFF');
  });

  // Track Meta Update
  function renderEmptyPlayerState() {
    currentTrackTitle.textContent = 'No Songs';
    currentTrackArtist.textContent = 'Library is empty';
    currentTrackGenre.textContent = 'Empty';
    likeCount.textContent = '+ 0';
    labelCode.textContent = '---';
    playerColumn.classList.remove('youtube-active');
    stopYtTimeSync();
    if (_ytPlayer && _ytInstanceReady && typeof _ytPlayer.pauseVideo === 'function') {
      _ytPlayer.pauseVideo();
    }
    if (typeof renderEmptyLyricsState === 'function') {
      renderEmptyLyricsState();
    }
    updateProgressUI();
  }

  function loadTrackMeta(track, autoplayYoutube = false) {
    if (!track) {
      renderEmptyPlayerState();
      return;
    }

    currentTrackTitle.textContent = track.title;
    currentTrackArtist.textContent = track.artist;
    currentTrackGenre.textContent = track.genre;
    likeCount.textContent = track.likes;
    labelCode.textContent = `LP-${Math.floor(100 + Math.random() * 899)}`;

    if (typeof loadLyricsForTrack === 'function') {
      loadLyricsForTrack(track);
    }

    const isYoutubeTrack = Boolean(track.youtubeVideoId);
    // Always show the turntable — never switch to YouTube video layout
    playerColumn.classList.remove('youtube-active');

    if (isYoutubeTrack) {
      // Reset engine time display; actual duration comes from YT player
      engine.trackTime = 0;
      engine.trackDuration = 0;
      // Cue or switch video in the hidden YT player
      ensureYtPlayer(track.youtubeVideoId, autoplayYoutube);
      if (autoplayYoutube) startYtTimeSync();
    } else {
      stopYtTimeSync();
      if (_ytPlayer && _ytInstanceReady && typeof _ytPlayer.pauseVideo === 'function') {
        _ytPlayer.pauseVideo();
      }
    }

    updateProgressUI();

    // Highlight corresponding album card if present
    getAlbumCards().forEach(card => {
      card.classList.toggle('active-card', card.dataset.trackId === track.id);
    });

    if (isPlaying && !isYoutubeTrack) {
      engine.start();
    }
  }

  // ==========================================================================
  // TURNTABLE CONTROLS & PHYSICS
  // ==========================================================================
  // Motor Power Dial
  turntablePowerBtn.addEventListener('click', () => {
    isTurntablePowered = !isTurntablePowered;
    if (!isTurntablePowered) {
      strobeIndicator.classList.remove('active');
      strobeIndicator.classList.add('inactive');
      vinylRecord.classList.add('paused');
      tonearmWand.classList.remove('playing');
      showToast('Turntable Motor: OFF');
      if (isPlaying) setPlayState(false);
    } else {
      strobeIndicator.classList.add('active');
      strobeIndicator.classList.remove('inactive');
      if (engine.getCurrentTrack()) {
        showToast('Turntable Motor: ON (Ready)');
        setPlayState(true);
      } else {
        showToast('Turntable Motor: ON (No song loaded)');
      }
    }
  });

  // Click direct on Vinyl disc to toggle spin
  vinylRecord.addEventListener('click', () => {
    if (!engine.getCurrentTrack()) {
      showToast('No songs in library. Add a song first.');
      return;
    }
    setPlayState(!isPlaying);
  });

  function applyPitchRate(rate, showNotification = true) {
    const clampedRate = Math.max(0.8, Math.min(1.2, parseFloat(rate) || 1.0));
    pitchSlider.value = clampedRate.toFixed(2);
    if (eqPitchSlider) eqPitchSlider.value = clampedRate.toFixed(2);
    if (eqPitchVal) eqPitchVal.textContent = `${clampedRate.toFixed(2)}x`;
    if (pitchPresetsList) {
      pitchPresetsList.querySelectorAll('.pitch-preset-btn').forEach(btn => {
        const btnRate = parseFloat(btn.dataset.rate);
        btn.classList.toggle('active', Math.abs(btnRate - clampedRate) < 0.005);
      });
    }

    engine.setPlaybackRate(clampedRate);
    syncYtSettings();

    // Adjust CSS animation duration to match realistic vinyl spin speed
    const baseDuration = currentRpm === 45 ? 1.333 : 1.818;
    const adjustedDuration = baseDuration / clampedRate;
    vinylRecord.style.animationDuration = `${adjustedDuration}s`;

    if (showNotification) {
      const percentText = Math.round((clampedRate - 1.0) * 100);
      const sign = percentText > 0 ? '+' : '';
      const track = engine.getCurrentTrack();
      if (track && track.youtubeVideoId) {
        const rpmFactor = currentRpm === 45 ? 1.35 : 1.0;
        const ytRate = getClosestYtRate(clampedRate * rpmFactor);
        showToast(`YouTube Speed: ${ytRate}x`);
      } else {
        showToast(`Pitch: ${sign}${percentText}% (${clampedRate.toFixed(2)}x)`);
      }
    }
  }

  // Pitch Slider (Tempo / Rate fader)
  pitchSlider.addEventListener('input', (e) => {
    applyPitchRate(e.target.value, true);
  });

  // 33 vs 45 RPM Switch
  rpm33Btn.addEventListener('click', () => {
    currentRpm = 33;
    rpm33Btn.classList.add('active');
    rpm45Btn.classList.remove('active');
    engine.setRPM(33);
    syncYtSettings();
    vinylRecord.classList.remove('spinning-fast');
    if (isPlaying) vinylRecord.classList.add('spinning');
    showToast('Speed: 33⅓ RPM (Standard LP)');
  });

  rpm45Btn.addEventListener('click', () => {
    currentRpm = 45;
    rpm45Btn.classList.add('active');
    rpm33Btn.classList.remove('active');
    engine.setRPM(45);
    syncYtSettings();
    vinylRecord.classList.remove('spinning');
    if (isPlaying) vinylRecord.classList.add('spinning-fast');
    showToast('Speed: 45 RPM (Single / Maxi)');
  });

  // ==========================================================================
  // AUDIO ENHANCEMENTS (VINYL CRACKLE & VOLUME)
  // ==========================================================================
  function toggleCrackle() {
    const active = engine.toggleCrackle();
    crackleLed.classList.toggle('active', active);
    cracklePill.querySelector('.pill-txt').textContent = active ? 'VINYL CRACKLE: ON' : 'VINYL CRACKLE: OFF';
    showToast(active ? 'Vintage Vinyl Crackle: Enabled' : 'Vinyl Crackle: Muted');
  }

  cracklePill.addEventListener('click', toggleCrackle);
  soundFxToggle.addEventListener('click', toggleCrackle);

  volumeSlider.addEventListener('input', (e) => {
    engine.setVolume(e.target.value);
    syncYtSettings();
  });

  likeCounterBtn.addEventListener('click', () => {
    const track = engine.getCurrentTrack();
    if (!track) return;
    let currentNum = parseInt(track.likes.replace(/[^0-9]/g, '')) || 392;
    currentNum += 1;
    track.likes = `+ ${currentNum}`;
    likeCount.textContent = track.likes;
    likeCounterBtn.style.transform = 'scale(1.2)';
    setTimeout(() => likeCounterBtn.style.transform = '', 200);
    showToast(`Liked! Total: ${track.likes}`);
  });

  // ==========================================================================
  // CATEGORIES & CAROUSEL INTERACTIVITY
  // ==========================================================================
  categoryPillsList.addEventListener('click', (e) => {
    const pill = e.target.closest('.cat-pill');
    if (!pill) return;

    getCategoryPills().forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const category = pill.dataset.category;
    filterCardsByCategory(category);
    showToast(`Filter: ${pill.textContent}`);
  });

  function ensureCategoryPill(categoryKey, categoryLabel) {
    if (!categoryKey || categoryKey === 'all') return;
    const existing = Array.from(getCategoryPills()).find(p => p.dataset.category === categoryKey);
    if (!existing) {
      const btn = document.createElement('button');
      btn.className = 'cat-pill pixel-text';
      btn.type = 'button';
      btn.dataset.category = categoryKey;
      btn.textContent = categoryLabel || categoryKey;
      categoryPillsList.appendChild(btn);
    }

    [youtubeCategoryInput, localCategoryInput].forEach(selectEl => {
      if (!selectEl || !categoryLabel) return;
      const hasOption = Array.from(selectEl.options).some(
        opt => opt.value !== '__custom__' && opt.value.toLowerCase() === categoryLabel.toLowerCase()
      );
      if (!hasOption) {
        const option = document.createElement('option');
        option.value = categoryLabel;
        option.textContent = categoryLabel;
        const customOpt = selectEl.querySelector('option[value="__custom__"]');
        selectEl.insertBefore(option, customOpt || null);
      }
    });
  }

  function getTrackCategory(track) {
    if (track.category) return engine.normalizeCategoryKey(track.category);
    const genre = (track.genre || '').toLowerCase();
    if (genre === 'classic' || genre === 'rock') return 'classic';
    if (genre === '90s') return '90s';
    if (genre === 'instrumental') return 'instrumental';
    if (genre === 'modern pop' || genre === 'modern') return 'modern';
    return genre || 'new';
  }

  function updateEmptyFilterState(titleText, descText) {
    const existingFilterEmpty = albumCardsRow.querySelector('.empty-filter-state');
    if (engine.tracks.length === 0) {
      if (existingFilterEmpty) existingFilterEmpty.remove();
      return;
    }

    const visibleCards = Array.from(getAlbumCards()).filter(card => card.style.display !== 'none');
    if (visibleCards.length === 0) {
      if (!existingFilterEmpty) {
        const box = document.createElement('div');
        box.className = 'empty-library-state empty-filter-state';
        box.innerHTML = `
          <h3 class="pixel-text empty-library-title"></h3>
          <p class="empty-library-desc"></p>
          <button type="button" class="empty-filter-btn">Show all songs</button>
        `;
        box.querySelector('.empty-filter-btn').addEventListener('click', () => {
          searchInput.value = '';
          clearSearchBtn.classList.add('hidden');
          const targetTab = activeSidebarTab === 'favorites' ? 'tracks' : 'tracks';
          activeSidebarTab = targetTab;
          sideBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === targetTab));
          switchRightPanel(targetTab);
          getCategoryPills().forEach(p => p.classList.toggle('active', p.dataset.category === 'all'));
          filterCardsByCategory('all');
        });
        albumCardsRow.appendChild(box);
      }
      const targetBox = albumCardsRow.querySelector('.empty-filter-state');
      targetBox.querySelector('.empty-library-title').textContent = titleText;
      targetBox.querySelector('.empty-library-desc').textContent = descText;
      const btnEl = targetBox.querySelector('.empty-filter-btn');
      if (btnEl) {
        btnEl.textContent = activeSidebarTab === 'favorites' ? 'Browse tracks' : 'Show all songs';
      }
    } else if (existingFilterEmpty) {
      existingFilterEmpty.remove();
    }
  }

  function filterCardsByCategory(category) {
    getAlbumCards().forEach(card => {
      if (category === 'all') {
        card.style.display = 'flex';
      } else {
        card.style.display = card.dataset.category === category ? 'flex' : 'none';
      }
    });

    const activePillLabel = document.querySelector(`.cat-pill[data-category="${category}"]`)?.textContent || category;
    updateEmptyFilterState(
      `No songs in "${activePillLabel}"`,
      `No tracks in the ${activePillLabel} playlist yet. Add a song or switch back to All.`
    );
  }

  const ART_CLASSES = ['art-striped-shirt', 'art-graffiti-live', 'art-circle-silhouette'];

  function createAlbumCardElement(track, artIndex = 0) {
    const card = document.createElement('article');
    card.className = 'album-card';
    card.dataset.trackId = track.id;
    card.dataset.category = getTrackCategory(track);
    card.dataset.source = track.youtubeVideoId ? 'youtube' : (track.src ? 'local' : 'synth');

    const artClass = ART_CLASSES[artIndex % ART_CLASSES.length];
    card.innerHTML = `
      <div class="card-art-frame">
        <div class="card-img ${artClass}">
          <div class="art-overlay-glitch"></div>
          <button class="card-quick-play" title="Play ${track.title}">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <polygon points="8 5 19 12 8 19 8 5"></polygon>
            </svg>
          </button>
        </div>
      </div>
      <div class="card-info">
        <h3 class="card-title"></h3>
        <p class="card-artist"></p>
      </div>
    `;
    card.querySelector('.card-title').textContent = track.title;
    card.querySelector('.card-artist').textContent = track.artist;
    addTrackSourceBadge(card, track);
    addFavoriteTrackButton(card, track);
    addRemoveTrackButton(card, track);
    return card;
  }

  function updateLibraryEmptyState() {
    const hasTracks = engine.tracks.length > 0;
    const existingEmpty = albumCardsRow.querySelector('.empty-library-state');

    if (clearAllTracksBtn) {
      clearAllTracksBtn.classList.toggle('hidden', !hasTracks);
    }

    if (!hasTracks) {
      if (!existingEmpty) {
        const emptyBox = document.createElement('div');
        emptyBox.className = 'empty-library-state';
        emptyBox.innerHTML = `
          <h3 class="pixel-text empty-library-title">Library is Empty</h3>
          <p class="empty-library-desc">All songs have been removed. Use + Add files or + YouTube link to add songs.</p>
        `;
        albumCardsRow.appendChild(emptyBox);
      }
    } else if (existingEmpty) {
      existingEmpty.remove();
    }
  }

  function addSavedTrackCard(track) {
    const existingEmpty = albumCardsRow.querySelector('.empty-library-state');
    if (existingEmpty) existingEmpty.remove();

    const categoryKey = getTrackCategory(track);
    ensureCategoryPill(categoryKey, track.genre || engine.getCategoryLabel(categoryKey));

    const card = createAlbumCardElement(track, albumCardsRow.querySelectorAll('.album-card').length);
    albumCardsRow.appendChild(card);

    const query = searchInput.value.toLowerCase().trim();
    if (query) {
      const searchableText = `${track.title} ${track.artist}`.toLowerCase();
      card.style.display = searchableText.includes(query) ? 'flex' : 'none';
    } else {
      const activeCategory = document.querySelector('.cat-pill.active')?.dataset.category || 'all';
      if (activeCategory !== 'all') filterCardsByCategory(activeCategory);
    }

    updateLibraryEmptyState();
    renderFavoritePlaylists();
  }

  function addTrackSourceBadge(card, track) {
    if (card.querySelector('.track-source-badge')) return;
    const badge = document.createElement('span');
    badge.className = 'track-source-badge';
    if (track.youtubeVideoId) {
      badge.textContent = 'ONLINE';
    } else if (track.src) {
      badge.textContent = 'OFFLINE';
    } else {
      badge.textContent = 'SYNTH';
    }
    card.querySelector('.card-info').appendChild(badge);
  }

  function addFavoriteTrackButton(card, track) {
    if (card.querySelector('.card-fav-btn')) return;

    const isFav = favoriteTrackIds.has(track.id);
    const button = document.createElement('button');
    button.className = `card-fav-btn${isFav ? ' is-fav' : ''}`;
    button.type = 'button';
    button.title = isFav ? `Remove ${track.title} from Favorites` : `Add ${track.title} to Favorites`;
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', String(isFav));
    button.innerHTML = `
      <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
      </svg>
    `;
    card.querySelector('.card-img').appendChild(button);
  }

  function addRemoveTrackButton(card, track) {
    if (card.querySelector('.card-remove-track')) return;

    const button = document.createElement('button');
    button.className = 'card-remove-track';
    button.type = 'button';
    button.textContent = '×';
    button.title = `Remove ${track.title} from the player`;
    button.setAttribute('aria-label', button.title);
    card.querySelector('.card-art-frame').appendChild(button);
  }

  getAlbumCards().forEach(card => {
    const track = engine.tracks.find(item => item.id === card.dataset.trackId);
    if (track) {
      addTrackSourceBadge(card, track);
      addFavoriteTrackButton(card, track);
      addRemoveTrackButton(card, track);
    }
  });

  function toggleTrackFavorite(card, button) {
    const track = engine.tracks.find(item => item.id === card.dataset.trackId);
    if (!track) return;

    const isNowFav = !favoriteTrackIds.has(track.id);
    if (isNowFav) {
      favoriteTrackIds.add(track.id);
    } else {
      favoriteTrackIds.delete(track.id);
    }
    saveFavorites();

    button.classList.toggle('is-fav', isNowFav);
    button.setAttribute('aria-pressed', String(isNowFav));
    button.title = isNowFav ? `Remove ${track.title} from Favorites` : `Add ${track.title} to Favorites`;
    button.setAttribute('aria-label', button.title);
    const svg = button.querySelector('svg');
    if (svg) svg.setAttribute('fill', isNowFav ? 'currentColor' : 'none');

    const currentLikes = parseInt((track.likes || '+ 0').replace(/[^0-9]/g, ''), 10) || 0;
    const updatedLikes = Math.max(0, currentLikes + (isNowFav ? 1 : -1));
    track.likes = `+ ${updatedLikes}`;
    if (engine.getCurrentTrack()?.id === track.id) {
      likeCount.textContent = track.likes;
    }

    if (activeSidebarTab === 'favorites' && !isNowFav) {
      card.style.display = 'none';
      updateEmptyFilterState(
        'No Favorite Songs',
        'Click the ♥ button on any song card to add it to Favorites.'
      );
    }

    renderFavoritePlaylists();
    showToast(isNowFav ? `Favorited: ${track.title}` : `Unfavorited: ${track.title}`);
  }

  async function removeTrackCard(card, button) {
    const track = engine.tracks.find(item => item.id === card.dataset.trackId);
    if (!track) return;

    let removalMessage;
    if (track.youtubeVideoId) {
      removalMessage = `Remove "${track.title}" from this browser's library? The YouTube video will not be affected.`;
    } else if (track.localFile || track.src) {
      removalMessage = `Remove "${track.title}" from the player? The original file on disk will not be deleted.`;
    } else {
      removalMessage = `Remove "${track.title}" from the player?`;
    }

    const confirmed = window.confirm(removalMessage);
    if (!confirmed) return;

    button.disabled = true;
    if (engine.getCurrentTrack()?.id === track.id) setPlayState(false);
    const result = await engine.removeAudioTrack(track.id);
    if (favoriteTrackIds.delete(track.id)) {
      saveFavorites();
    }
    card.remove();
    if (result.wasCurrent) {
      loadTrackMeta(result.activeTrack);
    }
    updateLibraryEmptyState();
    renderFavoritePlaylists();
    showToast(`Removed: ${track.title}`);
  }

  if (clearAllTracksBtn) {
    clearAllTracksBtn.addEventListener('click', async () => {
      if (engine.tracks.length === 0) return;
      const confirmed = window.confirm('Remove ALL songs from the player? Original files on disk and YouTube videos will not be deleted.');
      if (!confirmed) return;

      setPlayState(false);
      try {
        await engine.clearAllTracks();
        favoriteTrackIds.clear();
        saveFavorites();
        getAlbumCards().forEach(card => card.remove());
        renderEmptyPlayerState();
        updateLibraryEmptyState();
        renderFavoritePlaylists();
        showToast('All songs removed from player.');
      } catch (error) {
        console.error('Could not clear all tracks:', error);
        showToast('Could not remove all songs.');
      }
    });
  }

  // Click on album cards, including cards restored or added after page load.
  albumCardsRow.addEventListener('click', (e) => {
    const favButton = e.target.closest('.card-fav-btn');
    if (favButton) {
      e.preventDefault();
      e.stopPropagation();
      const card = favButton.closest('.album-card');
      toggleTrackFavorite(card, favButton);
      return;
    }

    const removeButton = e.target.closest('.card-remove-track');
    if (removeButton) {
      e.preventDefault();
      e.stopPropagation();
      const card = removeButton.closest('.album-card');
      removeTrackCard(card, removeButton).catch(error => {
        console.error('Could not remove audio track:', error);
        removeButton.disabled = false;
        showToast('Could not remove this song from the player.');
      });
      return;
    }

    const card = e.target.closest('.album-card');
    if (!card) return;

    const selectedTrack = engine.tracks.find(track => track.id === card.dataset.trackId);
    if (!selectedTrack) return;

    setPlayState(false);
    const track = engine.selectTrackById(card.dataset.trackId);
    if (track) {
      loadTrackMeta(track, Boolean(track.youtubeVideoId));
      setPlayState(true); // start for all track types — vinyl spins, YT plays audio
      showToast(track.youtubeVideoId ? `Loading YouTube: ${track.title}` : `Now playing: ${track.title}`);
    }
  });

  let isAddingTracks = false;
  let pendingLocalFiles = [];
  addTrackBtn.addEventListener('click', (e) => {
    if (isAddingTracks) e.preventDefault();
  });

  function getDefaultSelectedCategory() {
    const activePill = document.querySelector('.cat-pill.active');
    const activeCat = activePill?.dataset.category;
    if (activeCat && activeCat !== 'all' && activeCat !== 'new') {
      return activePill.textContent || activeCat;
    }
    return 'Classic';
  }

  function setupCategorySelect(selectEl, customInputEl) {
    if (!selectEl || !customInputEl) return;
    selectEl.addEventListener('change', () => {
      const isCustom = selectEl.value === '__custom__';
      customInputEl.classList.toggle('hidden', !isCustom);
      customInputEl.required = isCustom;
      if (isCustom) customInputEl.focus();
    });
  }

  function resetCategorySelect(selectEl, customInputEl, defaultLabel) {
    if (!selectEl || !customInputEl) return;
    selectEl.value = defaultLabel;
    customInputEl.value = '';
    customInputEl.classList.add('hidden');
    customInputEl.required = false;
  }

  function resolveSelectedCategory(selectEl, customInputEl) {
    if (selectEl && selectEl.value === '__custom__') {
      return (customInputEl?.value || '').trim() || 'Classic';
    }
    return selectEl ? selectEl.value : 'Classic';
  }

  setupCategorySelect(youtubeCategoryInput, youtubeCustomCategoryInput);
  setupCategorySelect(localCategoryInput, localCustomCategoryInput);

  trackFileInput.addEventListener('change', () => {
    const files = Array.from(trackFileInput.files || []);
    if (files.length === 0) return;

    pendingLocalFiles = files;
    if (localFilesSummary) {
      localFilesSummary.textContent = files.length === 1
        ? `Choose an existing playlist or create a new one for "${files[0].name}".`
        : `Choose an existing playlist or create a new one for ${files.length} selected files.`;
    }
    resetCategorySelect(localCategoryInput, localCustomCategoryInput, getDefaultSelectedCategory());
    localTrackCategoryDialog.showModal();
  });

  cancelLocalTrackBtn.addEventListener('click', () => {
    pendingLocalFiles = [];
    trackFileInput.value = '';
    localTrackCategoryDialog.close();
  });

  localTrackCategoryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (pendingLocalFiles.length === 0) {
      localTrackCategoryDialog.close();
      return;
    }

    const chosenCategory = resolveSelectedCategory(localCategoryInput, localCustomCategoryInput);
    const filesToAdd = [...pendingLocalFiles];
    pendingLocalFiles = [];
    localTrackCategoryDialog.close();

    isAddingTracks = true;
    addTrackBtn.setAttribute('aria-disabled', 'true');
    let addedCount = 0;
    let failedCount = 0;

    try {
      for (const file of filesToAdd) {
        try {
          const track = await engine.addLocalTrack(file, chosenCategory);
          addSavedTrackCard(track);
          addedCount++;
        } catch (error) {
          console.error(`Could not add audio file "${file.name}":`, error);
          failedCount++;
        }
      }
    } finally {
      isAddingTracks = false;
      addTrackBtn.setAttribute('aria-disabled', 'false');
      trackFileInput.value = '';
    }

    if (failedCount > 0) {
      showToast(`${addedCount} song(s) added; ${failedCount} could not be added.`);
    } else {
      showToast(`${addedCount} song(s) added to ${engine.getCategoryLabel(chosenCategory)}.`);
    }
  });

  function extractYoutubeVideoId(urlValue) {
    try {
      const url = new URL(urlValue.trim());
      const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
      const supportedHosts = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be']);
      if (!supportedHosts.has(hostname)) return null;
      const pathMatch = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/);
      const videoId = hostname === 'youtu.be'
        ? url.pathname.slice(1).split('/')[0]
        : (url.searchParams.get('v') || (pathMatch && pathMatch[1]));
      return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : null;
    } catch {
      return null;
    }
  }

  function cleanYoutubeTitle(text) {
    return String(text || '')
      .replace(/\s*[\(\[](?:official\s*(?:music\s*)?(?:video|audio|lyric\s*video|visualizer)|lyrics?|audio|mv|hd|4k|hq|live|remaster(?:ed)?(?:\s*\d{4})?)[\)\]]/gi, '')
      .replace(/\s*\|\s*[^|]+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function detectYoutubeCategory(rawTitle, authorName) {
    const text = `${rawTitle || ''} ${authorName || ''}`.toLowerCase();
    if (/\b(90s|90an|199\d|nirvana|oasis|radiohead|pearl jam|blur|smashing pumpkins)\b/.test(text)) {
      return '90s';
    }
    if (/\b(instrumental|piano|guitar|acoustic|orchestra|ost|soundtrack|karaoke|lo-?fi|beats?|chillhop|jazz|symphony)\b/.test(text)) {
      return 'Instrumental';
    }
    if (/\b(classic|oldies|retro|vintage|60s|70s|80s|elvis|beatles|queen|sinatra|beethoven|mozart|rock)\b/.test(text)) {
      return 'Classic';
    }
    if (/\b(pop|k-?pop|taylor swift|dua lipa|weeknd|ariana|billie|bts|newjeans|blackpink|olivia rodrigo|bruno mars|ed sheeran)\b/.test(text)) {
      return 'Modern pop';
    }
    return null;
  }

  function parseYoutubeMetadata(rawTitle, authorName) {
    const cleanedAuthor = String(authorName || '')
      .replace(/\s*-\s*Topic$/i, '')
      .replace(/\s*VEVO$/i, '')
      .trim();
    const cleanedFull = cleanYoutubeTitle(rawTitle);
    const dashMatch = cleanedFull.match(/^(.+?)\s+[-–—]\s+(.+)$/);

    let artist = cleanedAuthor;
    let title = cleanedFull;
    if (dashMatch) {
      artist = dashMatch[1].trim();
      title = cleanYoutubeTitle(dashMatch[2]);
    }

    const category = detectYoutubeCategory(rawTitle, authorName);
    return { title, artist, category };
  }

  async function fetchYoutubeMetadata(videoUrl) {
    const endpoints = [
      `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`,
      `https://noembed.com/embed?url=${encodeURIComponent(videoUrl)}`
    ];

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint);
        if (!res.ok) continue;
        const data = await res.json();
        if (data && data.title) {
          return parseYoutubeMetadata(data.title, data.author_name || '');
        }
      } catch {
        // Try next endpoint
      }
    }
    return null;
  }

  function setYoutubeAutoFillStatus(message) {
    if (!youtubeAutoFillStatus) return;
    if (!message) {
      youtubeAutoFillStatus.textContent = '';
      youtubeAutoFillStatus.classList.add('hidden');
    } else {
      youtubeAutoFillStatus.textContent = message;
      youtubeAutoFillStatus.classList.remove('hidden');
    }
  }

  let ytAutoFillTimer = null;
  let lastFetchedVideoId = null;
  let ytFetchSeq = 0;

  [youtubeTitleInput, youtubeArtistInput, youtubeCategoryInput].forEach(el => {
    if (!el) return;
    el.addEventListener('input', () => {
      el.dataset.manualEdit = 'true';
    });
    el.addEventListener('change', () => {
      el.dataset.manualEdit = 'true';
    });
  });

  if (youtubeUrlInput) {
    youtubeUrlInput.addEventListener('input', () => {
      const urlVal = youtubeUrlInput.value.trim();
      const videoId = extractYoutubeVideoId(urlVal);
      if (ytAutoFillTimer) clearTimeout(ytAutoFillTimer);

      if (!videoId) {
        lastFetchedVideoId = null;
        setYoutubeAutoFillStatus('');
        return;
      }

      if (videoId === lastFetchedVideoId) return;

      setYoutubeAutoFillStatus('Fetching song info...');
      const currentSeq = ++ytFetchSeq;

      ytAutoFillTimer = setTimeout(async () => {
        const meta = await fetchYoutubeMetadata(urlVal);
        if (currentSeq !== ytFetchSeq) return;

        if (!meta) {
          setYoutubeAutoFillStatus('Could not auto-fetch info — please fill manually.');
          return;
        }

        lastFetchedVideoId = videoId;
        if (youtubeTitleInput && (!youtubeTitleInput.value.trim() || youtubeTitleInput.dataset.manualEdit !== 'true')) {
          youtubeTitleInput.value = meta.title;
        }
        if (youtubeArtistInput && (!youtubeArtistInput.value.trim() || youtubeArtistInput.dataset.manualEdit !== 'true')) {
          youtubeArtistInput.value = meta.artist;
        }
        if (meta.category && youtubeCategoryInput && youtubeCategoryInput.dataset.manualEdit !== 'true') {
          const hasCat = Array.from(youtubeCategoryInput.options).some(opt => opt.value === meta.category);
          if (hasCat) {
            resetCategorySelect(youtubeCategoryInput, youtubeCustomCategoryInput, meta.category);
          }
        }
        setYoutubeAutoFillStatus('Auto-filled title, artist & category.');
      }, 280);
    });
  }

  addYoutubeTrackBtn.addEventListener('click', () => {
    lastFetchedVideoId = null;
    ytFetchSeq++;
    if (youtubeTitleInput) {
      youtubeTitleInput.value = '';
      delete youtubeTitleInput.dataset.manualEdit;
    }
    if (youtubeArtistInput) {
      youtubeArtistInput.value = '';
      delete youtubeArtistInput.dataset.manualEdit;
    }
    if (youtubeCategoryInput) {
      delete youtubeCategoryInput.dataset.manualEdit;
    }
    if (youtubeUrlInput) youtubeUrlInput.value = '';
    setYoutubeAutoFillStatus('');
    resetCategorySelect(youtubeCategoryInput, youtubeCustomCategoryInput, getDefaultSelectedCategory());
    youtubeTrackDialog.showModal();
    youtubeUrlInput.focus();
  });

  cancelYoutubeTrackBtn.addEventListener('click', () => youtubeTrackDialog.close());

  youtubeTrackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitButton = youtubeTrackForm.querySelector('.youtube-dialog-submit');
    submitButton.disabled = true;

    try {
      const chosenCategory = resolveSelectedCategory(youtubeCategoryInput, youtubeCustomCategoryInput);
      const track = await engine.addYoutubeTrack(
        youtubeUrlInput.value,
        youtubeTitleInput.value,
        youtubeArtistInput.value,
        chosenCategory
      );
      addSavedTrackCard(track);
      youtubeTrackDialog.close();
      youtubeTrackForm.reset();
      setYoutubeAutoFillStatus('');
      showToast(`YouTube link saved to ${engine.getCategoryLabel(chosenCategory)}.`);
    } catch (error) {
      console.error('Could not save YouTube link:', error);
      showToast(error.message || 'Could not save this YouTube link.');
    } finally {
      submitButton.disabled = false;
    }
  });

  // Playlists Section (grouped by playlist/category)
  function renderFavoritePlaylists() {
    if (!playlistList || !favoritePlaylistCount) return;

    const playlistGroups = new Map();
    engine.tracks.forEach(track => {
      const key = getTrackCategory(track);
      const label = track.genre || engine.getCategoryLabel(key);
      if (!playlistGroups.has(key)) {
        playlistGroups.set(key, { key, label, tracks: [] });
      }
      playlistGroups.get(key).tracks.push(track);
    });

    const playlists = Array.from(playlistGroups.values());
    favoritePlaylistCount.textContent = `(${playlists.length})`;
    playlistList.innerHTML = '';

    if (playlists.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'playlist-empty';
      emptyEl.textContent = 'No playlists yet. Add songs in Tracks to create a playlist.';
      playlistList.appendChild(emptyEl);
      return;
    }

    playlists.forEach(group => {
      const songCount = group.tracks.length;
      const row = document.createElement('div');
      row.className = 'playlist-row';
      row.dataset.category = group.key;
      row.innerHTML = `
        <div class="playlist-thumb">
          <div class="avatar-silhouette"></div>
        </div>
        <div class="playlist-meta">
          <h4 class="playlist-name"></h4>
          <p class="playlist-count-label"></p>
        </div>
        <button class="playlist-play-btn" type="button" title="Play ${group.label}" aria-label="Play ${group.label}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polygon points="10 8 16 12 10 16 10 8" fill="currentColor"></polygon>
          </svg>
        </button>
      `;
      row.querySelector('.playlist-name').textContent = group.label;
      row.querySelector('.playlist-count-label').textContent = `${songCount} ${songCount === 1 ? 'song' : 'songs'} in this list`;

      row.addEventListener('click', () => {
        activeSidebarTab = 'tracks';
        sideBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === 'tracks'));
        switchRightPanel('tracks');
        getCategoryPills().forEach(p => p.classList.toggle('active', p.dataset.category === group.key));
        filterCardsByCategory(group.key);

        const firstTrack = group.tracks[0];
        if (firstTrack) {
          setPlayState(false);
          const selected = engine.selectTrackById(firstTrack.id);
          if (selected) {
            loadTrackMeta(selected, Boolean(selected.youtubeVideoId));
            setPlayState(true);
            showToast(`Playing playlist: ${group.label}`);
          }
        }
      });

      playlistList.appendChild(row);
    });
  }

  // ==========================================================================
  // LYRICS ENGINE (Auto-fetch + Local Editor + LRC Sync)
  // ==========================================================================
  const LYRICS_STORAGE_KEY = 'music2d-lyrics';
  const LYRICS_OFFSET_STORAGE_KEY = 'music2d-lyrics-offsets';
  let savedLyricsMap = (() => {
    try {
      return JSON.parse(localStorage.getItem(LYRICS_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  })();
  let savedLyricsOffsets = (() => {
    try {
      return JSON.parse(localStorage.getItem(LYRICS_OFFSET_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  })();
  let currentSyncedLyrics = [];
  let currentLyricsDuration = 0;
  let currentLyricsRawText = '';
  let lastActiveLyricIdx = -1;
  let lyricsFetchSeq = 0;

  function persistLyricsMap() {
    try {
      localStorage.setItem(LYRICS_STORAGE_KEY, JSON.stringify(savedLyricsMap));
    } catch (error) {
      console.error('Could not save lyrics:', error);
    }
  }

  function persistLyricsOffsets() {
    try {
      localStorage.setItem(LYRICS_OFFSET_STORAGE_KEY, JSON.stringify(savedLyricsOffsets));
    } catch (error) {
      console.error('Could not save lyric offsets:', error);
    }
  }

  function getTrackLyricOffset(trackId) {
    return trackId && Number.isFinite(savedLyricsOffsets[trackId]) ? savedLyricsOffsets[trackId] : 0;
  }

  function updateLyricOffsetUI(trackId) {
    if (!lyricSyncOffsetLabel) return;
    const offset = getTrackLyricOffset(trackId);
    lyricSyncOffsetLabel.textContent = offset > 0 ? `+${offset}s` : `${offset}s`;
  }

  function parseLyricsText(rawText) {
    const lines = String(rawText || '').split(/\r?\n/);
    const synced = [];
    const lrcRegex = /^\[(\d{1,2}):(\d{2}(?:\.\d{1,3})?)\]\s*(.*)$/;

    lines.forEach(line => {
      const match = line.match(lrcRegex);
      if (match) {
        const mins = parseInt(match[1], 10);
        const secs = parseFloat(match[2]);
        const text = match[3].trim();
        if (text) synced.push({ time: mins * 60 + secs, text });
      }
    });

    if (synced.length > 0) {
      synced.sort((a, b) => a.time - b.time);
      return { isSynced: true, lines: synced };
    }

    const plainLines = lines.map(l => l.trimEnd());
    return { isSynced: false, lines: plainLines };
  }

  function buildAutoTracedTimeline(plainLines, duration) {
    const nonEmptyIndices = [];
    let totalWeight = 0;

    plainLines.forEach((line, idx) => {
      if (line.trim()) {
        const weight = Math.max(8, line.trim().length);
        nonEmptyIndices.push({ idx, text: line, weight });
        totalWeight += weight;
      }
    });

    if (nonEmptyIndices.length === 0 || !duration || duration <= 0) return [];

    const introPad = Math.min(18, duration * 0.12);
    const outroPad = Math.min(14, duration * 0.10);
    const usableDuration = Math.max(1, duration - introPad - outroPad);

    let elapsedWeight = 0;
    return nonEmptyIndices.map(item => {
      const time = introPad + (elapsedWeight / totalWeight) * usableDuration;
      elapsedWeight += item.weight;
      return { time, text: item.text };
    });
  }

  function renderEmptyLyricsState() {
    currentSyncedLyrics = [];
    currentLyricsDuration = 0;
    currentLyricsRawText = '';
    lastActiveLyricIdx = -1;
    if (lyricsTrackMeta) lyricsTrackMeta.textContent = 'No song selected';
    if (lyricModeBadge) lyricModeBadge.classList.add('hidden');
    if (lyricsDisplay) {
      lyricsDisplay.innerHTML = '<p class="lyrics-placeholder">Add or select a song to view its lyrics.</p>';
    }
    if (lyricsEditorWrap) lyricsEditorWrap.classList.add('hidden');
    if (lyricsDisplay) lyricsDisplay.classList.remove('hidden');
  }

  function renderLyricsContent(rawText) {
    if (!lyricsDisplay) return;
    lyricsDisplay.innerHTML = '';
    lastActiveLyricIdx = -1;
    currentLyricsRawText = rawText || '';

    if (!rawText || !rawText.trim()) {
      currentSyncedLyrics = [];
      currentLyricsDuration = 0;
      if (lyricModeBadge) lyricModeBadge.classList.add('hidden');
      lyricsDisplay.innerHTML = '<p class="lyrics-placeholder">No lyrics yet for this song. Click <strong>Auto-fetch</strong> or <strong>+ Edit lyrics</strong>.</p>';
      return;
    }

    const parsed = parseLyricsText(rawText);
    const track = engine.getCurrentTrack();
    const duration = engine.trackDuration || (track ? track.duration : 0) || 0;
    currentLyricsDuration = duration;

    if (lyricModeBadge) {
      lyricModeBadge.classList.remove('hidden');
      lyricModeBadge.classList.toggle('is-synced', parsed.isSynced);
      lyricModeBadge.textContent = parsed.isSynced ? 'SYNCED' : 'EST';
      lyricModeBadge.title = parsed.isSynced
        ? 'Exact LRC timestamps'
        : 'Estimated timing from text length. Use Tap sync for exact timing.';
    }

    let timeline = [];
    if (parsed.isSynced) {
      timeline = parsed.lines;
    } else if (duration > 0) {
      timeline = buildAutoTracedTimeline(parsed.lines, duration);
    }

    if (timeline.length > 0) {
      currentSyncedLyrics = timeline;
      timeline.forEach((item, idx) => {
        const p = document.createElement('p');
        p.className = 'lyrics-line synced-line';
        p.dataset.index = idx;
        p.textContent = item.text;
        p.addEventListener('click', () => {
          const activeTrack = engine.getCurrentTrack();
          if (!activeTrack) return;
          const activeDur = engine.trackDuration || activeTrack.duration || 0;
          if (activeDur > 0) {
            engine.seek(item.time / activeDur);
            if (activeTrack.youtubeVideoId && _ytPlayer && typeof _ytPlayer.seekTo === 'function') {
              _ytPlayer.seekTo(item.time, true);
            }
            updateProgressUI();
          }
        });
        lyricsDisplay.appendChild(p);
      });
      syncActiveLyricLine(engine.trackTime || 0);
    } else {
      currentSyncedLyrics = [];
      parsed.lines.forEach(line => {
        const p = document.createElement('p');
        p.className = 'lyrics-line';
        p.textContent = line || '\u00A0';
        lyricsDisplay.appendChild(p);
      });
    }
  }

  function syncActiveLyricLine(currentTimeSec) {
    if (!lyricsDisplay) return;

    // If track duration just became available (e.g. YouTube/MP3 metadata loaded), rebuild auto-traced timeline
    const track = engine.getCurrentTrack();
    const duration = engine.trackDuration || (track ? track.duration : 0) || 0;
    if (currentLyricsRawText && currentSyncedLyrics.length === 0 && duration > 0) {
      renderLyricsContent(currentLyricsRawText);
      return;
    }
    if (currentLyricsRawText && duration > 0 && Math.abs(duration - currentLyricsDuration) > 2) {
      const parsed = parseLyricsText(currentLyricsRawText);
      if (!parsed.isSynced) {
        renderLyricsContent(currentLyricsRawText);
        return;
      }
    }

    if (currentSyncedLyrics.length === 0) return;

    const offsetSec = getTrackLyricOffset(track?.id);
    const adjustedTime = currentTimeSec - offsetSec;

    let activeIdx = -1;
    for (let i = 0; i < currentSyncedLyrics.length; i++) {
      if (adjustedTime >= currentSyncedLyrics[i].time) {
        activeIdx = i;
      } else {
        break;
      }
    }

    if (activeIdx === lastActiveLyricIdx) return;
    lastActiveLyricIdx = activeIdx;

    const lineEls = lyricsDisplay.querySelectorAll('.lyrics-line');
    lineEls.forEach((el, idx) => {
      const isActive = idx === activeIdx;
      const isPassed = activeIdx > -1 && idx < activeIdx;
      el.classList.toggle('active', isActive);
      el.classList.toggle('passed', isPassed);
      if (isActive) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    });
  }

  async function fetchLyricsForTrack(track, showFeedback = false) {
    if (!track) return;
    const seq = ++lyricsFetchSeq;
    const cleanArtist = (track.artist || '').replace(/^by\s+/i, '').trim();
    const cleanTitle = (track.title || '').trim();

    if (!cleanTitle || cleanArtist.toLowerCase() === 'local library' || cleanArtist.toLowerCase() === 'youtube') {
      if (showFeedback) showToast('Add artist & title first, or use + Edit lyrics.');
      return;
    }

    if (showFeedback && lyricsDisplay) {
      lyricsDisplay.innerHTML = '<p class="lyrics-placeholder">Searching lyrics...</p>';
    }

    try {
      const targetDur = engine.trackDuration || track.duration || 0;
      const durationParam = targetDur > 0 ? `&duration=${Math.round(targetDur)}` : '';
      const lrcUrl = `https://lrclib.net/api/get?artist_name=${encodeURIComponent(cleanArtist)}&track_name=${encodeURIComponent(cleanTitle)}${durationParam}`;
      const res = await fetch(lrcUrl);
      if (seq !== lyricsFetchSeq) return;

      if (res.ok) {
        const data = await res.json();
        const found = data.syncedLyrics || data.plainLyrics;
        if (found) {
          savedLyricsMap[track.id] = found;
          persistLyricsMap();
          if (engine.getCurrentTrack()?.id === track.id) {
            renderLyricsContent(found);
          }
          if (showFeedback) showToast(data.syncedLyrics ? 'Synced lyrics found!' : 'Lyrics found & saved!');
          return;
        }
      }

      // Fuzzy search on lrclib.net to find synced LRC even if title/artist formatting differs
      const baseTitle = cleanTitle.replace(/\s*[\(\[].*?[\)\]]/g, '').trim();
      const searchQueries = Array.from(new Set([
        `${cleanArtist} ${cleanTitle}`,
        baseTitle && baseTitle !== cleanTitle ? `${cleanArtist} ${baseTitle}` : '',
        cleanTitle,
        baseTitle
      ].filter(Boolean)));
      for (const q of searchQueries) {
        const searchRes = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`);
        if (seq !== lyricsFetchSeq) return;
        if (!searchRes.ok) continue;
        const results = await searchRes.json();
        if (!Array.isArray(results) || results.length === 0) continue;

        const withSynced = results.filter(item => item.syncedLyrics);
        const pool = withSynced.length > 0 ? withSynced : results.filter(item => item.plainLyrics);
        if (pool.length === 0) continue;

        let best = pool[0];
        if (targetDur > 0) {
          best = pool.reduce((prev, curr) => {
            const prevDiff = Math.abs((prev.duration || targetDur) - targetDur);
            const currDiff = Math.abs((curr.duration || targetDur) - targetDur);
            return currDiff < prevDiff ? curr : prev;
          });
        }
        const found = best.syncedLyrics || best.plainLyrics;
        if (found) {
          savedLyricsMap[track.id] = found;
          persistLyricsMap();
          if (engine.getCurrentTrack()?.id === track.id) {
            renderLyricsContent(found);
          }
          if (showFeedback) showToast(best.syncedLyrics ? 'Synced lyrics found!' : 'Lyrics found & saved!');
          return;
        }
      }
    } catch {
      // Fallback to lyrics.ovh
    }

    try {
      const ovhUrl = `https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTitle)}`;
      const res = await fetch(ovhUrl);
      if (seq !== lyricsFetchSeq) return;

      if (res.ok) {
        const data = await res.json();
        if (data && data.lyrics) {
          savedLyricsMap[track.id] = data.lyrics;
          persistLyricsMap();
          if (engine.getCurrentTrack()?.id === track.id) {
            renderLyricsContent(data.lyrics);
          }
          if (showFeedback) showToast('Lyrics found & saved!');
          return;
        }
      }
    } catch {
      // Ignore network failure
    }

    if (seq === lyricsFetchSeq && engine.getCurrentTrack()?.id === track.id) {
      renderLyricsContent(savedLyricsMap[track.id] || '');
      if (showFeedback) showToast('Lyrics not found online. You can paste them with + Edit lyrics.');
    }
  }

  function loadLyricsForTrack(track) {
    if (!track) {
      renderEmptyLyricsState();
      return;
    }

    if (lyricsTrackMeta) {
      lyricsTrackMeta.textContent = `${track.title} — ${track.artist}`;
    }
    updateLyricOffsetUI(track.id);
    if (lyricsEditorWrap) lyricsEditorWrap.classList.add('hidden');
    if (lyricsDisplay) lyricsDisplay.classList.remove('hidden');

    if (Object.prototype.hasOwnProperty.call(savedLyricsMap, track.id)) {
      renderLyricsContent(savedLyricsMap[track.id]);
    } else {
      renderLyricsContent('');
      if (track.src || track.youtubeVideoId) {
        fetchLyricsForTrack(track, false);
      }
    }
  }

  function adjustTrackLyricOffset(deltaSec) {
    const track = engine.getCurrentTrack();
    if (!track) return;
    savedLyricsOffsets[track.id] = deltaSec === 0 ? 0 : getTrackLyricOffset(track.id) + deltaSec;
    persistLyricsOffsets();
    updateLyricOffsetUI(track.id);
    lastActiveLyricIdx = -1;
    syncActiveLyricLine(engine.trackTime || 0);
  }

  if (lyricSyncMinus5Btn) {
    lyricSyncMinus5Btn.addEventListener('click', () => adjustTrackLyricOffset(-5));
  }

  if (lyricSyncMinusBtn) {
    lyricSyncMinusBtn.addEventListener('click', () => adjustTrackLyricOffset(-1));
  }

  if (lyricSyncOffsetLabel) {
    lyricSyncOffsetLabel.addEventListener('click', () => adjustTrackLyricOffset(0));
  }

  if (lyricSyncPlusBtn) {
    lyricSyncPlusBtn.addEventListener('click', () => adjustTrackLyricOffset(1));
  }

  if (lyricSyncPlus5Btn) {
    lyricSyncPlus5Btn.addEventListener('click', () => adjustTrackLyricOffset(5));
  }

  let isTapSyncing = false;
  let tapSyncLines = [];
  let tapSyncIndex = 0;
  let tapSyncStamps = [];

  function formatLrcTimestamp(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2).padStart(5, '0');
    return `[${mins < 10 ? '0' : ''}${mins}:${secs}]`;
  }

  function stopTapSync(saveResult = false) {
    const track = engine.getCurrentTrack();
    if (saveResult && track && tapSyncStamps.length > 0) {
      const lrcLines = tapSyncLines.map((text, idx) => {
        const stamp = tapSyncStamps[idx];
        return stamp !== undefined ? `${formatLrcTimestamp(stamp)} ${text}` : text;
      });
      const finalLrc = lrcLines.join('\n');
      savedLyricsMap[track.id] = finalLrc;
      savedLyricsOffsets[track.id] = 0;
      persistLyricsMap();
      persistLyricsOffsets();
      updateLyricOffsetUI(track.id);
      renderLyricsContent(finalLrc);
      showToast('Synced lyrics saved!');
    } else if (track) {
      renderLyricsContent(savedLyricsMap[track.id] || '');
    }

    isTapSyncing = false;
    tapSyncLines = [];
    tapSyncIndex = 0;
    tapSyncStamps = [];
    if (tapSyncBar) tapSyncBar.classList.add('hidden');
  }

  function highlightTapSyncTarget() {
    if (!lyricsDisplay) return;
    const lineEls = lyricsDisplay.querySelectorAll('.lyrics-line');
    lineEls.forEach((el, idx) => {
      el.classList.toggle('active', idx === tapSyncIndex);
      el.classList.toggle('passed', idx < tapSyncIndex);
      if (idx === tapSyncIndex) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    });
    if (tapSyncHint) {
      tapSyncHint.textContent = tapSyncIndex < tapSyncLines.length
        ? `Line ${tapSyncIndex + 1}/${tapSyncLines.length}: Tap Mark or Space`
        : 'All lines stamped! Click Done to save.';
    }
  }

  function markCurrentTapLine() {
    if (!isTapSyncing || tapSyncIndex >= tapSyncLines.length) return;
    tapSyncStamps[tapSyncIndex] = Math.max(0, engine.trackTime || 0);
    tapSyncIndex++;
    if (tapSyncIndex >= tapSyncLines.length) {
      stopTapSync(true);
    } else {
      highlightTapSyncTarget();
    }
  }

  if (tapSyncBtn) {
    tapSyncBtn.addEventListener('click', () => {
      if (isTapSyncing) {
        stopTapSync(true);
        return;
      }
      const track = engine.getCurrentTrack();
      if (!track) {
        showToast('No song selected.');
        return;
      }
      const raw = savedLyricsMap[track.id] || '';
      const plainLines = raw
        .split(/\r?\n/)
        .map(line => line.replace(/^\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*/, '').trim())
        .filter(Boolean);

      if (plainLines.length === 0) {
        showToast('Add lyrics first with + Edit lyrics or Auto-fetch.');
        return;
      }

      isTapSyncing = true;
      tapSyncLines = plainLines;
      tapSyncIndex = 0;
      tapSyncStamps = [];
      if (lyricsEditorWrap) lyricsEditorWrap.classList.add('hidden');
      if (lyricsDisplay) {
        lyricsDisplay.classList.remove('hidden');
        lyricsDisplay.innerHTML = '';
        plainLines.forEach(text => {
          const p = document.createElement('p');
          p.className = 'lyrics-line';
          p.textContent = text;
          lyricsDisplay.appendChild(p);
        });
      }
      if (tapSyncBar) tapSyncBar.classList.remove('hidden');
      highlightTapSyncTarget();
    });
  }

  if (tapSyncMarkBtn) {
    tapSyncMarkBtn.addEventListener('click', markCurrentTapLine);
  }

  if (tapSyncDoneBtn) {
    tapSyncDoneBtn.addEventListener('click', () => stopTapSync(true));
  }

  document.addEventListener('keydown', (e) => {
    if (!isTapSyncing) return;
    if (e.code === 'Space' || e.key === 'Enter') {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      markCurrentTapLine();
    }
  });

  if (fetchLyricsBtn) {
    fetchLyricsBtn.addEventListener('click', () => {
      const track = engine.getCurrentTrack();
      if (!track) {
        showToast('No song selected.');
        return;
      }
      fetchLyricsForTrack(track, true);
    });
  }

  if (editLyricsBtn) {
    editLyricsBtn.addEventListener('click', () => {
      const track = engine.getCurrentTrack();
      if (!track) {
        showToast('No song selected.');
        return;
      }
      if (lyricsTextarea) {
        lyricsTextarea.value = savedLyricsMap[track.id] || '';
      }
      if (lyricsDisplay) lyricsDisplay.classList.add('hidden');
      if (lyricsEditorWrap) lyricsEditorWrap.classList.remove('hidden');
      if (lyricsTextarea) lyricsTextarea.focus();
    });
  }

  if (cancelLyricsBtn) {
    cancelLyricsBtn.addEventListener('click', () => {
      if (lyricsEditorWrap) lyricsEditorWrap.classList.add('hidden');
      if (lyricsDisplay) lyricsDisplay.classList.remove('hidden');
    });
  }

  if (saveLyricsBtn) {
    saveLyricsBtn.addEventListener('click', () => {
      const track = engine.getCurrentTrack();
      if (!track) return;
      const text = lyricsTextarea ? lyricsTextarea.value.trim() : '';
      if (text) {
        savedLyricsMap[track.id] = text;
      } else {
        delete savedLyricsMap[track.id];
      }
      persistLyricsMap();
      renderLyricsContent(text);
      if (lyricsEditorWrap) lyricsEditorWrap.classList.add('hidden');
      if (lyricsDisplay) lyricsDisplay.classList.remove('hidden');
      showToast(text ? 'Lyrics saved!' : 'Lyrics cleared.');
    });
  }

  // ==========================================================================
  // EQUALIZER & PITCH PANEL
  // ==========================================================================
  const EQ_PRESETS = {
    flat: { bass: 0, mid: 0, treble: 0 },
    bass: { bass: 8, mid: -1, treble: 2 },
    extrabass: { bass: 15, mid: -2, treble: 2 },
    warm: { bass: 4, mid: 2, treble: -3 },
    vocal: { bass: -2, mid: 5, treble: 3 },
    acoustic: { bass: 3, mid: 2, treble: 4 },
    pop: { bass: 4, mid: -1, treble: 5 },
    lofi: { bass: 5, mid: 1, treble: -6 }
  };

  function updateEqSliderLabels(bass, mid, treble) {
    if (eqBassVal) eqBassVal.textContent = `${bass > 0 ? '+' : ''}${bass} dB`;
    if (eqMidVal) eqMidVal.textContent = `${mid > 0 ? '+' : ''}${mid} dB`;
    if (eqTrebleVal) eqTrebleVal.textContent = `${treble > 0 ? '+' : ''}${treble} dB`;
  }

  function applyEqBandValues(bass, mid, treble) {
    if (eqBassSlider) eqBassSlider.value = bass;
    if (eqMidSlider) eqMidSlider.value = mid;
    if (eqTrebleSlider) eqTrebleSlider.value = treble;
    engine.setEqualizerBand('bass', bass);
    engine.setEqualizerBand('mid', mid);
    engine.setEqualizerBand('treble', treble);
    updateEqSliderLabels(bass, mid, treble);
  }

  function clearActiveEqPreset() {
    if (!eqPresetsList) return;
    eqPresetsList.querySelectorAll('.eq-preset-btn').forEach(btn => btn.classList.remove('active'));
  }

  [
    [eqBassSlider, 'bass', eqBassVal],
    [eqMidSlider, 'mid', eqMidVal],
    [eqTrebleSlider, 'treble', eqTrebleVal]
  ].forEach(([slider, band, labelEl]) => {
    if (!slider) return;
    slider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10) || 0;
      engine.setEqualizerBand(band, val);
      if (labelEl) labelEl.textContent = `${val > 0 ? '+' : ''}${val} dB`;
      clearActiveEqPreset();
    });
  });

  if (eqPitchSlider) {
    eqPitchSlider.addEventListener('input', (e) => {
      applyPitchRate(e.target.value, true);
    });
  }

  if (eqPresetsList) {
    eqPresetsList.addEventListener('click', (e) => {
      const btn = e.target.closest('.eq-preset-btn');
      if (!btn) return;
      const preset = EQ_PRESETS[btn.dataset.preset];
      if (!preset) return;
      clearActiveEqPreset();
      btn.classList.add('active');
      applyEqBandValues(preset.bass, preset.mid, preset.treble);
      showToast(`EQ Preset: ${btn.textContent}`);
    });
  }

  if (pitchPresetsList) {
    pitchPresetsList.addEventListener('click', (e) => {
      const btn = e.target.closest('.pitch-preset-btn');
      if (!btn) return;
      const rate = parseFloat(btn.dataset.rate);
      if (!Number.isFinite(rate)) return;
      applyPitchRate(rate, true);
    });
  }

  if (resetEqBtn) {
    resetEqBtn.addEventListener('click', () => {
      clearActiveEqPreset();
      const flatBtn = eqPresetsList?.querySelector('[data-preset="flat"]');
      if (flatBtn) flatBtn.classList.add('active');
      applyEqBandValues(0, 0, 0);
      applyPitchRate(1.0, false);
      showToast('Equalizer & Pitch reset');
    });
  }

  function switchRightPanel(tab) {
    const isFocus = tab === 'vinyl';
    if (contentGrid) {
      contentGrid.classList.toggle('turntable-focus-mode', isFocus);
    }
    if (isFocus) return;

    const showLibrary = tab === 'tracks' || tab === 'favorites';
    const showEqualizer = tab === 'equalizer';
    if (homeLyricsPanel) homeLyricsPanel.classList.toggle('hidden', showLibrary || showEqualizer);
    if (tracksLibraryPanel) tracksLibraryPanel.classList.toggle('hidden', !showLibrary);
    if (equalizerPanel) equalizerPanel.classList.toggle('hidden', !showEqualizer);

    const isFavorites = tab === 'favorites';
    if (libraryPanelTitle) {
      libraryPanelTitle.innerHTML = isFavorites ? 'Favorite<br>Songs' : 'Music<br>Playlist';
    }
    if (libraryTrackActions) {
      libraryTrackActions.classList.toggle('hidden', isFavorites);
    }
    if (categoryPillsList) {
      categoryPillsList.classList.toggle('hidden', isFavorites);
    }
  }

  // Search input filtering
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    clearSearchBtn.classList.toggle('hidden', query.length === 0);

    if (query.length > 0) {
      switchRightPanel('tracks');
      sideBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === 'tracks'));
      activeSidebarTab = 'tracks';
    }

    getAlbumCards().forEach(card => {
      const title = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
      const artist = card.querySelector('.card-artist')?.textContent.toLowerCase() || '';
      const match = title.includes(query) || artist.includes(query);
      card.style.display = match ? 'flex' : 'none';
    });
    updateEmptyFilterState(
      'No Matching Songs',
      `No songs matched "${e.target.value.trim()}".`
    );
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    const activeCategory = document.querySelector('.cat-pill.active')?.dataset.category || 'all';
    filterCardsByCategory(activeCategory);
  });

  // Sidebar navigation feedback
  const sideBtns = document.querySelectorAll('.side-btn');
  sideBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sideBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeSidebarTab = btn.dataset.tab || 'home';

      if (activeSidebarTab === 'favorites') {
        switchRightPanel('favorites');
        let favCount = 0;
        getAlbumCards().forEach(card => {
          const isFav = favoriteTrackIds.has(card.dataset.trackId);
          card.style.display = isFav ? 'flex' : 'none';
          if (isFav) favCount++;
        });
        updateEmptyFilterState(
          'No Favorite Songs',
          'Click the ♥ button on any song card to add it to Favorites.'
        );
        showToast(favCount > 0 ? `Favorites (${favCount})` : 'No favorite songs yet');
      } else if (activeSidebarTab === 'tracks') {
        switchRightPanel('tracks');
        const activeCategory = document.querySelector('.cat-pill.active')?.dataset.category || 'all';
        filterCardsByCategory(activeCategory);
        showToast('View: Tracks & Playlist');
      } else if (activeSidebarTab === 'home') {
        switchRightPanel('home');
        showToast('View: Home (Lyrics)');
      } else if (activeSidebarTab === 'vinyl') {
        switchRightPanel('vinyl');
        showToast('Turntable Focus Mode');
      } else if (activeSidebarTab === 'equalizer') {
        switchRightPanel('equalizer');
        showToast('View: Equalizer & Pitch');
      } else {
        showToast(`View: ${btn.getAttribute('title')}`);
      }
    });
  });

  // Toast Helper
  let toastTimer = null;
  function showToast(message) {
    if (!toastPopup) return;
    toastMsg.textContent = message;
    toastPopup.classList.remove('hidden');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastPopup.classList.add('hidden');
    }, 2800);
  }

  // ==========================================================================
  // INITIALIZATION
  // ==========================================================================
  engine.onTrackEnded = () => {
    // For YouTube tracks, track-ended is handled by onYtStateChange.
    // This callback fires only for local/synth tracks.
    setPlayState(false);
    const track = engine.nextTrack();
    loadTrackMeta(track, false);
    setPlayState(true);
  };
  engine.onTrackDurationChange = updateProgressUI;
  engine.onPlaybackError = (error) => {
    console.error('Audio playback failed:', error);
    setPlayState(false);
    showToast('Could not play this audio file. Check the file path and format.');
  };

  function renderLibraryCards() {
    albumCardsRow.innerHTML = '';
    engine.tracks.forEach(addSavedTrackCard);

    if (engine.tracks.length === 0) {
      renderEmptyPlayerState();
    } else {
      const current = engine.getCurrentTrack() || engine.tracks[0];
      loadTrackMeta(current, false);
    }
    updateLibraryEmptyState();
    renderFavoritePlaylists();
  }

  engine.loadLocalTracks()
    .then(() => {
      renderLibraryCards();
    })
    .catch(error => {
      console.error('Could not restore saved local tracks:', error);
      showToast('Could not load saved songs. Check this browser’s storage settings.');
      renderLibraryCards();
    });

  generateWaveform();
  updateProgressUI();

  // Set default initial state to playing or ready
  // In the user's reference image, the track is at 1:54 / 3:35 and paused/playing
  // We start ready, tonearm in position
  vinylRecord.classList.add('paused');
  tonearmWand.classList.add('playing'); // Positioned on vinyl as in screenshot
  updateProgressUI();

  console.log('MUSIC2D Retro Vinyl Player Loaded Successfully.');
});
