import type { LanguageCode } from '../types/game';

export interface TranslationPack {
  menu: {
    newGame: string;
    continueGame: string;
    noSaveHint: string;
    chapters: string;
    pythonLab: string;
    profile: string;
    settings: string;
    howToPlay: string;
    credits: string;
    replayIntro: string;
    atmosphere: string;
    backToMenu: string;
  };
  chapters: {
    title: string;
    subtitle: string;
    playChapter: string;
    replayChapter: string;
    lockedLabel: string;
    completedLabel: string;
  };
  settings: {
    title: string;
    subtitle: string;
    musicVolume: string;
    sfxVolume: string;
    graphicsQuality: string;
    qualityLow: string;
    qualityMedium: string;
    qualityHigh: string;
    cameraSensitivity: string;
    controlSensitivity: string;
    language: string;
    resetDefaults: string;
    close: string;
  };
  howto: {
    title: string;
    subtitle: string;
    desktopHeading: string;
    touchHeading: string;
    missionHeading: string;
    missionBody: string;
  };
  credits: {
    title: string;
    subtitle: string;
    roleGameDesign: string;
    roleEngine: string;
    rolePython: string;
    roleAudio: string;
    roleAssets: string;
  };
  hud: {
    health: string;
    energy: string;
    objective: string;
    allObjectivesDone: string;
    inventory: string;
    missionLog: string;
    pythonLab: string;
    profile: string;
    pause: string;
    playMode: string;
    freeCamMode: string;
    resetSpawn: string;
    resetView: string;
    perimeterWarning: string;
    pressInteractDesktop: string;
    pressInteractTouch: string;
    hideControls: string;
    showControls: string;
  };
  pause: {
    eyebrow: string;
    title: string;
    resume: string;
    inventory: string;
    missionLog: string;
    pythonLab: string;
    profile: string;
    settings: string;
    howToPlay: string;
    resetSpawn: string;
    resetCamera: string;
    inputControls: string;
    autoDetect: string;
    touchPad: string;
    keyboard: string;
    atmosphere: string;
    mainMenu: string;
  };
  inventory: {
    title: string;
    subtitle: string;
    empty: string;
    useItem: string;
    keyItemTag: string;
    deviceTag: string;
    consumableTag: string;
    clueTag: string;
    close: string;
  };
  mission: {
    completeEyebrow: string;
    completeTitle: string;
    completeSummary: string;
    timeElapsed: string;
    objectivesCleared: string;
    itemsRecovered: string;
    continueExploring: string;
    replayMission: string;
    returnMenu: string;
    bonusPrompt: string;
  };
  missionLog: {
    eyebrow: string;
    title: string;
    progressSummary: string;
    restoredLabel: string;
    chaptersStat: string;
    rankStat: string;
    cluesStat: string;
    suppliesStat: string;
    activeObjectives: string;
    currentRequirements: string;
    campaignOverview: string;
    statusActive: string;
    statusCleared: string;
    close: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en: {
    menu: {
      newGame: 'New Game',
      continueGame: 'Continue',
      noSaveHint: 'No active save',
      chapters: 'Story Chapters',
      pythonLab: 'Python Lab',
      profile: 'Profile & Badges',
      settings: 'Settings',
      howToPlay: 'How to Play',
      credits: 'Credits',
      replayIntro: 'Replay Intro',
      atmosphere: 'Atmosphere',
      backToMenu: 'Back',
    },
    chapters: {
      title: 'Year 2095 Campaign',
      subtitle: 'Ten progressive Python & restoration chapters across Sector 01.',
      playChapter: 'Deploy',
      replayChapter: 'Replay',
      lockedLabel: 'Locked',
      completedLabel: 'Restored',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Audio, visual performance, sensitivity, and language preferences.',
      musicVolume: 'Music Volume',
      sfxVolume: 'Sound Effects Volume',
      graphicsQuality: 'Graphics Quality',
      qualityLow: 'Low',
      qualityMedium: 'Medium',
      qualityHigh: 'High',
      cameraSensitivity: 'Camera Sensitivity',
      controlSensitivity: 'Control Sensitivity',
      language: 'Language',
      resetDefaults: 'Reset Defaults',
      close: 'Done',
    },
    howto: {
      title: 'How to Play',
      subtitle:
        'Explore Sector 01, talk to survivors, and write real Python to restore civilization.',
      desktopHeading: 'Desktop Controls',
      touchHeading: 'Mobile & Tablet Controls',
      missionHeading: 'Survival Loop & Field Overrides',
      missionBody:
        'Explore Sector 01 toward each emergency signal. Survive enemy ambushes, inspect damaged towers, gates, or bridges (Click or press E / USE), and solve one contextual Python challenge to watch the world physically repair and unlock new paths. 5 failed submissions trigger a clean retry.',
    },
    credits: {
      title: 'Credits',
      subtitle: 'THE LAST PROGRAMMER · Year 2095 Interactive Survival & Python Experience',
      roleGameDesign: 'World Architecture & Storyline',
      roleEngine: 'Real-Time 3D Engine & Procedural Rigging',
      rolePython: 'In-Browser Python Engine',
      roleAudio: 'Procedural Web Audio Synthesizer',
      roleAssets: 'CC0 Reference Compatibility',
    },
    hud: {
      health: 'Health',
      energy: 'Energy',
      objective: 'Active Chapter',
      allObjectivesDone: 'Central Core Online',
      inventory: 'Gear',
      missionLog: 'Log',
      pythonLab: 'Python',
      profile: 'Profile',
      pause: 'Pause',
      playMode: 'Play',
      freeCamMode: 'Free Cam',
      resetSpawn: 'Reset Spawn',
      resetView: 'Reset View',
      perimeterWarning: 'Sector Perimeter',
      pressInteractDesktop: 'Press E',
      pressInteractTouch: 'Tap USE',
      hideControls: 'Hide Controls',
      showControls: 'Show Controls',
    },
    pause: {
      eyebrow: 'Sector 01 · Paused',
      title: 'Pause Menu',
      resume: 'Resume Game',
      inventory: 'Inventory',
      missionLog: 'Mission Log',
      pythonLab: 'Python Lab',
      profile: 'Profile & XP',
      settings: 'Settings',
      howToPlay: 'How to Play',
      resetSpawn: 'Reset Spawn',
      resetCamera: 'Reset Camera',
      inputControls: 'Input Mode',
      autoDetect: 'Auto Detect',
      touchPad: 'Touch Pad',
      keyboard: 'Keyboard',
      atmosphere: 'Atmosphere',
      mainMenu: 'Main Menu',
    },
    inventory: {
      title: 'Field Inventory',
      subtitle: 'Recovered hardware, authorization tokens, clues, and power cells.',
      empty: 'No items recovered yet.',
      useItem: 'Use Cell',
      keyItemTag: 'Mission Token',
      deviceTag: 'Field Gear',
      consumableTag: 'Consumable',
      clueTag: 'Archive Clue',
      close: 'Close',
    },
    mission: {
      completeEyebrow: 'Year 2095 Campaign Complete',
      completeTitle: 'Civilization Restored',
      completeSummary:
        'The Central Core uplink is broadcasting clean Python kernels across every surviving orbital relay.',
      timeElapsed: 'Mission Time',
      objectivesCleared: 'Chapters',
      itemsRecovered: 'Items & Clues',
      continueExploring: 'Free Roam Sector 01',
      replayMission: 'New Campaign',
      returnMenu: 'Main Menu',
      bonusPrompt: 'Collect Reserve Cell',
    },
    missionLog: {
      eyebrow: 'Sector 01 // Operations Log',
      title: 'Mission Log',
      progressSummary: 'Campaign Progress Summary',
      restoredLabel: 'Restored',
      chaptersStat: 'Chapters',
      rankStat: 'Rank & XP',
      cluesStat: 'Clues',
      suppliesStat: 'Power Cells',
      activeObjectives: 'Active Objectives',
      currentRequirements: 'Python Mission Requirements',
      campaignOverview: 'Sector 01 Mission Roadmap',
      statusActive: 'Active',
      statusCleared: 'Restored',
      close: 'Close',
    },
  },
  es: {
    menu: {
      newGame: 'Nueva Partida',
      continueGame: 'Continuar',
      noSaveHint: 'Sin partida guardada',
      chapters: 'Capítulos',
      pythonLab: 'Lab Python',
      profile: 'Perfil y XP',
      settings: 'Ajustes',
      howToPlay: 'Cómo Jugar',
      credits: 'Créditos',
      replayIntro: 'Ver Intro',
      atmosphere: 'Atmósfera',
      backToMenu: 'Volver',
    },
    chapters: {
      title: 'Campaña Año 2095',
      subtitle: 'Diez capítulos progresivos de Python y restauración en el Sector 01.',
      playChapter: 'Iniciar',
      replayChapter: 'Repetir',
      lockedLabel: 'Bloqueado',
      completedLabel: 'Restaurado',
    },
    settings: {
      title: 'Ajustes',
      subtitle: 'Audio, calidad gráfica, sensibilidad e idioma.',
      musicVolume: 'Volumen de Música',
      sfxVolume: 'Volumen de Efectos',
      graphicsQuality: 'Calidad Gráfica',
      qualityLow: 'Baja',
      qualityMedium: 'Media',
      qualityHigh: 'Alta',
      cameraSensitivity: 'Sensibilidad de Cámara',
      controlSensitivity: 'Sensibilidad de Control',
      language: 'Idioma',
      resetDefaults: 'Restaurar Valores',
      close: 'Listo',
    },
    howto: {
      title: 'Cómo Jugar',
      subtitle: 'Explora el Sector 01, habla con supervivientes y programa Python real.',
      desktopHeading: 'Controles de Escritorio',
      touchHeading: 'Controles Táctiles',
      missionHeading: 'Supervivencia y Código en el Mundo',
      missionBody:
        'Explora el Sector 01 siguiendo cada señal de emergencia. Sobrevive a las emboscadas, interactúa con torres, puertas o puentes dañados (Clic o pulsa E / USE) y resuelve un reto Python para ver cómo reacciona el mundo en tiempo real. 5 fallos activan un reintento.',
    },
    credits: {
      title: 'Créditos',
      subtitle: 'THE LAST PROGRAMMER · Experiencia 3D de Supervivencia y Python',
      roleGameDesign: 'Arquitectura del Mundo e Historia',
      roleEngine: 'Motor 3D en Tiempo Real y Rigging',
      rolePython: 'Motor Python en Navegador',
      roleAudio: 'Sintetizador Web Audio Procedural',
      roleAssets: 'Compatibilidad CC0',
    },
    hud: {
      health: 'Salud',
      energy: 'Energía',
      objective: 'Capítulo Activo',
      allObjectivesDone: 'Núcleo Central En Línea',
      inventory: 'Equipo',
      missionLog: 'Misión',
      pythonLab: 'Python',
      profile: 'Perfil',
      pause: 'Pausa',
      playMode: 'Jugar',
      freeCamMode: 'Cámara Libre',
      resetSpawn: 'Reiniciar Posición',
      resetView: 'Reiniciar Vista',
      perimeterWarning: 'Perímetro del Sector',
      pressInteractDesktop: 'Pulsa E',
      pressInteractTouch: 'Toca USE',
      hideControls: 'Ocultar Controles',
      showControls: 'Mostrar Controles',
    },
    pause: {
      eyebrow: 'Sector 01 · En Pausa',
      title: 'Menú de Pausa',
      resume: 'Reanudar',
      inventory: 'Inventario',
      missionLog: 'Registro de Misiones',
      pythonLab: 'Lab Python',
      profile: 'Perfil y XP',
      settings: 'Ajustes',
      howToPlay: 'Cómo Jugar',
      resetSpawn: 'Reiniciar Posición',
      resetCamera: 'Reiniciar Cámara',
      inputControls: 'Modo de Entrada',
      autoDetect: 'Auto Detectar',
      touchPad: 'Táctil',
      keyboard: 'Teclado',
      atmosphere: 'Atmósfera',
      mainMenu: 'Menú Principal',
    },
    inventory: {
      title: 'Inventario de Campo',
      subtitle: 'Hardware recuperado, claves, pistas y celdas de energía.',
      empty: 'No hay objetos recuperados todavía.',
      useItem: 'Usar Celda',
      keyItemTag: 'Clave de Misión',
      deviceTag: 'Equipo',
      consumableTag: 'Consumible',
      clueTag: 'Pista',
      close: 'Cerrar',
    },
    mission: {
      completeEyebrow: 'Campaña 2095 Completada',
      completeTitle: 'Civilización Restaurada',
      completeSummary:
        'El Núcleo Central transmite código Python limpio a todos los satélites de enlace orbital.',
      timeElapsed: 'Tiempo de Misión',
      objectivesCleared: 'Capítulos',
      itemsRecovered: 'Objetos y Pistas',
      continueExploring: 'Explorar Sector 01',
      replayMission: 'Nueva Campaña',
      returnMenu: 'Menú Principal',
      bonusPrompt: 'Recoger Celda de Energía',
    },
    missionLog: {
      eyebrow: 'Sector 01 // Registro de Operaciones',
      title: 'Registro de Misiones',
      progressSummary: 'Resumen de Progreso',
      restoredLabel: 'Restaurado',
      chaptersStat: 'Capítulos',
      rankStat: 'Rango y XP',
      cluesStat: 'Pistas',
      suppliesStat: 'Celdas',
      activeObjectives: 'Objetivos Activos',
      currentRequirements: 'Requisitos Python de la Misión',
      campaignOverview: 'Mapa de Campaña Sector 01',
      statusActive: 'Activo',
      statusCleared: 'Restaurado',
      close: 'Cerrar',
    },
  },
};
