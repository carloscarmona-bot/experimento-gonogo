/*****************
 * EyeTracker    *
 *****************/

import { core, data, sound, util, visual, hardware } from 'https://lib.pavlovia.org/psychojs-2024.2.4.js';
const { PsychoJS } = core;
const { Scheduler } = util;

const psychoJS = new PsychoJS({ debug: false });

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

var globalClock;
var routineTimer;
var keyInstrucciones;
var respTrial;
var keyFinal;

window.gazeX = null;
window.gazeY = null;
window.webgazerReady = false;
window.calibracionTerminada = false;
window.resultadosTotales = [];

function obtenerCapaEstimulo() {
  let capa = document.getElementById('capa-estimulos');
  if (!capa) {
    capa = document.createElement('div');
    capa.id = 'capa-estimulos';
    capa.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffffff;font-family:Arial,sans-serif;text-align:center;z-index:9998;pointer-events:none;padding:24px;box-sizing:border-box;';
    document.body.appendChild(capa);
  }
  return capa;
}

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
  keyInstrucciones = new core.Keyboard({ psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true });
  respTrial = new core.Keyboard({ psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true });
  keyFinal = new core.Keyboard({ psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true });
  return Scheduler.Event.NEXT;
}

// ==========================================
// RUTINA 1: CALIBRACIÓN DE 9 PUNTOS SIN CLIC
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
    overlay.innerHTML = '<p id="cal-msg" style="text-align:center;margin-top:22px;font-size:19px;pointer-events:none;">Iniciando seguimiento ocular... Sigue el punto azul con la mirada sin mover la cabeza.</p>';
    document.body.appendChild(overlay);

    const puntoObjetivo = document.createElement('div');
    puntoObjetivo.id = 'punto-mirada';
    puntoObjetivo.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;background:#00d2ff;border:4px solid white;box-shadow:0 0 18px #00d2ff;transition:left 0.4s ease, top 0.4s ease;z-index:10001;display:none;';
    overlay.appendChild(puntoObjetivo);

    const puntos = [
      { x: 50, y: 50 },
      { x: 12, y: 15 }, { x: 50, y: 15 }, { x: 88, y: 15 },
      { x: 88, y: 50 }, { x: 88, y: 85 }, { x: 50, y: 85 },
      { x: 12, y: 85 }, { x: 12, y: 50 }
    ];

    async function ejecutarSecuenciaMirada() {
      const msg = document.getElementById('cal-msg');
      if (msg) msg.textContent = 'Sigue el punto azul con tu mirada (sin hacer clic)...';
      puntoObjetivo.style.display = 'block';

      for (let i = 0; i < puntos.length; i++) {
        const pt = puntos[i];
        puntoObjetivo.style.left = `${pt.x}%`;
        puntoObjetivo.style.top = `${pt.y}%`;
        await new Promise((r) => setTimeout(r, 450));

        const pxX = (pt.x / 100) * window.innerWidth;
        const pxY = (pt.y / 100) * window.innerHeight;
        for (let m = 0; m < 8; m++) {
          if (typeof webgazer !== 'undefined' && window.webgazerReady) {
            webgazer.recordScreenPosition(pxX, pxY, 'click');
          }
          configurarVistaWebgazer();
          await new Promise((r) => setTimeout(r, 140));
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
        .catch(() => {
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
    if (window.calibracionTerminada === true) continueRoutine = false;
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

    const capa = obtenerCapaEstimulo();
    capa.innerHTML = `
      <div style="max-width:720px;line-height:1.6;">
        <h2 style="font-size:32px;margin-bottom:18px;color:#00d2ff;">INSTRUCCIONES</h2>
        <p style="font-size:22px;margin-bottom:14px;">Presiona la <b>BARRA ESPACIADORA</b> lo más rápido posible cuando aparezca un estímulo <b style="color:#2ecc71;">GO (VERDE)</b>.</p>
        <p style="font-size:22px;margin-bottom:24px;">No presiones nada si aparece un estímulo <b style="color:#ff2e2e;">NO-GO (ROJO)</b>.</p>
        <p style="font-size:18px;color:#cccccc;">Presiona <b>ESPACIO</b> para comenzar.</p>
      </div>
    `;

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
    if (theseKeys.length > 0) continueRoutine = false;
    return continueRoutine ? Scheduler.Event.FLIP_REPEAT : Scheduler.Event.NEXT;
  };
}

function instruccionesRoutineEnd() {
  return async function () {
    obtenerCapaEstimulo().innerHTML = '';
    keyInstrucciones.stop();
    routineTimer.reset();
    return Scheduler.Event.NEXT;
  };
}

// ==========================================
// BUCLE DE ENSAYOS (GO VERDE / NO-GO ROJO / ALEATORIO)
// ==========================================
var listaEnsayosGlobal = [];

function trialsLoopBegin(trialsLoopScheduler) {
  return async function () {
    listaEnsayosGlobal = [];

    try {
      const resp = await fetch('estimulos.csv?v=' + Date.now());
      const textoCSV = await resp.text();
      const lineas = textoCSV.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
      if (lineas.length > 1) {
        const sep = lineas[0].includes(';') ? ';' : ',';
        const cabeceras = lineas[0].split(sep).map(h => h.trim().replace(/^"|"$/g, ''));
        for (let i = 1; i < lineas.length; i++) {
          const vals = lineas[i].split(sep).map(v => v.trim().replace(/^"|"$/g, ''));
          let obj = {};
          cabeceras.forEach((col, idx) => { obj[col] = vals[idx] !== undefined ? vals[idx] : ''; });
          listaEnsayosGlobal.push(obj);
        }
      }
    } catch (e) {
      console.warn('No se pudo leer estimulos.csv:', e);
    }

    const tieneNoGo = listaEnsayosGlobal.some((fila) => {
      const todoTexto = Object.values(fila).join(' ').toLowerCase();
      return /no[\s\-_]?go|rojo|red|inhib/i.test(todoTexto);
    });

    if (listaEnsayosGlobal.length === 0 || !tieneNoGo) {
      const palabrasBase = listaEnsayosGlobal.length > 0
        ? listaEnsayosGlobal.map(r => Object.values(r)[0]).filter(Boolean)
        : ['GO', 'NO-GO'];

      listaEnsayosGlobal = [];
      for (let i = 0; i < 14; i++) {
        const texto = palabrasBase.length > 1 ? palabrasBase[i % palabrasBase.length] : 'GO';
        listaEnsayosGlobal.push({ estimulo: texto, tipo: 'go' });
      }
      for (let i = 0; i < 6; i++) {
        const texto = palabrasBase.length > 1 ? palabrasBase[i % palabrasBase.length] : 'NO-GO';
        listaEnsayosGlobal.push({ estimulo: texto, tipo: 'nogo' });
      }
    }

    // Mezclar ensayos en orden completamente aleatorio
    for (let i = listaEnsayosGlobal.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [listaEnsayosGlobal[i], listaEnsayosGlobal[j]] = [listaEnsayosGlobal[j], listaEnsayosGlobal[i]];
    }

    for (let i = 0; i < listaEnsayosGlobal.length; i++) {
      const ensayoObj = listaEnsayosGlobal[i];
      trialsLoopScheduler.add(trialRoutineBegin(ensayoObj, i + 1));
      trialsLoopScheduler.add(trialRoutineEachFrame());
      trialsLoopScheduler.add(trialRoutineEnd());
    }

    return Scheduler.Event.NEXT;
  };
}

async function trialsLoopEnd() {
  return Scheduler.Event.NEXT;
}

var trialClock;
var gazeSamplesTrial;
var ensayoActualInfo;
var faseMostrada = '';

function trialRoutineBegin(row, numero) {
  return async function () {
    frameN = -1;
    continueRoutine = true;
    trialClock = new util.Clock();
    gazeSamplesTrial = [];
    faseMostrada = '';

    const columnas = Object.values(row || {});
    const valorBruto = row.palabra || row.word || row.estimulo || row.texto || row.stimulus || row.imagen || row.image || (columnas[0] !== undefined ? String(columnas[0]) : 'GO');
    const condRaw = String(row.tipo || row.condicion || row.condition || row.color || (columnas[1] || '')).trim();

    const textoCompleto = `${valorBruto} ${condRaw}`.toLowerCase();
    const esNoGo = /no[\s\-_]?go|rojo|red|inhib/i.test(textoCompleto);

    ensayoActualInfo = {
      ensayo: numero,
      estimulo: valorBruto,
      condicion: esNoGo ? 'nogo' : 'go',
      colorHex: esNoGo ? '#ff2e2e' : '#2ecc71'
    };

    respTrial.keys = undefined;
    respTrial.rt = undefined;
    respTrial.clearEvents();
    obtenerCapaEstimulo().innerHTML = '';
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

    const capa = obtenerCapaEstimulo();

    if (t < 0.5) {
      if (faseMostrada !== 'cruz') {
        faseMostrada = 'cruz';
        capa.innerHTML = '<div style="font-size:76px;font-weight:bold;color:#ffffff;">+</div>';
      }
    } else if (t >= 0.5 && t < 2.2) {
      if (faseMostrada !== 'estimulo') {
        faseMostrada = 'estimulo';
        const texto = ensayoActualInfo.estimulo.trim();
        const color = ensayoActualInfo.colorHex;
        const esImg = /\.(png|jpg|jpeg|gif|webp|bmp)$/i.test(texto);
        if (esImg) {
          capa.innerHTML = `<img src="${texto}" style="max-width:45vw;max-height:45vh;object-fit:contain;border:8px solid ${color};border-radius:12px;" />`;
        } else {
          capa.innerHTML = `<div style="font-size:92px;font-weight:bold;color:${color};letter-spacing:2px;text-shadow:0 0 14px rgba(0,0,0,0.6);">${texto}</div>`;
        }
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
    obtenerCapaEstimulo().innerHTML = '';
    respTrial.stop();

    const tecla = respTrial.keys || 'none';
    const rt = respTrial.rt !== undefined ? respTrial.rt : '';
    const gx = window.gazeX !== null ? window.gazeX : '';
    const gy = window.gazeY !== null ? window.gazeY : '';
    const trayectoria = gazeSamplesTrial.join(' | ');

    psychoJS.experiment.addData('estimulo_mostrado', ensayoActualInfo.estimulo);
    psychoJS.experiment.addData('condicion', ensayoActualInfo.condicion);
    psychoJS.experiment.addData('color_mostrado', ensayoActualInfo.condicion === 'nogo' ? 'rojo' : 'verde');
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
      color: ensayoActualInfo.condicion === 'nogo' ? 'rojo' : 'verde',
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

    const capa = obtenerCapaEstimulo();
    capa.innerHTML = `
      <div style="max-width:720px;line-height:1.6;">
        <h2 style="font-size:32px;margin-bottom:18px;color:#2ecc71;">¡Experimento finalizado!</h2>
        <p style="font-size:21px;margin-bottom:20px;">Se ha descargado el archivo CSV con tus resultados de Go/No-Go y EyeTracker.</p>
        <p style="font-size:18px;color:#cccccc;">Presiona <b>ESPACIO</b> para cerrar.</p>
      </div>
    `;

    keyFinal.
