/*****************
 * EyeTracker    *
 *****************/

import { core, data, sound, util, visual, hardware } from 'https://lib.pavlovia.org/psychojs-2024.2.4.js';
const { PsychoJS } = core;
const { TrialHandler } = data;
const { Scheduler } = util;

const psychoJS = new PsychoJS({
  debug: false
});

psychoJS.openWindow({
  fullscr: true,
  color: new util.Color([-0.8, -0.8, -0.8]),
  units: 'height',
  waitBlanking: true,
  backgroundImage: '',
  backgroundFit: 'none',
});

let expName = 'EyeTracker_GoNoGo';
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
  frameDur = (typeof expInfo['frameRate'] !== 'undefined') ? (1.0 / Math.round(expInfo['frameRate'])) : (1.0 / 60.0);
  util.addInfoFromUrl(expInfo);
  psychoJS.experiment.dataFileName = `${expInfo['participante'] || 'sujeto'}_${expName}_${expInfo['date']}`;
  return Scheduler.Event.NEXT;
}

// Variables globales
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
window.resultadosTotales = [];

// Mantener el punto de mirada visible y ocultar el video de la persona en todo momento
function configurarVistaWebgazer() {
  if (typeof webgazer === 'undefined') return;
  webgazer.showVideoPreview(false).showPredictionPoints(true);

  const videoContainer = document.getElementById('webgazerVideoContainer');
  if (videoContainer) {
    videoContainer.style.opacity = '0';
    videoContainer.style.pointerEvents = 'none';
    videoContainer.style.width = '1px';
    videoContainer.style.height = '1px';
  }

  const gazeDot = document.getElementById('webgazerGazeDot');
  if (gazeDot) {
    gazeDot.style.zIndex = '99999';
    gazeDot.style.pointerEvents = 'none';
  }
}

