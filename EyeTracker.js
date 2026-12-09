/*****************
 * EyeTracker    *
 *****************/

import { core, data, sound, util, visual, hardware } from 'https://lib.pavlovia.org/psychojs-2024.2.4.js';
const { PsychoJS } = core;
const { TrialHandler, MultiStairHandler } = data;
const { Scheduler } = util;
const { abs, sin, cos, PI: pi, sqrt } = Math;
const { round } = util;

// Inicializar ventana y PsychoJS
const psychoJS = new PsychoJS({
  debug: true
});

psychoJS.openWindow({
  fullscr: true,
  color: new util.Color([-0.8, -0.8, -0.8]),
  units: 'height',
  waitBlanking: true,
  backgroundImage: '',
  backgroundFit: 'none',
});

let expName = 'EyeTracker';
let expInfo = {
  'participante': '',
  'sesion': '001',
};

psychoJS.schedule(psychoJS.gui.DlgFromDict({
  dictionary: expInfo,
  title: expName
}));

const flowScheduler = new Scheduler(psychoJS);
const dialogCancelScheduler = new Scheduler(psychoJS);
psychoJS.scheduleCondition(
  function () { return (psychoJS.gui.dialogComponent.button === 'OK'); },
  flowScheduler,
  dialogCancelScheduler
);

// Flujo del experimento
flowScheduler.add(updateInfo);
flowScheduler.add(experimentInit);
flowScheduler.add(calibracionRoutineBegin());
flowScheduler.add(calibracionRoutineEachFrame());
flowScheduler.add(calibracionRoutineEnd());
flowScheduler.add(instruccionesRoutineBegin());
flowScheduler.add(instruccionesRoutineEachFrame());
flowScheduler.add(instruccionesRoutineEnd());

const trialsLoopScheduler = new Scheduler(psychoJS);
flowScheduler.add(trialsLoopBegin(trialsLoopScheduler));
flowScheduler.add(trialsLoopScheduler);
flowScheduler.add(trialsLoopEnd);

flowScheduler.add(despedidaRoutineBegin());
flowScheduler.add(despedidaRoutineEachFrame());
flowScheduler.add(despedidaRoutineEnd());
flowScheduler.add(quitPsychoJS, 'Experimento completado. ¡Muchas gracias!', true);

dialogCancelScheduler.add(quitPsychoJS, 'Experimento cancelado.', false);

psychoJS.start({
  expName: expName,
  expInfo: expInfo,
  resources: [
    { name: 'estimulos.csv', path: 'estimulos.csv' }
  ]
});

psychoJS.experimentLogger.setLevel(core.Logger.ServerLevel.WARNING);

var currentLoop;
var frameDur;
async function updateInfo() {
  currentLoop = psychoJS.experiment;
  expInfo['date'] = util.MonotonicClock.getDateStr();
  expInfo['expName'] = expName;
  expInfo['psychopyVersion'] = '2024.2.4';
  expInfo['OS'] = window.navigator.platform;
  expInfo['frameRate'] = psychoJS.window.getActualFrameRate();
  if (typeof expInfo['frameRate'] !== 'undefined') {
    frameDur = 1.0 / Math.round(expInfo['frameRate']);
  } else {
    frameDur = 1.0 / 60.0;
  }
  util.addInfoFromUrl(expInfo);
  psychoJS.experiment.dataFileName = `${expInfo['participante']}_${expName}_${expInfo['date']}`;
  return Scheduler.Event.NEXT;
}

// Variables globales de componentes y mirada
var globalClock;
var routineTimer;
var textoInstrucciones;
var keyInstrucciones;
var cruz;
var txtPalabra;
var respTrial;
var textoFinal;
var keyFinal;

window.gazeX = null;
window.gazeY = null;
window.webgazerReady = false;
window.calibracionTerminada = false;

