(() => {
  const pages = Array.from(document.querySelectorAll("[data-page]"));
  const navigationLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const settingsStorageKey = "visionbridge.settings.v1";
  const languageValues = ["en-US", "es-ES", "fr-FR"];
  const textSizeValues = ["default", "large", "larger"];
  const defaultSettings = {
    voiceEnabled: true,
    voiceURI: "",
    language: "en-US",
    speechRate: 1,
    speechVolume: 1,
    muted: false,
    visualEnabled: true,
    hearingEnabled: true,
    captionsEnabled: true,
    soundNotificationsEnabled: true,
    textSize: "default",
    highContrast: false,
    reducedMotion: false
  };
  const pageTitles = {
    home: "VisionBridge AI | Assistive technology concept",
    visual: "Visual Assistance | VisionBridge AI",
    hearing: "Hearing Assistance | VisionBridge AI",
    settings: "Assistant & accessibility settings | VisionBridge AI",
    about: "About | VisionBridge AI"
  };
  const soundSamples = [
    { category: "doorbell", label: "Doorbell", message: "Doorbell detected.", important: false },
    { category: "alarm", label: "Alarm", message: "Alarm detected.", important: true },
    { category: "siren", label: "Siren", message: "Siren detected.", important: true },
    { category: "dog", label: "Dog barking", message: "Dog barking detected.", important: false },
    { category: "horn", label: "Vehicle horn", message: "Vehicle horn detected.", important: false }
  ];
  const transcriptSamples = {
    "en-US": ["Good morning!", "How are you?"],
    "es-ES": ["¡Buenos días!", "¿Cómo estás?"],
    "fr-FR": ["Bonjour !", "Comment allez-vous ?"]
  };
  const testSpeechSamples = {
    "en-US": "Hello! This is a sample from the VisionBridge voice assistant.",
    "es-ES": "¡Hola! Esta es una muestra del asistente de voz VisionBridge.",
    "fr-FR": "Bonjour ! Ceci est un exemple de l’assistant vocal VisionBridge."
  };
  const soundHistory = [
    { ...soundSamples[0], time: "10:46 AM" },
    { ...soundSamples[1], time: "10:42 AM" },
    { ...soundSamples[2], time: "10:37 AM" },
    { ...soundSamples[3], time: "10:34 AM" },
    { ...soundSamples[4], time: "10:29 AM" }
  ];
  let settings = readSettings();
  let availableVoices = [];
  let activeUtterance = null;
  let nextSoundIndex = 0;
  let previewSequence = 0;
  let captionTimer = null;
  let captionIndex = 0;
  let captionState = "ready";
  let hearingControls = { applySettings() {}, syncLanguage() {} };

  function setSettingsStatus(message) {
    const status = document.querySelector("#settings-status");
    if (status) {
      status.textContent = message;
    }
  }

  function normalizeSettings(value) {
    const stored = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    const numberInRange = (candidate, minimum, maximum, fallback) => {
      const number = Number(candidate);
      return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
    };

    return {
      voiceEnabled: typeof stored.voiceEnabled === "boolean" ? stored.voiceEnabled : defaultSettings.voiceEnabled,
      voiceURI: typeof stored.voiceURI === "string" ? stored.voiceURI : defaultSettings.voiceURI,
      language: languageValues.includes(stored.language) ? stored.language : defaultSettings.language,
      speechRate: numberInRange(stored.speechRate, 0.6, 1.6, defaultSettings.speechRate),
      speechVolume: numberInRange(stored.speechVolume, 0, 1, defaultSettings.speechVolume),
      muted: typeof stored.muted === "boolean" ? stored.muted : defaultSettings.muted,
      visualEnabled: typeof stored.visualEnabled === "boolean" ? stored.visualEnabled : defaultSettings.visualEnabled,
      hearingEnabled: typeof stored.hearingEnabled === "boolean" ? stored.hearingEnabled : defaultSettings.hearingEnabled,
      captionsEnabled: typeof stored.captionsEnabled === "boolean" ? stored.captionsEnabled : defaultSettings.captionsEnabled,
      soundNotificationsEnabled: typeof stored.soundNotificationsEnabled === "boolean"
        ? stored.soundNotificationsEnabled
        : defaultSettings.soundNotificationsEnabled,
      textSize: textSizeValues.includes(stored.textSize) ? stored.textSize : defaultSettings.textSize,
      highContrast: typeof stored.highContrast === "boolean" ? stored.highContrast : defaultSettings.highContrast,
      reducedMotion: typeof stored.reducedMotion === "boolean" ? stored.reducedMotion : defaultSettings.reducedMotion
    };
  }

  function readSettings() {
    let serialized;
    try {
      serialized = window.localStorage.getItem(settingsStorageKey);
    } catch (error) {
      console.error("Could not read VisionBridge AI settings from local storage.", error);
      setSettingsStatus("Browser storage is unavailable. Settings will apply only until this page is closed.");
      return { ...defaultSettings };
    }

    if (!serialized) {
      return { ...defaultSettings };
    }

    try {
      const parsed = JSON.parse(serialized);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        setSettingsStatus("Saved settings were invalid. Default settings have been loaded.");
        return { ...defaultSettings };
      }
      return normalizeSettings(parsed);
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
      console.error("Saved VisionBridge AI settings could not be parsed.", error);
      setSettingsStatus("Saved settings could not be read. Default settings have been loaded.");
      return { ...defaultSettings };
    }
  }

  function saveSettings() {
    try {
      window.localStorage.setItem(settingsStorageKey, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error("Could not save VisionBridge AI settings to local storage.", error);
      return false;
    }
  }

  function announceSettingsChange(message) {
    const saved = saveSettings();
    setSettingsStatus(saved
      ? `${message} Settings saved in this browser.`
      : `${message} Settings apply for now, but this browser could not save them.`);
  }

  function setAssistantStatus(message) {
    document.querySelectorAll("[data-assistant-status]").forEach((status) => {
      status.textContent = message;
    });
  }

  function showAssistantResponse(text) {
    document.querySelectorAll("[data-assistant-response]").forEach((response) => {
      response.textContent = text;
      response.hidden = false;
    });
  }

  function speechIsSupported() {
    const synthesis = window.speechSynthesis;
    return Boolean(synthesis && typeof synthesis.speak === "function" && typeof synthesis.cancel === "function" &&
      typeof window.SpeechSynthesisUtterance === "function");
  }

  function voiceIdentifier(voice) {
    return voice.voiceURI || `${voice.name}|${voice.lang}`;
  }

  function cancelSpeech() {
    if (speechIsSupported() && typeof window.speechSynthesis.cancel === "function") {
      activeUtterance = null;
      window.speechSynthesis.cancel();
    }
  }

  function speakText(text) {
    showAssistantResponse(text);

    if (!settings.voiceEnabled) {
      setAssistantStatus("Voice Assistant is off. The response is shown as text only.");
      return;
    }
    if (settings.muted) {
      setAssistantStatus("Voice Assistant is muted. The response is shown as text only.");
      return;
    }
    if (!speechIsSupported()) {
      setAssistantStatus("Speech synthesis is not supported in this browser. The response is shown as text only.");
      return;
    }

    cancelSpeech();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = settings.language;
    utterance.rate = settings.speechRate;
    utterance.volume = settings.speechVolume;

    const selectedVoice = availableVoices.find((voice) => voiceIdentifier(voice) === settings.voiceURI);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      if (activeUtterance === utterance) {
        setAssistantStatus(`Speaking sample in ${settings.language}.`);
      }
    };
    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
        setAssistantStatus("Sample speech finished.");
      }
    };
    utterance.onerror = (event) => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
        setAssistantStatus(`Speech playback failed (${event.error || "unknown error"}). The response remains available as text.`);
      }
    };

    activeUtterance = utterance;
    setAssistantStatus("Starting sample speech…");
    try {
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      activeUtterance = null;
      console.error("Browser speech synthesis could not start playback.", error);
      setAssistantStatus("Speech playback could not start in this browser. The response remains available as text.");
    }
  }

  function replayActiveSpeech() {
    if (!activeUtterance) {
      return;
    }
    const text = activeUtterance.text;
    cancelSpeech();
    speakText(text);
  }

  function renderRoute(moveFocus) {
    const requestedRoute = window.location.hash.slice(1) || "home";
    const activePage = pages.find((page) => page.id === requestedRoute) || pages[0];
    const activeRoute = activePage.id;

    pages.forEach((page) => {
      page.hidden = page !== activePage;
    });

    navigationLinks.forEach((link) => {
      if (link.dataset.nav === activeRoute) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    document.title = pageTitles[activeRoute] || pageTitles.home;

    if (moveFocus) {
      window.scrollTo(0, 0);
      const heading = activePage.querySelector(".module-disabled-message:not([hidden]) h1") ||
        activePage.querySelector("h1[tabindex='-1']");
      if (heading) {
        heading.focus({ preventScroll: true });
      }
    }
  }

  function initializeHearingDemo() {
    const captionText = document.querySelector("#caption-text");
    const captionStatus = document.querySelector("#caption-status");
    const captionToggle = document.querySelector("#caption-toggle");
    const captionLanguage = document.querySelector("#caption-language");
    const captionsSample = document.querySelector("#captions-sample");
    const captionsDisabledMessage = document.querySelector("#captions-disabled-message");
    const historyFilter = document.querySelector("#history-filter");
    const historyList = document.querySelector("#history-list");
    const historySummary = document.querySelector("#history-summary");
    const historyStatus = document.querySelector("#history-status");
    const clearHistoryButton = document.querySelector("#clear-history");
    const currentSound = document.querySelector("#current-sound");
    const soundNotificationsDisabledMessage = document.querySelector("#sound-notifications-disabled-message");
    const currentSoundIcon = document.querySelector("#current-sound-icon");
    const currentSoundLabel = document.querySelector("#current-sound-label");
    const currentSoundMessage = document.querySelector("#current-sound-message");
    const currentSoundTime = document.querySelector("#current-sound-time");
    const currentSoundPriority = document.querySelector("#current-sound-priority");
    const previewSoundButton = document.querySelector("#preview-sound");

    if (!captionText || !captionStatus || !captionToggle || !captionLanguage || !captionsSample ||
        !historyFilter || !historyList || !historySummary || !currentSound || !previewSoundButton ||
        !clearHistoryButton || !historyStatus) {
      console.error("Hearing Assistance controls are incomplete; sample interactions were not initialized.");
      return { applySettings() {}, syncLanguage() {} };
    }

    function selectedTranscript() {
      return transcriptSamples[captionLanguage.value] || transcriptSamples["en-US"];
    }

    function updateCaptionButton(label, icon, pressed) {
      const buttonLabel = captionToggle.querySelector("span");
      const iconUse = captionToggle.querySelector("use");
      if (buttonLabel && iconUse) {
        buttonLabel.textContent = label;
        iconUse.setAttribute("href", `#sound-icon-${icon}`);
      }
      captionToggle.setAttribute("aria-pressed", String(pressed));
    }

    function resetCaptionSample() {
      if (captionTimer !== null) {
        window.clearInterval(captionTimer);
        captionTimer = null;
      }

      captionState = "ready";
      captionIndex = 0;
      captionText.lang = captionLanguage.value;
      captionText.textContent = selectedTranscript().join(" ");
      captionStatus.textContent = "Sample ready · not live";
      updateCaptionButton("Play sample", "play", false);
    }

    function startCaptionSample() {
      const chunks = selectedTranscript();
      captionState = "playing";
      captionStatus.textContent = "Playing stored sample · not live";
      updateCaptionButton("Pause sample", "pause", true);
      captionTimer = window.setInterval(() => {
        const separator = captionIndex === 0 ? "" : " ";
        captionText.textContent += `${separator}${chunks[captionIndex]}`;
        captionIndex += 1;

        if (captionIndex >= chunks.length) {
          window.clearInterval(captionTimer);
          captionTimer = null;
          captionState = "complete";
          captionStatus.textContent = "Sample complete · not live";
          updateCaptionButton("Replay sample", "play", false);
        }
      }, 1050);
    }

    captionToggle.addEventListener("click", () => {
      if (!settings.captionsEnabled) {
        return;
      }
      if (captionState === "playing") {
        window.clearInterval(captionTimer);
        captionTimer = null;
        captionState = "paused";
        captionStatus.textContent = "Sample paused · not live";
        updateCaptionButton("Resume sample", "play", false);
        return;
      }

      if (captionState === "paused") {
        startCaptionSample();
        return;
      }

      captionText.textContent = "";
      captionIndex = 0;
      startCaptionSample();
    });

    captionLanguage.addEventListener("change", () => {
      settings.language = languageValues.includes(captionLanguage.value) ? captionLanguage.value : "en-US";
      const languageControl = document.querySelector("#setting-language");
      if (languageControl) {
        languageControl.value = settings.language;
      }
      resetCaptionSample();
      announceSettingsChange(`Language set to ${settings.language}.`);
      replayActiveSpeech();
    });

    function renderCurrentSound(sample, time) {
      currentSound.classList.toggle("current-sound--important", sample.important);
      currentSoundIcon.className = `sound-icon sound-icon--${sample.category}`;
      currentSoundIcon.querySelector("use").setAttribute("href", `#sound-icon-${sample.category}`);
      currentSoundLabel.textContent = `${sample.label.toUpperCase()} · SAMPLE`;
      currentSoundMessage.textContent = sample.message;
      currentSoundTime.textContent = `Sample event · ${time}`;
      currentSoundPriority.hidden = !sample.important;
    }

    function createHistoryEntry(sample) {
      const item = document.createElement("li");
      item.className = `history-item${sample.important ? " history-item--important" : ""}`;

      const icon = document.createElement("span");
      icon.className = "history-item__icon";
      icon.setAttribute("aria-hidden", "true");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", `#sound-icon-${sample.category}`);
      svg.appendChild(use);
      icon.appendChild(svg);

      const content = document.createElement("div");
      content.className = "history-item__content";
      const message = document.createElement("div");
      message.className = "history-item__message";
      const title = document.createElement("strong");
      title.textContent = sample.message;
      const category = document.createElement("span");
      category.textContent = sample.label;
      message.append(title, category);

      if (sample.important) {
        const importance = document.createElement("span");
        importance.className = "history-item__importance";
        importance.textContent = "Important";
        message.appendChild(importance);
      }

      const time = document.createElement("time");
      time.className = "history-item__time";
      time.textContent = sample.time;
      content.append(message, time);
      item.append(icon, content);
      return item;
    }

    function renderHistory() {
      const filter = historyFilter.value;
      const visibleSamples = soundHistory.filter((sample) => {
        if (filter === "important") {
          return sample.important;
        }
        return filter === "all" || sample.category === filter;
      });

      historyList.replaceChildren();
      if (visibleSamples.length === 0) {
        const empty = document.createElement("li");
        empty.className = "history-empty";
        empty.textContent = "No sample events in this category.";
        historyList.appendChild(empty);
      } else {
        visibleSamples.forEach((sample) => historyList.appendChild(createHistoryEntry(sample)));
      }

      historySummary.textContent = `${visibleSamples.length} predefined sample ${visibleSamples.length === 1 ? "event" : "events"}`;
    }

    function applySettings() {
      captionsSample.hidden = !settings.captionsEnabled;
      captionsDisabledMessage.hidden = settings.captionsEnabled;
      captionToggle.disabled = !settings.captionsEnabled;
      currentSound.hidden = !settings.soundNotificationsEnabled;
      soundNotificationsDisabledMessage.hidden = settings.soundNotificationsEnabled;
      previewSoundButton.disabled = !settings.soundNotificationsEnabled;

      if (!settings.captionsEnabled && captionTimer !== null) {
        window.clearInterval(captionTimer);
        captionTimer = null;
        captionState = "ready";
        captionIndex = 0;
        captionStatus.textContent = "Captions are off · sample paused";
        updateCaptionButton("Play sample", "play", false);
      }
    }

    function syncLanguage() {
      if (captionLanguage.value !== settings.language) {
        captionLanguage.value = settings.language;
      }
      resetCaptionSample();
    }

    historyFilter.addEventListener("change", renderHistory);
    clearHistoryButton.addEventListener("click", () => {
      soundHistory.splice(0, soundHistory.length);
      renderHistory();
      historyStatus.textContent = "Sample notification history cleared.";
    });

    previewSoundButton.addEventListener("click", () => {
      if (!settings.soundNotificationsEnabled) {
        return;
      }
      nextSoundIndex = (nextSoundIndex + 1) % soundSamples.length;
      previewSequence += 1;
      const sample = {
        ...soundSamples[nextSoundIndex],
        time: `Preview ${String(previewSequence).padStart(2, "0")}`
      };
      soundHistory.unshift(sample);
      if (soundHistory.length > 10) {
        soundHistory.pop();
      }
      renderCurrentSound(sample, sample.time);
      renderHistory();
      historyStatus.textContent = `${sample.message} This is a predefined sample alert.`;
    });

    resetCaptionSample();
    renderHistory();
    return { applySettings, syncLanguage };
  }

  function initializeVisualDemo() {
    const sampleSelect = document.querySelector("#visual-sample-select");
    const summary = document.querySelector("#visual-sample-summary");
    const objects = document.querySelector("#visual-objects");
    const text = document.querySelector("#visual-text");
    const depth = document.querySelector("#visual-depth");

    if (!sampleSelect || !summary || !objects || !text || !depth) {
      console.error("Visual Assistance sample controls are incomplete; sample interactions were not initialized.");
      return;
    }

    const visualSamples = {
      desk: {
        summary: "A study desk example with sample object labels, printed text, and an illustrative depth cue.",
        objects: "Desk · chair · notebook",
        text: "Notebook cover: “Daily notes”",
        depth: "Objects are shown at varied relative distances; no measurements are provided."
      },
      street: {
        summary: "A street-scene example with sample object labels, sign text, and a cautious spatial description.",
        objects: "Street sign · pedestrian signal · vehicle",
        text: "Street sign: “Park Avenue”",
        depth: "The vehicle is presented as farther away than the sign; no distance is measured."
      }
    };

    function selectedSample() {
      return visualSamples[sampleSelect.value] || visualSamples.desk;
    }

    function renderVisualSample() {
      const sample = selectedSample();
      summary.textContent = sample.summary;
      objects.textContent = sample.objects;
      text.textContent = sample.text;
      depth.textContent = sample.depth;
    }

    sampleSelect.addEventListener("change", renderVisualSample);
    document.querySelectorAll("[data-voice-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const sample = selectedSample();
        if (button.dataset.voiceAction === "read-text") {
          speakText(sample.text);
          return;
        }
        speakText(`Visual sample. ${sample.summary} Objects in this example: ${sample.objects}. ${sample.depth}`);
      });
    });

    renderVisualSample();
  }

  function populateVoiceOptions() {
    const voiceSelect = document.querySelector("#voice-select");
    const supportNote = document.querySelector("#speech-support-note");
    if (!voiceSelect || !supportNote) {
      return;
    }

    if (!speechIsSupported()) {
      voiceSelect.disabled = true;
      supportNote.textContent = "This browser does not support speech synthesis. Assistant responses will remain visible as text.";
      return;
    }

    try {
      availableVoices = window.speechSynthesis.getVoices();
    } catch (error) {
      availableVoices = [];
      console.error("The browser could not provide its speech voices.", error);
      supportNote.textContent = "The browser could not list speech voices. The system default may still be available.";
    }

    const savedVoiceURI = settings.voiceURI;
    voiceSelect.replaceChildren(new Option("System default", ""));
    availableVoices.forEach((voice) => {
      const option = new Option(`${voice.name} (${voice.lang})`, voiceIdentifier(voice));
      voiceSelect.add(option);
    });

    const savedVoiceAvailable = availableVoices.some((voice) => voiceIdentifier(voice) === savedVoiceURI);
    if (savedVoiceURI && !savedVoiceAvailable) {
      voiceSelect.add(new Option("Previously selected voice is unavailable", savedVoiceURI));
      supportNote.textContent = "The saved voice is unavailable in this browser. Choose another voice or System default.";
    } else if (availableVoices.length === 0) {
      supportNote.textContent = "No selectable voices are currently listed. The browser may still provide its system default.";
    } else {
      supportNote.textContent = "Voice output uses browser-provided speech synthesis; available voices vary by device and language.";
    }
    voiceSelect.value = savedVoiceURI;
  }

  function initializeAccessibilitySettings() {
    const root = document.documentElement;
    const elements = {
      voiceEnabled: document.querySelector("#voice-enabled"),
      voiceURI: document.querySelector("#voice-select"),
      language: document.querySelector("#setting-language"),
      speechRate: document.querySelector("#speech-rate"),
      speechVolume: document.querySelector("#speech-volume"),
      muted: document.querySelector("#voice-muted"),
      visualEnabled: document.querySelector("#visual-enabled"),
      hearingEnabled: document.querySelector("#hearing-enabled"),
      captionsEnabled: document.querySelector("#captions-enabled"),
      soundNotificationsEnabled: document.querySelector("#sound-notifications-enabled"),
      highContrast: document.querySelector("#contrast-toggle"),
      reducedMotion: document.querySelector("#motion-toggle"),
      testVoice: document.querySelector("#test-voice"),
      resetButton: document.querySelector("#settings-reset")
    };
    const requiredControls = Object.values(elements);
    if (requiredControls.some((element) => !element)) {
      console.error("Accessibility settings controls are incomplete; settings interactions were not initialized.");
      return;
    }

    function setToggleState(key, stateId) {
      elements[key].checked = settings[key];
      document.querySelector(`#${stateId}`).textContent = settings[key] ? "On" : "Off";
    }

    function applySettingsToInterface() {
      root.dataset.textSize = settings.textSize;
      if (settings.highContrast) {
        root.dataset.contrast = "high";
      } else {
        delete root.dataset.contrast;
      }
      if (settings.reducedMotion) {
        root.dataset.motion = "reduced";
      } else {
        delete root.dataset.motion;
      }

      setToggleState("voiceEnabled", "voice-enabled-state");
      setToggleState("muted", "voice-muted-state");
      setToggleState("visualEnabled", "visual-enabled-state");
      setToggleState("hearingEnabled", "hearing-enabled-state");
      setToggleState("captionsEnabled", "captions-enabled-state");
      setToggleState("soundNotificationsEnabled", "sound-notifications-enabled-state");
      setToggleState("highContrast", "contrast-state");
      setToggleState("reducedMotion", "motion-state");

      elements.voiceURI.value = settings.voiceURI;
      elements.language.value = settings.language;
      elements.speechRate.value = String(settings.speechRate);
      elements.speechVolume.value = String(settings.speechVolume);
      document.querySelector("#speech-rate-value").value = `${settings.speechRate.toFixed(1)}×`;
      document.querySelector("#speech-volume-value").value = `${Math.round(settings.speechVolume * 100)}%`;

      document.querySelectorAll("[data-text-choice]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.textChoice === settings.textSize));
      });

      const visualContent = document.querySelector('[data-module-content="visual"]');
      const visualDisabled = document.querySelector("#visual-disabled");
      const hearingContent = document.querySelector('[data-module-content="hearing"]');
      const hearingDisabled = document.querySelector("#hearing-disabled");
      visualContent.hidden = !settings.visualEnabled;
      visualDisabled.hidden = settings.visualEnabled;
      hearingContent.hidden = !settings.hearingEnabled;
      hearingDisabled.hidden = settings.hearingEnabled;
      hearingControls.applySettings();
    }

    function updatePreference(key, value, message, restartSpeech) {
      settings[key] = value;
      applySettingsToInterface();
      announceSettingsChange(message);
      if (restartSpeech) {
        replayActiveSpeech();
      }
    }

    function bindToggle(key, message, onChange) {
      elements[key].addEventListener("change", () => {
        const enabled = elements[key].checked;
        updatePreference(key, enabled, `${message} ${enabled ? "On" : "Off"}.`);
        if (onChange) {
          onChange(enabled);
        }
      });
    }

    elements.voiceEnabled.addEventListener("change", () => {
      settings.voiceEnabled = elements.voiceEnabled.checked;
      applySettingsToInterface();
      if (!settings.voiceEnabled) {
        cancelSpeech();
        setAssistantStatus("Voice Assistant is off.");
      } else {
        setAssistantStatus("Voice Assistant enabled. Ready for a sample.");
      }
      announceSettingsChange(`Voice Assistant ${settings.voiceEnabled ? "On" : "Off"}.`);
    });
    elements.muted.addEventListener("change", () => {
      settings.muted = elements.muted.checked;
      applySettingsToInterface();
      if (settings.muted) {
        cancelSpeech();
        setAssistantStatus("Voice Assistant muted. Speech playback stopped.");
      } else {
        setAssistantStatus("Voice Assistant unmuted.");
      }
      announceSettingsChange(`Voice Assistant mute ${settings.muted ? "On" : "Off"}.`);
    });
    elements.language.addEventListener("change", () => {
      settings.language = languageValues.includes(elements.language.value) ? elements.language.value : "en-US";
      applySettingsToInterface();
      hearingControls.syncLanguage();
      announceSettingsChange(`Language set to ${settings.language}.`);
      replayActiveSpeech();
    });
    elements.voiceURI.addEventListener("change", () => {
      settings.voiceURI = elements.voiceURI.value;
      announceSettingsChange("Voice selection updated.");
      replayActiveSpeech();
    });
    elements.speechRate.addEventListener("input", () => {
      settings.speechRate = Number(elements.speechRate.value);
      document.querySelector("#speech-rate-value").value = `${settings.speechRate.toFixed(1)}×`;
    });
    elements.speechRate.addEventListener("change", () => {
      announceSettingsChange(`Speaking speed set to ${settings.speechRate.toFixed(1)}×.`);
      replayActiveSpeech();
    });
    elements.speechVolume.addEventListener("input", () => {
      settings.speechVolume = Number(elements.speechVolume.value);
      document.querySelector("#speech-volume-value").value = `${Math.round(settings.speechVolume * 100)}%`;
    });
    elements.speechVolume.addEventListener("change", () => {
      announceSettingsChange(`Speech volume set to ${Math.round(settings.speechVolume * 100)}%.`);
      replayActiveSpeech();
    });

    bindToggle("visualEnabled", "Visual Assistance", null);
    bindToggle("hearingEnabled", "Hearing Assistance", null);
    bindToggle("captionsEnabled", "Captions", (enabled) => {
      if (!enabled) {
        const captionStatus = document.querySelector("#caption-status");
        if (captionStatus) {
          captionStatus.textContent = "Captions are off · sample paused";
        }
      } else {
        hearingControls.syncLanguage();
      }
    });
    bindToggle("soundNotificationsEnabled", "Sound notifications", null);
    bindToggle("highContrast", "High contrast", null);
    bindToggle("reducedMotion", "Reduced motion", null);

    document.querySelectorAll("[data-text-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        settings.textSize = textSizeValues.includes(button.dataset.textChoice)
          ? button.dataset.textChoice
          : defaultSettings.textSize;
        applySettingsToInterface();
        announceSettingsChange(`Text size set to ${settings.textSize}.`);
      });
    });

    elements.testVoice.addEventListener("click", () => {
      speakText(testSpeechSamples[settings.language] || testSpeechSamples["en-US"]);
    });

    elements.resetButton.addEventListener("click", () => {
      cancelSpeech();
      settings = { ...defaultSettings };
      applySettingsToInterface();
      hearingControls.syncLanguage();
      setAssistantStatus("Ready for a sample.");
      const saved = saveSettings();
      setSettingsStatus(saved
        ? "All settings have been reset to defaults and saved in this browser."
        : "Settings were reset for now, but this browser could not save them.");
    });

    populateVoiceOptions();
    applySettingsToInterface();
    hearingControls.syncLanguage();
    if (speechIsSupported()) {
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", populateVoiceOptions);
      } else {
        window.speechSynthesis.onvoiceschanged = populateVoiceOptions;
      }
    }
  }

  hearingControls = initializeHearingDemo();
  initializeVisualDemo();
  initializeAccessibilitySettings();
  window.addEventListener("hashchange", () => renderRoute(true));
  renderRoute(false);
})();