async function experimentInit() {
  globalClock = new util.Clock();
  routineTimer = new util.CountdownTimer();

  textoInstrucciones = new visual.TextStim({
    win: psychoJS.window,
    name: 'textoInstrucciones',
    text: 'INSTRUCCIONES\n\nPresiona la BARRA ESPACIADORA lo más rápido posible cuando veas un estímulo GO.\nNo presiones nada si aparece un estímulo NO-GO.\n\n(El punto rojo indica hacia dónde detecta tu mirada).\n\nPresiona ESPACIO para comenzar.',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.038,
    wrapWidth: 1.4,
    color: new util.Color('white')
  });

  keyInstrucciones = new core.Keyboard({
    psychoJS: psychoJS,
    clock: new util.Clock(),
    waitForStart: true
  });

  cruz = new visual.TextStim({
    win: psychoJS.window,
    name: 'cruz',
    text: '+',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.09,
    color: new util.Color('white')
  });

  txtPalabra = new visual.TextStim({
    win: psychoJS.window,
    name: 'txtPalabra',
    text: '',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.1,
    wrapWidth: 1.5,
    color: new util.Color('white')
  });

  respTrial = new core.Keyboard({
    psychoJS: psychoJS,
    clock: new util.Clock(),
    waitForStart: true
  });

  textoFinal = new visual.TextStim({
    win: psychoJS.window,
    name: 'textoFinal',
    text: '¡Experimento finalizado!\n\nSe ha descargado el archivo CSV con tus resultados de Go/No-Go y EyeTracker.\n\nPresiona ESPACIO para cerrar.',
    font: 'Arial',
    units: 'height',
    pos: [0, 0],
    height: 0.04,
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
// RUTINA 1: CALIBRACIÓN DE 9 PUNTOS CON LA MIRADA (SIN CLIC)
// ==========================================
var frameN;
var continueRoutine;

function calibracionRoutineBegin() {
  return async function () {
    frameN = -1;
    continueRoutine = true;
    window.calibracionTerminada = false;

    const viejo = document.getElementById('cal-overlay');
    if (viejo) viejo.remove();

    const overlay = document.createElement('div');
    overlay.id = 'cal-overlay';
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:#1a1a1a;z-index:10000;color:white;font-family:Arial,sans-serif;';
    overlay.innerHTML = '<p id="cal-msg" style="text-align:center;margin-top:22px;font-size:19px;pointer-events:none;">Iniciando seguimiento ocular... Mantén tu cabeza quieta y sigue cada punto con la mirada.</p>';
    document.body.appendChild(overlay);

    const puntoObjetivo = document.createElement('div');
    puntoObjetivo.id = 'punto-mirada';
    puntoObjetivo.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;background:#00d2ff;border:4px solid white;box-shadow:0 0 18px #00d2ff;transition:left 0.4s ease, top 0.4s ease;z-index:10001;display:none;';
    overlay.appendChild(puntoObjetivo);

    // 9 posiciones en cuadrícula 3x3
    const puntos = [
      { x: 50, y: 50 },
      { x: 12, y: 15 }, { x: 50, y: 15 }, { x: 88, y: 15 },
      { x: 88, y: 50 }, { x: 88, y: 85 }, { x: 50, y: 85 },
      { x: 12, y: 85 }, { x: 12, y: 50 }
    ];

    async function ejecutarSecuenciaMirada() {
      const msg = document.getElementById('cal-msg');
      if (msg) msg.textContent = 'Sigue el punto azul con tu mirada (sin mover la cabeza)...';
      puntoObjetivo.style.display = 'block';

      for (let i = 0; i < puntos.length; i++) {
        const pt = puntos[i];
        puntoObjetivo.style.left = `${pt.x}%`;
        puntoObjetivo.style.top = `${pt.y}%`;

        // Esperar 450ms a que los ojos lleguen al punto
        await new Promise((r) => setTimeout(r, 450));

        // Grabar muestras de mirada en esa coordenada durante 1.35 segundos
        const pxX = (pt.x / 100) * window.innerWidth;
        const pxY = (pt.y / 100) * window.innerHeight;
        for (let m = 0; m < 9; m++) {
          if (typeof webgazer !== 'undefined' && window.webgazerReady) {
            webgazer.recordScreenPosition(pxX, pxY, 'click');
          }
          configurarVistaWebgazer();
          await new Promise((r) => setTimeout(r, 150));
        }
      }

      overlay.remove();
      window.calibracionTerminada = true;
    }

    if (typeof webgazer !== 'undefined') {
      webgazer
        .setGazeListener((data) => {
          if (data) {
            window.gazeX = Math.round(data.x);
            window.gazeY = Math.round(data.y);
          }
          configurarVistaWebgazer();
        })
        .begin()
        .then(() => {
          window.webgazerReady = true;
          configurarVistaWebgazer();
          ejecutarSecuenciaMirada();
        })
        .catch((err) => {
          console.warn('Cámara no disponible:', err);
          ejecutarSecuenciaMirada();
        });
    } else {
      ejecutarSecuenciaMirada();
    }

    return Scheduler.Event.NEXT;
  };
}

function calibracionRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    configurarVistaWebgazer();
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
    configurarVistaWebgazer();
    routineTimer.reset();
    return Scheduler.Event.NEXT;
  };
}

// ==========================================
// RUTINA 2: INSTRUCCIONES
// ==========================================
function instruccionesRoutineBegin() {
  return async function () {
    frameN = -1;
    continueRoutine = true;
    keyInstrucciones.keys = undefined;
    keyInstrucciones.rt = undefined;
    textoInstrucciones.setAutoDraw(true);
    keyInstrucciones.start();
    keyInstrucciones.clearEvents();
    configurarVistaWebgazer();
    return Scheduler.Event.NEXT;
  };
}

function instruccionesRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    configurarVistaWebgazer();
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
// BUCLE DE ENSAYOS (CARGA SEGURA DE estimulos.csv)
// ==========================================
var trials;
function trialsLoopBegin(trialsLoopScheduler) {
  return async function () {
    let listaEnsayos = [];

    try {
      const resp = await fetch('estimulos.csv');
      const textoCSV = await resp.text();
      const lineas = textoCSV.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
      if (lineas.length > 1) {
        const sep = lineas[0].includes(';') ? ';' : ',';
        const cabeceras = lineas[0].split(sep).map(h => h.trim().replace(/^"|"$/g, ''));
        for (let i = 1; i < lineas.length; i++) {
          const vals = lineas[i].split(sep).map(v => v.trim().replace(/^"|"$/g, ''));
          let obj = {};
          cabeceras.forEach((col, idx) => { obj[col] = vals[idx] !== undefined ? vals[idx] : ''; });
          listaEnsayos.push(obj);
        }
      }
    } catch (e) {
      console.warn('No se pudo leer estimulos.csv, usando lista por defecto:', e);
    }

    if (listaEnsayos.length === 0) {
      listaEnsayos = [
        { estimulo: 'GO', tipo: 'go' },
        { estimulo: 'NO-GO', tipo: 'nogo' },
        { estimulo: 'GO', tipo: 'go' },
        { estimulo: 'GO', tipo: 'go' },
        { estimulo: 'NO-GO', tipo: 'nogo' }
      ];
    }

    trials = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1,
      method: TrialHandler.Method.RANDOM,
      extraInfo: expInfo,
      trialList: listaEnsayos,
      name: 'trials'
    });
    psychoJS.experiment.addLoop(trials);
    currentLoop = trials;

    for (const thisTrial of trials) {
      const snapshot = trials.getSnapshot();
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
        if (typeof scheduler !== 'undefined') scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    }
    return Scheduler.Event.NEXT;
  };
}