async function experimentInit() {
  globalClock = new util.Clock();
  routineTimer = new util.CountdownTimer();

  // Rutina de instrucciones
  textoInstrucciones = new visual.TextStim({
    win: psychoJS.window,
    name: 'textoInstrucciones',
    text: 'Instrucciones:\n\nPresiona la BARRA ESPACIADORA lo más rápido posible cuando aparezca un estímulo GO.\nNo presiones nada si aparece un estímulo NO-GO.\n\nPresiona ESPACIO para comenzar.',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.04,
    wrapWidth: 1.4,
    color: new util.Color('white')
  });

  keyInstrucciones = new core.Keyboard({
    psychoJS: psychoJS,
    clock: new util.Clock(),
    waitForStart: true
  });

  // Rutina de ensayo Go / No-Go
  cruz = new visual.TextStim({
    win: psychoJS.window,
    name: 'cruz',
    text: '+',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.08,
    color: new util.Color('white')
  });

  txtPalabra = new visual.TextStim({
    win: psychoJS.window,
    name: 'txtPalabra',
    text: '',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.09,
    wrapWidth: 1.5,
    color: new util.Color('white')
  });

  respTrial = new core.Keyboard({
    psychoJS: psychoJS,
    clock: new util.Clock(),
    waitForStart: true
  });

  // Rutina final
  textoFinal = new visual.TextStim({
    win: psychoJS.window,
    name: 'textoFinal',
    text: '¡Has terminado el experimento!\n\nTus datos se descargarán automáticamente.\nPresiona ESPACIO para salir.',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.045,
    wrapWidth: 1.4,
    color: new util.Color('white')
  });

  keyFinal = new core.Keyboard({
    psychoJS: psychoJS,
    clock: new util.Clock(),
    waitForStart: true
  });

  return Scheduler.Event.NEXT;
}

// ==========================================
// RUTINA 1: CALIBRACIÓN DE 9 PUNTOS
// ==========================================
var frameN;
var continueRoutine;

function calibracionRoutineBegin(snapshot) {
  return async function () {
    frameN = -1;
    continueRoutine = true;
    window.calibracionTerminada = false;

    const viejo = document.getElementById('cal-overlay');
    if (viejo) viejo.remove();

    const overlay = document.createElement('div');
    overlay.id = 'cal-overlay';
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:#1a1a1a;z-index:10000;color:white;font-family:Arial,sans-serif;';
    overlay.innerHTML = '<p id="cal-msg" style="text-align:center;margin-top:20px;font-size:18px;pointer-events:none;">Mira cada uno de los 9 puntos rojos y haz clic 3 veces en cada uno hasta que queden en verde.</p>';
    document.body.appendChild(overlay);

    // 9 puntos en cuadrícula 3x3
    const puntos = [
      { x: 10, y: 15 }, { x: 50, y: 15 }, { x: 90, y: 15 },
      { x: 10, y: 50 }, { x: 50, y: 50 }, { x: 90, y: 50 },
      { x: 10, y: 85 }, { x: 50, y: 85 }, { x: 90, y: 85 }
    ];

    let puntosCompletados = 0;

    puntos.forEach((pt) => {
      let clics = 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = `position:fixed;left:${pt.x}%;top:${pt.y}%;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:50%;background:#ff2e2e;border:3px solid white;cursor:pointer;z-index:10001;transition:background 0.15s;`;

      btn.addEventListener('click', (e) => {
        if (typeof webgazer !== 'undefined') {
          webgazer.recordScreenPosition(e.clientX, e.clientY, 'click');
        }
        clics++;
        if (clics === 1) btn.style.background = '#ff8c00';
        if (clics === 2) btn.style.background = '#ffd700';
        if (clics >= 3) {
          btn.style.background = '#2ecc71';
          btn.disabled = true;
          btn.style.cursor = 'default';
          puntosCompletados++;

          if (puntosCompletados >= puntos.length) {
            overlay.remove();
            window.calibracionTerminada = true;
          }
        }
      });

      overlay.appendChild(btn);
    });

    // Iniciar WebGazer en segundo plano
    if (typeof webgazer !== 'undefined') {
      webgazer
        .setGazeListener((data) => {
          if (data) {
            window.gazeX = Math.round(data.x);
            window.gazeY = Math.round(data.y);
          }
        })
        .begin()
        .then(() => {
          window.webgazerReady = true;
          webgazer.showVideoPreview(true).showPredictionPoints(true);
          const videoContainer = document.getElementById('webgazerVideoContainer');
          if (videoContainer) videoContainer.style.zIndex = '10002';
        })
        .catch((err) => {
          console.warn('Cámara no disponible, continuando calibración:', err);
        });
    }

    return Scheduler.Event.NEXT;
  };
}

function calibracionRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    if (window.calibracionTerminada === true) {
      continueRoutine = false;
    }
    return continueRoutine ? Scheduler.Event.FLIP_REPEAT : Scheduler.Event.NEXT;
  };
}

function calibracionRoutineEnd() {
  return async function () {
    const overlay = document.getElementById('cal-overlay');
    if (overlay) overlay.remove();
    if (typeof webgazer !== 'undefined' && window.webgazerReady) {
      webgazer.showVideoPreview(false).showPredictionPoints(false);
    }
    routineTimer.reset();
    return Scheduler.Event.NEXT;
  };
}

// ==========================================
// RUTINA 2: INSTRUCCIONES
// ==========================================
function instruccionesRoutineBegin(snapshot) {
  return async function () {
    frameN = -1;
    continueRoutine = true;
    keyInstrucciones.keys = undefined;
    keyInstrucciones.rt = undefined;
    textoInstrucciones.setAutoDraw(true);
    keyInstrucciones.start();
    keyInstrucciones.clearEvents();
    return Scheduler.Event.NEXT;
  };
}

function instruccionesRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    let theseKeys = keyInstrucciones.getKeys({ keyList: ['space'], waitRelease: false });
    if (theseKeys.length > 0) {
      continueRoutine = false;
    }
    return continueRoutine ? Scheduler.Event.FLIP_REPEAT : Scheduler.Event.NEXT;
  };
}

function instruccionesRoutineEnd() {
  return async function () {
    textoInstrucciones.setAutoDraw(false);
    keyInstrucciones.stop();
    routineTimer.reset();
    return Scheduler.Event.NEXT;
  };
}

// ==========================================
// BUCLE DE ENSAYOS (estimulos.csv)
// ==========================================
var trials;
function trialsLoopBegin(trialsLoopScheduler, snapshot) {
  return async function () {
    trials = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1,
      method: TrialHandler.Method.RANDOM,
      extraInfo: expInfo,
      originPath: undefined,
      trialList: 'estimulos.csv',
      seed: undefined,
      name: 'trials'
    });
    psychoJS.experiment.addLoop(trials);
    currentLoop = trials;

    for (const thisTrial of trials) {
      snapshot = trials.getSnapshot();
      trialsLoopScheduler.add(importConditions(snapshot));
      trialsLoopScheduler.add(trialRoutineBegin(snapshot));
      trialsLoopScheduler.add(trialRoutineEachFrame(snapshot));
      trialsLoopScheduler.add(trialRoutineEnd(snapshot));
      trialsLoopScheduler.add(trialsLoopEndIteration(trialsLoopScheduler, snapshot));
    }

    return Scheduler.Event.NEXT;
  };
}

async function trialsLoopEnd() {
  psychoJS.experiment.removeLoop(trials);
  return Scheduler.Event.NEXT;
}

function trialsLoopEndIteration(scheduler, snapshot) {
  return async function () {
    if (typeof snapshot !== 'undefined') {
      if (snapshot.finished) {
        if (typeof scheduler !== 'undefined') {
          scheduler.stop();
        }
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    }
    return Scheduler.Event.NEXT;
  };
}

var trialClock;
var gazeSamplesTrial;

function trialRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot);
    frameN = -1;
    continueRoutine = true;
    trialClock = new util.Clock();
    gazeSamplesTrial = [];

    const row = snapshot ? snapshot.getCurrentTrial() : {};
    const columnas = Object.values(row);
    const textoMostrar = row.palabra || row.word || row.estimulo || row.texto || row.stimulus || (columnas[0] !== undefined ? String(columnas[0]) : '+');

    txtPalabra.setText(textoMostrar);
    respTrial.keys = undefined;
    respTrial.rt = undefined;
    respTrial.clearEvents();

    cruz.setAutoDraw(false);
    txtPalabra.setAutoDraw(false);

    return Scheduler.Event.NEXT;
  };
}

function trialRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    let t = trialClock.getTime();

    // Guardar muestra de mirada en este frame
    if (window.gazeX !== null && window.gazeY !== null) {
      gazeSamplesTrial.push(`${window.gazeX}:${window.gazeY}`);
    }

    // 0.0s a 0.5s: Cruz de fijación
    if (t < 0.5) {
      if (cruz.status === PsychoJS.Status.NOT_STARTED) {
        cruz.setAutoDraw(true);
      }
    } else if (t >= 0.5 && t < 2.0) {
      // 0.5s a 2.0s: Estímulo Go/No-Go y captura de tecla
      if (cruz.status === PsychoJS.Status.STARTED) {
        cruz.setAutoDraw(false);
      }
      if (txtPalabra.status === PsychoJS.Status.NOT_STARTED) {
        txtPalabra.setAutoDraw(true);
        respTrial.clock.reset();
        respTrial.start();
      }
      let theseKeys = respTrial.getKeys({ keyList: ['space'], waitRelease: false });
      if (theseKeys.length > 0) {
        respTrial.keys = theseKeys[0].name;
        respTrial.rt = theseKeys[0].rt;
        continueRoutine = false;
      }
    } else {
      continueRoutine = false;
    }

    return continueRoutine ? Scheduler.Event.FLIP_REPEAT : Scheduler.Event.NEXT;
  };
}

function trialRoutineEnd(snapshot) {
  return async function () {
    cruz.setAutoDraw(false);
    txtPalabra.setAutoDraw(false);
    respTrial.stop();

    psychoJS.experiment.addData('resp.keys', respTrial.keys || 'none');
    psychoJS.experiment.addData('resp.rt', respTrial.rt || '');
    psychoJS.experiment.addData('gaze_x_final', window.gazeX);
    psychoJS.experiment.addData('gaze_y_final', window.gazeY);
    psychoJS.experiment.addData('gaze_trayectoria', gazeSamplesTrial.join('|'));

    routineTimer.reset();
    return Scheduler.Event.NEXT;
  };
}

// ==========================================
// RUTINA 3: DESPEDIDA Y CIERRE
// ==========================================
function despedidaRoutineBegin() {
  return async function () {
    frameN = -1;
    continueRoutine = true;
    keyFinal.keys = undefined;
    textoFinal.setAutoDraw(true);
    keyFinal.start();
    keyFinal.clearEvents();
    return Scheduler.Event.NEXT;
  };
}

function despedidaRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    let theseKeys = keyFinal.getKeys({ keyList: ['space'], waitRelease: false });
    if (theseKeys.length > 0) {
      continueRoutine = false;
    }
    return continueRoutine ? Scheduler.Event.FLIP_REPEAT : Scheduler.Event.NEXT;
  };
}

function despedidaRoutineEnd() {
  return async function () {
    textoFinal.setAutoDraw(false);
    keyFinal.stop();
    if (typeof webgazer !== 'undefined' && window.webgazerReady) {
      webgazer.end();
    }
    routineTimer.reset();
    return Scheduler.Event.NEXT;
  };
}

function importConditions(currentLoop) {
  return async function () {
    psychoJS.importAttributes(currentLoop.getCurrentTrial());
    return Scheduler.Event.NEXT;
  };
}

async function quitPsychoJS(message, isCompleted) {
  if (psychoJS.experiment.isEntryEmpty()) {
    psychoJS.experiment.nextEntry();
  }
  psychoJS.window.close();
  psychoJS.quit({ message: message, isCompleted: isCompleted });
  return Scheduler.Event.QUIT;
}