var trialClock;
var gazeSamplesTrial;
var ensayoActualInfo;
var numEnsayo = 0;

function trialRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot);
    frameN = -1;
    continueRoutine = true;
    trialClock = new util.Clock();
    gazeSamplesTrial = [];
    numEnsayo++;

    const row = snapshot ? snapshot.getCurrentTrial() : {};
    const columnas = Object.values(row);
    const textoMostrar = row.palabra || row.word || row.estimulo || row.texto || row.stimulus || row.letra || (columnas[0] !== undefined ? String(columnas[0]) : 'GO');

    ensayoActualInfo = {
      ensayo: numEnsayo,
      estimulo: textoMostrar,
      condicion: row.tipo || row.condicion || row.condition || (columnas[1] || '')
    };

    txtPalabra.setText(textoMostrar);
    respTrial.keys = undefined;
    respTrial.rt = undefined;
    respTrial.clearEvents();

    cruz.setAutoDraw(false);
    txtPalabra.setAutoDraw(false);
    configurarVistaWebgazer();

    return Scheduler.Event.NEXT;
  };
}

function trialRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    let t = trialClock.getTime();
    configurarVistaWebgazer();

    if (window.gazeX !== null && window.gazeY !== null) {
      gazeSamplesTrial.push(`${Math.round(t * 1000)}ms:${window.gazeX},${window.gazeY}`);
    }

    // 0.0s a 0.5s: Cruz de fijación (+)
    if (t < 0.5) {
      if (cruz.status === PsychoJS.Status.NOT_STARTED) {
        cruz.setAutoDraw(true);
      }
    } else if (t >= 0.5 && t < 2.2) {
      // 0.5s a 2.2s: Estímulo Go/No-Go visible en pantalla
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
        respTrial.rt = Number(theseKeys[0].rt.toFixed(4));
        continueRoutine = false;
      }
    } else {
      continueRoutine = false;
    }

    return continueRoutine ? Scheduler.Event.FLIP_REPEAT : Scheduler.Event.NEXT;
  };
}

function trialRoutineEnd() {
  return async function () {
    cruz.setAutoDraw(false);
    txtPalabra.setAutoDraw(false);
    respTrial.stop();

    const tecla = respTrial.keys || 'none';
    const rt = respTrial.rt !== undefined ? respTrial.rt : '';
    const gx = window.gazeX !== null ? window.gazeX : '';
    const gy = window.gazeY !== null ? window.gazeY : '';
    const trayectoria = gazeSamplesTrial.join(' | ');

    psychoJS.experiment.addData('estimulo_mostrado', ensayoActualInfo.estimulo);
    psychoJS.experiment.addData('condicion', ensayoActualInfo.condicion);
    psychoJS.experiment.addData('resp.keys', tecla);
    psychoJS.experiment.addData('resp.rt', rt);
    psychoJS.experiment.addData('gaze_x_final', gx);
    psychoJS.experiment.addData('gaze_y_final', gy);
    psychoJS.experiment.addData('gaze_trayectoria', trayectoria);

    window.resultadosTotales.push({
      participante: expInfo['participante'] || 'sujeto',
      sesion: expInfo['sesion'] || '001',
      ensayo: ensayoActualInfo.ensayo,
      estimulo: ensayoActualInfo.estimulo,
      condicion: ensayoActualInfo.condicion,
      respuesta_tecla: tecla,
      tiempo_reaccion_s: rt,
      mirada_x_final: gx,
      mirada_y_final: gy,
      trayectoria_mirada_ms_xy: trayectoria
    });

    routineTimer.reset();
    return Scheduler.Event.NEXT;
  };
}

// ==========================================
// RUTINA 3: DESPEDIDA Y DESCARGA CSV GARANTIZADA
// ==========================================
function descargarCSVResultados() {
  if (!window.resultadosTotales || window.resultadosTotales.length === 0) return;
  const cabeceras = Object.keys(window.resultadosTotales[0]);
  const filas = [cabeceras.join(',')];

  window.resultadosTotales.forEach((fila) => {
    const valores = cabeceras.map((col) => {
      const val = String(fila[col] ?? '').replace(/"/g, '""');
      return `"${val}"`;
    });
    filas.push(valores.join(','));
  });

  const contenido = '\uFEFF' + filas.join('\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${expInfo['participante'] || 'sujeto'}_resultados_GoNoGo_EyeTracker.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function despedidaRoutineBegin() {
  return async function () {
    frameN = -1;
    continueRoutine = true;
    keyFinal.keys = undefined;
    textoFinal.setAutoDraw(true);
    keyFinal.start();
    keyFinal.clearEvents();
    descargarCSVResultados();
    return Scheduler.Event.NEXT;
  };
}

function despedidaRoutineEachFrame() {
  return async function () {
    frameN = frameN + 1;
    configurarVistaWebgazer();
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
