/******************* 
 * Eyetracker *
 *******************/

import { core, data, sound, util, visual, hardware } from './lib/psychojs-2026.2.5.js';
const { PsychoJS } = core;
const { TrialHandler, MultiStairHandler } = data;
const { Scheduler } = util;
//some handy aliases as in the psychopy scripts;
const { abs, sin, cos, PI: pi, sqrt } = Math;
const { round } = util;


// store info about the experiment session:
let expName = 'EyeTracker';  // from the Builder filename that created this script
let expInfo = {
    'participant': `${util.pad(Number.parseFloat(util.randint(0, 999999)).toFixed(0), 6)}`,
    'session': '001',
};
let PILOTING = util.getUrlParameters().has('__pilotToken');

// Start code blocks for 'Before Experiment'
// init psychoJS:
const psychoJS = new PsychoJS({
  debug: true
});

// open window:
psychoJS.openWindow({
  fullscr: true,
  color: new util.Color([0,0,0]),
  units: 'height',
  waitBlanking: true,
  backgroundImage: '',
  backgroundFit: 'none',
});
// schedule the experiment:
psychoJS.schedule(psychoJS.gui.DlgFromDict({
  dictionary: expInfo,
  title: expName
}));

const flowScheduler = new Scheduler(psychoJS);
const dialogCancelScheduler = new Scheduler(psychoJS);
psychoJS.scheduleCondition(function() { return (psychoJS.gui.dialogComponent.button === 'OK'); },flowScheduler, dialogCancelScheduler);

// flowScheduler gets run if the participants presses OK
flowScheduler.add(updateInfo); // add timeStamp
flowScheduler.add(experimentInit);
flowScheduler.add(calibracionRoutineBegin());
flowScheduler.add(calibracionRoutineEachFrame());
flowScheduler.add(calibracionRoutineEnd());
flowScheduler.add(InstruccionesRoutineBegin());
flowScheduler.add(InstruccionesRoutineEachFrame());
flowScheduler.add(InstruccionesRoutineEnd());
const loopEnsayoLoopScheduler = new Scheduler(psychoJS);
flowScheduler.add(loopEnsayoLoopBegin(loopEnsayoLoopScheduler));
flowScheduler.add(loopEnsayoLoopScheduler);
flowScheduler.add(loopEnsayoLoopEnd);


flowScheduler.add(FinalRoutineBegin());
flowScheduler.add(FinalRoutineEachFrame());
flowScheduler.add(FinalRoutineEnd());
flowScheduler.add(quitPsychoJS, 'Thank you for your patience.', true);

// quit if user presses Cancel in dialog box:
dialogCancelScheduler.add(quitPsychoJS, 'Thank you for your patience.', false);

psychoJS.start({
  expName: expName,
  expInfo: expInfo,
  resources: [
    // resources:
    {'name': 'estimulos.csv', 'path': 'estimulos.csv'},
    {'name': 'estimulos.csv', 'path': 'estimulos.csv'},
  ]
});

psychoJS.experimentLogger.setLevel(core.Logger.ServerLevel.INFO);


var currentLoop;
var frameDur;
async function updateInfo() {
  currentLoop = psychoJS.experiment;  // right now there are no loops
  expInfo['date'] = util.MonotonicClock.getDateStr();  // add a simple timestamp
  expInfo['expName'] = expName;
  expInfo['psychopyVersion'] = '2026.2.5';
  expInfo['OS'] = window.navigator.platform;


  // store frame rate of monitor if we can measure it successfully
  expInfo['frameRate'] = psychoJS.window.getActualFrameRate();
  if (typeof expInfo['frameRate'] !== 'undefined')
    frameDur = 1.0 / Math.round(expInfo['frameRate']);
  else
    frameDur = 1.0 / 60.0; // couldn't get a reliable measure so guess

  // add info from the URL:
  util.addInfoFromUrl(expInfo);
  

  
  psychoJS.experiment.dataFileName = (("." + "/") + ((((("data/" + expInfo["participant"]) + "_") + expName) + "_") + expInfo["date"]));
  psychoJS.experiment.field_separator = '\t';


  return Scheduler.Event.NEXT;
}


var calibracionClock;
var fondo_cal;
var InstruccionesClock;
var textoInstrucciones;
var inicio;
var EnsayoClock;
var cruz;
var txtPalabra;
var respuesta;
var FinalClock;
var textoFinal;
var salir;
var globalClock;
var routineTimer;
async function experimentInit() {
  // Initialize components for Routine "calibracion"
  calibracionClock = new util.Clock();
  fondo_cal = new visual.TextStim({
    win: psychoJS.window,
    name: 'fondo_cal',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.05,  wrapWidth: undefined, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: undefined,
    depth: -1.0 
  });
  
  // Initialize components for Routine "Instrucciones"
  InstruccionesClock = new util.Clock();
  textoInstrucciones = new visual.TextStim({
    win: psychoJS.window,
    name: 'textoInstrucciones',
    text: 'Bienvenido.\n\nEn esta tarea aparecerán palabras en la pantalla.\n\nSi la palabra aparece en VERDE,\npresiona la barra espaciadora lo más rápido posible.\n\nSi la palabra aparece en ROJO,\nNO presiones ninguna tecla.\n\nMantén la mirada en el centro de la pantalla.\n\nPresiona ESPACIO para comenzar.',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.05,  wrapWidth: undefined, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: undefined,
    depth: 0.0 
  });
  
  inicio = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "Ensayo"
  EnsayoClock = new util.Clock();
  cruz = new visual.TextStim({
    win: psychoJS.window,
    name: 'cruz',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.05,  wrapWidth: undefined, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: undefined,
    depth: 0.0 
  });
  
  txtPalabra = new visual.TextStim({
    win: psychoJS.window,
    name: 'txtPalabra',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.11,  wrapWidth: undefined, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: undefined,
    depth: -1.0 
  });
  
  respuesta = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Run 'Begin Experiment' code from code
  var total_aciertos = 0;
  var total_omisiones = 0;
  var total_errores_comision = 0;
  var total_aciertos_inhibicion = 0;
  // Initialize components for Routine "Final"
  FinalClock = new util.Clock();
  textoFinal = new visual.TextStim({
    win: psychoJS.window,
    name: 'textoFinal',
    text: 'La tarea ha finalizado.\n\nGracias por tu participación.\n\nPresiona ESPACIO para salir.',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.05,  wrapWidth: undefined, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: undefined,
    depth: -1.0 
  });
  
  salir = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Create some handy timers
  globalClock = new util.Clock();  // to track the time since experiment started
  routineTimer = new util.CountdownTimer();  // to track time remaining of each (non-slip) routine
  
  return Scheduler.Event.NEXT;
}


var t;
var frameN;
var continueRoutine;
var routineForceEnded;
var calibracionMaxDurationReached;
var calibracionMaxDuration;
var calibracionComponents;
function calibracionRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
    
    //--- Prepare to start Routine 'calibracion' ---
    t = 0;
    frameN = -1;
    continueRoutine = true; // until we're told otherwise
    // keep track of whether this Routine was forcibly ended
    routineForceEnded = false;
    calibracionClock.reset();
    routineTimer.reset();
    calibracionMaxDurationReached = false;
    // update component parameters for each repeat
    // Run 'Begin Routine' code from code_2
    window.webgazerReady = false;
    window.calibracionTerminada = false;
    
    // Crear contenedor visual de calibración encima del lienzo de PsychoJS
    const overlay = document.createElement('div');
    overlay.id = 'cal-overlay';
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:#1a1a1a;z-index:9999;color:white;font-family:sans-serif;';
    overlay.innerHTML = '<p id="cal-msg" style="text-align:center;margin-top:20px;font-size:18px;">Cargando cámara... Por favor permite el acceso y mira cada punto rojo mientras haces clic 3 veces en él.</p>';
    document.body.appendChild(overlay);
    
    // Coordenadas (en %) de los 5 puntos de calibración
    const puntos = [
      { x: 15, y: 15 },
      { x: 85, y: 15 },
      { x: 50, y: 50 },
      { x: 15, y: 85 },
      { x: 85, y: 85 }
    ];
    
    let puntosCompletados = 0;
    
    function iniciarPuntos() {
      puntos.forEach((pt) => {
        let clics = 0;
        const btn = document.createElement('button');
        btn.style.cssText = `position:absolute;left:${pt.x}%;top:${pt.y}%;transform:translate(-50%,-50%);width:32px;height:32px;border-radius:50%;background:#e74c3c;border:3px solid white;cursor:pointer;`;
        
        btn.onclick = () => {
          clics++;
          if (clics === 1) btn.style.background = '#f39c12';
          if (clics === 2) btn.style.background = '#f1c40f';
          if (clics >= 3) {
            btn.style.background = '#2ecc71';
            btn.disabled = true;
            puntosCompletados++;
            if (puntosCompletados === puntos.length) {
              setTimeout(() => {
                overlay.remove();
                // Ocultar el cuadro de video para no tapar el Go/No-Go
                webgazer.showVideoPreview(false).showPredictionPoints(false);
                window.calibracionTerminada = true;
              }, 500);
            }
          }
        };
        overlay.appendChild(btn);
      });
    }
    
    // Cargar script de WebGazer dinámicamente
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/webgazer@3.0.0/dist/webgazer.min.js';
    script.onload = async () => {
      await webgazer.setRegression('ridge').begin();
      webgazer.showVideoPreview(true).showPredictionPoints(true);
      window.webgazerReady = true;
      iniciarPuntos();
    };
    document.head.appendChild(script);
    psychoJS.experiment.addData('calibracion.started', globalClock.getTime());
    calibracionMaxDuration = null
    // keep track of which components have finished
    calibracionComponents = [];
    calibracionComponents.push(fondo_cal);
    
    for (const thisComponent of calibracionComponents)
      if ('status' in thisComponent)
        thisComponent.status = PsychoJS.Status.NOT_STARTED;
    return Scheduler.Event.NEXT;
  }
}


function calibracionRoutineEachFrame() {
  return async function () {
    //--- Loop for each frame of Routine 'calibracion' ---
    // get current time
    t = calibracionClock.getTime();
    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
    // update/draw components on each frame
    // Run 'Each Frame' code from code_2
    if (window.calibracionTerminada === true) {
      continueRoutine = false;
    }
    
    // *fondo_cal* updates
    if (t >= 0.0 && fondo_cal.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      fondo_cal.tStart = t;  // (not accounting for frame time here)
      fondo_cal.frameNStart = frameN;  // exact frame index
      
      fondo_cal.setAutoDraw(true);
    }
    
    
    // if fondo_cal is active this frame...
    if (fondo_cal.status === PsychoJS.Status.STARTED) {
    }
    
    // check for quit (typically the Esc key)
    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
    }
    
    // check if the Routine should terminate
    if (!continueRoutine) {  // a component has requested a forced-end of Routine
      routineForceEnded = true;
      return Scheduler.Event.NEXT;
    }
    
    continueRoutine = false;  // reverts to True if at least one component still running
    for (const thisComponent of calibracionComponents)
      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
        continueRoutine = true;
        break;
      }
    
    // refresh the screen if continuing
    if (continueRoutine) {
      return Scheduler.Event.FLIP_REPEAT;
    } else {
      return Scheduler.Event.NEXT;
    }
  };
}


function calibracionRoutineEnd(snapshot) {
  return async function () {
    //--- Ending Routine 'calibracion' ---
    for (const thisComponent of calibracionComponents) {
      if (typeof thisComponent.setAutoDraw === 'function') {
        thisComponent.setAutoDraw(false);
      }
    }
    psychoJS.experiment.addData('calibracion.stopped', globalClock.getTime());
    // the Routine "calibracion" was not non-slip safe, so reset the non-slip timer
    routineTimer.reset();
    
    // Routines running outside a loop should always advance the datafile row
    if (currentLoop === psychoJS.experiment) {
      psychoJS.experiment.nextEntry(snapshot);
    }
    return Scheduler.Event.NEXT;
  }
}


var InstruccionesMaxDurationReached;
var _inicio_allKeys;
var InstruccionesMaxDuration;
var InstruccionesComponents;
function InstruccionesRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
    
    //--- Prepare to start Routine 'Instrucciones' ---
    t = 0;
    frameN = -1;
    continueRoutine = true; // until we're told otherwise
    // keep track of whether this Routine was forcibly ended
    routineForceEnded = false;
    InstruccionesClock.reset();
    routineTimer.reset();
    InstruccionesMaxDurationReached = false;
    // update component parameters for each repeat
    inicio.keys = undefined;
    inicio.rt = undefined;
    _inicio_allKeys = [];
    psychoJS.experiment.addData('Instrucciones.started', globalClock.getTime());
    InstruccionesMaxDuration = null
    // keep track of which components have finished
    InstruccionesComponents = [];
    InstruccionesComponents.push(textoInstrucciones);
    InstruccionesComponents.push(inicio);
    
    for (const thisComponent of InstruccionesComponents)
      if ('status' in thisComponent)
        thisComponent.status = PsychoJS.Status.NOT_STARTED;
    return Scheduler.Event.NEXT;
  }
}


function InstruccionesRoutineEachFrame() {
  return async function () {
    //--- Loop for each frame of Routine 'Instrucciones' ---
    // get current time
    t = InstruccionesClock.getTime();
    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
    // update/draw components on each frame
    
    // *textoInstrucciones* updates
    if (t >= 0 && textoInstrucciones.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      textoInstrucciones.tStart = t;  // (not accounting for frame time here)
      textoInstrucciones.frameNStart = frameN;  // exact frame index
      
      textoInstrucciones.setAutoDraw(true);
    }
    
    
    // if textoInstrucciones is active this frame...
    if (textoInstrucciones.status === PsychoJS.Status.STARTED) {
    }
    
    
    // *inicio* updates
    if (t >= 0.0 && inicio.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      inicio.tStart = t;  // (not accounting for frame time here)
      inicio.frameNStart = frameN;  // exact frame index
      
      // keyboard checking is just starting
      psychoJS.window.callOnFlip(function() { inicio.clock.reset(); });  // t=0 on next screen flip
      psychoJS.window.callOnFlip(function() { inicio.start(); }); // start on screen flip
      psychoJS.window.callOnFlip(function() { inicio.clearEvents(); });
    }
    
    // if inicio is active this frame...
    if (inicio.status === PsychoJS.Status.STARTED) {
      let theseKeys = inicio.getKeys({
        keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
        waitRelease: false
      });
      _inicio_allKeys = _inicio_allKeys.concat(theseKeys);
      if (_inicio_allKeys.length > 0) {
        inicio.keys = _inicio_allKeys[_inicio_allKeys.length - 1].name;  // just the last key pressed
        inicio.rt = _inicio_allKeys[_inicio_allKeys.length - 1].rt;
        inicio.duration = _inicio_allKeys[_inicio_allKeys.length - 1].duration;
        // a response ends the routine
        continueRoutine = false;
      }
    }
    
    // check for quit (typically the Esc key)
    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
    }
    
    // check if the Routine should terminate
    if (!continueRoutine) {  // a component has requested a forced-end of Routine
      routineForceEnded = true;
      return Scheduler.Event.NEXT;
    }
    
    continueRoutine = false;  // reverts to True if at least one component still running
    for (const thisComponent of InstruccionesComponents)
      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
        continueRoutine = true;
        break;
      }
    
    // refresh the screen if continuing
    if (continueRoutine) {
      return Scheduler.Event.FLIP_REPEAT;
    } else {
      return Scheduler.Event.NEXT;
    }
  };
}


function InstruccionesRoutineEnd(snapshot) {
  return async function () {
    //--- Ending Routine 'Instrucciones' ---
    for (const thisComponent of InstruccionesComponents) {
      if (typeof thisComponent.setAutoDraw === 'function') {
        thisComponent.setAutoDraw(false);
      }
    }
    psychoJS.experiment.addData('Instrucciones.stopped', globalClock.getTime());
    // update the trial handler
    if (currentLoop instanceof MultiStairHandler) {
      currentLoop.addResponse(inicio.corr, level);
    }
    psychoJS.experiment.addData('inicio.keys', inicio.keys);
    if (typeof inicio.keys !== 'undefined') {  // we had a response
        psychoJS.experiment.addData('inicio.rt', inicio.rt);
        psychoJS.experiment.addData('inicio.duration', inicio.duration);
        routineTimer.reset();
        }
    
    inicio.stop();
    // the Routine "Instrucciones" was not non-slip safe, so reset the non-slip timer
    routineTimer.reset();
    
    // Routines running outside a loop should always advance the datafile row
    if (currentLoop === psychoJS.experiment) {
      psychoJS.experiment.nextEntry(snapshot);
    }
    return Scheduler.Event.NEXT;
  }
}


var loopEnsayo;
function loopEnsayoLoopBegin(loopEnsayoLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    loopEnsayo = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.RANDOM,
      extraInfo: expInfo, originPath: undefined,
      trialList: 'estimulos.csv',
      seed: undefined, name: 'loopEnsayo'
    });
    psychoJS.experiment.addLoop(loopEnsayo); // add the loop to the experiment
    currentLoop = loopEnsayo;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisLoopEnsayo of loopEnsayo) {
      snapshot = loopEnsayo.getSnapshot();
      loopEnsayoLoopScheduler.add(importConditions(snapshot));
      loopEnsayoLoopScheduler.add(EnsayoRoutineBegin(snapshot));
      loopEnsayoLoopScheduler.add(EnsayoRoutineEachFrame());
      loopEnsayoLoopScheduler.add(EnsayoRoutineEnd(snapshot));
      loopEnsayoLoopScheduler.add(loopEnsayoLoopEndIteration(loopEnsayoLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function loopEnsayoLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(loopEnsayo);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function loopEnsayoLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var EnsayoMaxDurationReached;
var _respuesta_allKeys;
var EnsayoMaxDuration;
var EnsayoComponents;
function EnsayoRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
    
    //--- Prepare to start Routine 'Ensayo' ---
    t = 0;
    frameN = -1;
    continueRoutine = true; // until we're told otherwise
    // keep track of whether this Routine was forcibly ended
    routineForceEnded = false;
    EnsayoClock.reset(routineTimer.getTime());
    routineTimer.add(2.000000);
    EnsayoMaxDurationReached = false;
    // update component parameters for each repeat
    txtPalabra.setColor(new util.Color(color));
    txtPalabra.setText(palabra);
    respuesta.keys = undefined;
    respuesta.rt = undefined;
    _respuesta_allKeys = [];
    // Run 'Begin Routine' code from code
    window.trialGazeX = [];
    window.trialGazeY = [];
    window.trialGazeT = [];
    psychoJS.experiment.addData('Ensayo.started', globalClock.getTime());
    EnsayoMaxDuration = null
    // keep track of which components have finished
    EnsayoComponents = [];
    EnsayoComponents.push(cruz);
    EnsayoComponents.push(txtPalabra);
    EnsayoComponents.push(respuesta);
    
    for (const thisComponent of EnsayoComponents)
      if ('status' in thisComponent)
        thisComponent.status = PsychoJS.Status.NOT_STARTED;
    return Scheduler.Event.NEXT;
  }
}


var frameRemains;
function EnsayoRoutineEachFrame() {
  return async function () {
    //--- Loop for each frame of Routine 'Ensayo' ---
    // get current time
    t = EnsayoClock.getTime();
    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
    // update/draw components on each frame
    
    // *cruz* updates
    if (t >= 0.0 && cruz.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      cruz.tStart = t;  // (not accounting for frame time here)
      cruz.frameNStart = frameN;  // exact frame index
      
      cruz.setAutoDraw(true);
    }
    
    
    // if cruz is active this frame...
    if (cruz.status === PsychoJS.Status.STARTED) {
    }
    
    frameRemains = 0.0 + 0.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
    if (cruz.status === PsychoJS.Status.STARTED && t >= frameRemains) {
      // keep track of stop time/frame for later
      cruz.tStop = t;  // not accounting for scr refresh
      cruz.frameNStop = frameN;  // exact frame index
      // update status
      cruz.status = PsychoJS.Status.FINISHED;
      cruz.setAutoDraw(false);
    }
    
    
    // *txtPalabra* updates
    if (t >= 0.0 && txtPalabra.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      txtPalabra.tStart = t;  // (not accounting for frame time here)
      txtPalabra.frameNStart = frameN;  // exact frame index
      
      txtPalabra.setAutoDraw(true);
    }
    
    
    // if txtPalabra is active this frame...
    if (txtPalabra.status === PsychoJS.Status.STARTED) {
    }
    
    frameRemains = 0.0 + 1.0 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
    if (txtPalabra.status === PsychoJS.Status.STARTED && t >= frameRemains) {
      // keep track of stop time/frame for later
      txtPalabra.tStop = t;  // not accounting for scr refresh
      txtPalabra.frameNStop = frameN;  // exact frame index
      // update status
      txtPalabra.status = PsychoJS.Status.FINISHED;
      txtPalabra.setAutoDraw(false);
    }
    
    
    // *respuesta* updates
    if (t >= 0.5 && respuesta.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      respuesta.tStart = t;  // (not accounting for frame time here)
      respuesta.frameNStart = frameN;  // exact frame index
      
      // keyboard checking is just starting
      psychoJS.window.callOnFlip(function() { respuesta.clock.reset(); });  // t=0 on next screen flip
      psychoJS.window.callOnFlip(function() { respuesta.start(); }); // start on screen flip
      psychoJS.window.callOnFlip(function() { respuesta.clearEvents(); });
    }
    frameRemains = 0.5 + 1.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
    if (respuesta.status === PsychoJS.Status.STARTED && t >= frameRemains) {
      // keep track of stop time/frame for later
      respuesta.tStop = t;  // not accounting for scr refresh
      respuesta.frameNStop = frameN;  // exact frame index
      // update status
      respuesta.status = PsychoJS.Status.FINISHED;
      frameRemains = 0.5 + 1.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (respuesta.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        respuesta.tStop = t;  // not accounting for scr refresh
        respuesta.frameNStop = frameN;  // exact frame index
        // update status
        respuesta.status = PsychoJS.Status.FINISHED;
        respuesta.status = PsychoJS.Status.FINISHED;
          }
        
      }
      
      // if respuesta is active this frame...
      if (respuesta.status === PsychoJS.Status.STARTED) {
        let theseKeys = respuesta.getKeys({
          keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
          waitRelease: false
        });
        _respuesta_allKeys = _respuesta_allKeys.concat(theseKeys);
        if (_respuesta_allKeys.length > 0) {
          respuesta.keys = _respuesta_allKeys[_respuesta_allKeys.length - 1].name;  // just the last key pressed
          respuesta.rt = _respuesta_allKeys[_respuesta_allKeys.length - 1].rt;
          respuesta.duration = _respuesta_allKeys[_respuesta_allKeys.length - 1].duration;
        }
      }
      
      // Run 'Each Frame' code from code
      if (window.webgazerReady && typeof webgazer !== 'undefined') {
        const pred = webgazer.getCurrentPrediction();
        if (pred) {
          window.trialGazeX.push(Math.round(pred.x));
          window.trialGazeY.push(Math.round(pred.y));
          window.trialGazeT.push(Math.round(t * 1000));
        }
      }
      // check for quit (typically the Esc key)
      if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
        return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
      }
      
      // check if the Routine should terminate
      if (!continueRoutine) {  // a component has requested a forced-end of Routine
        routineForceEnded = true;
        return Scheduler.Event.NEXT;
      }
      
      continueRoutine = false;  // reverts to True if at least one component still running
      for (const thisComponent of EnsayoComponents)
        if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
          continueRoutine = true;
          break;
        }
      
      // refresh the screen if continuing
      if (continueRoutine && routineTimer.getTime() > 0) {
        return Scheduler.Event.FLIP_REPEAT;
      } else {
        return Scheduler.Event.NEXT;
      }
    };
  }
  
  
function EnsayoRoutineEnd(snapshot) {
    return async function () {
      //--- Ending Routine 'Ensayo' ---
      for (const thisComponent of EnsayoComponents) {
        if (typeof thisComponent.setAutoDraw === 'function') {
          thisComponent.setAutoDraw(false);
        }
      }
      psychoJS.experiment.addData('Ensayo.stopped', globalClock.getTime());
      // update the trial handler
      if (currentLoop instanceof MultiStairHandler) {
        currentLoop.addResponse(respuesta.corr, level);
      }
      psychoJS.experiment.addData('respuesta.keys', respuesta.keys);
      if (typeof respuesta.keys !== 'undefined') {  // we had a response
          psychoJS.experiment.addData('respuesta.rt', respuesta.rt);
          psychoJS.experiment.addData('respuesta.duration', respuesta.duration);
          }
      
      respuesta.stop();
      // Run 'End Routine' code from code
      const meanX = window.trialGazeX.length > 0
        ? Math.round(window.trialGazeX.reduce((a, b) => a + b, 0) / window.trialGazeX.length)
        : '';
      const meanY = window.trialGazeY.length > 0
        ? Math.round(window.trialGazeY.reduce((a, b) => a + b, 0) / window.trialGazeY.length)
        : '';
      
      psychoJS.experiment.addData('gaze_mean_x', meanX);
      psychoJS.experiment.addData('gaze_mean_y', meanY);
      psychoJS.experiment.addData('gaze_trace_x', JSON.stringify(window.trialGazeX));
      psychoJS.experiment.addData('gaze_trace_y', JSON.stringify(window.trialGazeY));
      psychoJS.experiment.addData('gaze_trace_t_ms', JSON.stringify(window.trialGazeT));
      if (routineForceEnded) {
          routineTimer.reset();} else if (EnsayoMaxDurationReached) {
          EnsayoClock.add(EnsayoMaxDuration);
      } else {
          EnsayoClock.add(2.000000);
      }
      // Routines running outside a loop should always advance the datafile row
      if (currentLoop === psychoJS.experiment) {
        psychoJS.experiment.nextEntry(snapshot);
      }
      return Scheduler.Event.NEXT;
    }
  }
  
  
var FinalMaxDurationReached;
var _salir_allKeys;
var FinalMaxDuration;
var FinalComponents;
function FinalRoutineBegin(snapshot) {
    return async function () {
      TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
      
      //--- Prepare to start Routine 'Final' ---
      t = 0;
      frameN = -1;
      continueRoutine = true; // until we're told otherwise
      // keep track of whether this Routine was forcibly ended
      routineForceEnded = false;
      FinalClock.reset();
      routineTimer.reset();
      FinalMaxDurationReached = false;
      // update component parameters for each repeat
      salir.keys = undefined;
      salir.rt = undefined;
      _salir_allKeys = [];
      psychoJS.experiment.addData('Final.started', globalClock.getTime());
      FinalMaxDuration = null
      // keep track of which components have finished
      FinalComponents = [];
      FinalComponents.push(textoFinal);
      FinalComponents.push(salir);
      
      for (const thisComponent of FinalComponents)
        if ('status' in thisComponent)
          thisComponent.status = PsychoJS.Status.NOT_STARTED;
      return Scheduler.Event.NEXT;
    }
  }
  
  
function FinalRoutineEachFrame() {
    return async function () {
      //--- Loop for each frame of Routine 'Final' ---
      // get current time
      t = FinalClock.getTime();
      frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
      // update/draw components on each frame
      if (typeof webgazer !== 'undefined') {
        webgazer.end();
      }
      
      // *textoFinal* updates
      if (t >= 0 && textoFinal.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        textoFinal.tStart = t;  // (not accounting for frame time here)
        textoFinal.frameNStart = frameN;  // exact frame index
        
        textoFinal.setAutoDraw(true);
      }
      
      
      // if textoFinal is active this frame...
      if (textoFinal.status === PsychoJS.Status.STARTED) {
      }
      
      
      // *salir* updates
      if (t >= 0.2 && salir.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        salir.tStart = t;  // (not accounting for frame time here)
        salir.frameNStart = frameN;  // exact frame index
        
        // keyboard checking is just starting
        psychoJS.window.callOnFlip(function() { salir.clock.reset(); });  // t=0 on next screen flip
        psychoJS.window.callOnFlip(function() { salir.start(); }); // start on screen flip
        psychoJS.window.callOnFlip(function() { salir.clearEvents(); });
      }
      
      // if salir is active this frame...
      if (salir.status === PsychoJS.Status.STARTED) {
        let theseKeys = salir.getKeys({
          keyList: typeof ['space'] === 'string' ? [['space']] : ['space'], 
          waitRelease: false
        });
        _salir_allKeys = _salir_allKeys.concat(theseKeys);
        if (_salir_allKeys.length > 0) {
          salir.keys = _salir_allKeys[_salir_allKeys.length - 1].name;  // just the last key pressed
          salir.rt = _salir_allKeys[_salir_allKeys.length - 1].rt;
          salir.duration = _salir_allKeys[_salir_allKeys.length - 1].duration;
          // a response ends the routine
          continueRoutine = false;
        }
      }
      
      // check for quit (typically the Esc key)
      if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
        return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
      }
      
      // check if the Routine should terminate
      if (!continueRoutine) {  // a component has requested a forced-end of Routine
        routineForceEnded = true;
        return Scheduler.Event.NEXT;
      }
      
      continueRoutine = false;  // reverts to True if at least one component still running
      for (const thisComponent of FinalComponents)
        if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
          continueRoutine = true;
          break;
        }
      
      // refresh the screen if continuing
      if (continueRoutine) {
        return Scheduler.Event.FLIP_REPEAT;
      } else {
        return Scheduler.Event.NEXT;
      }
    };
  }
  
  
function FinalRoutineEnd(snapshot) {
    return async function () {
      //--- Ending Routine 'Final' ---
      for (const thisComponent of FinalComponents) {
        if (typeof thisComponent.setAutoDraw === 'function') {
          thisComponent.setAutoDraw(false);
        }
      }
      psychoJS.experiment.addData('Final.stopped', globalClock.getTime());
      salir.stop();
      // the Routine "Final" was not non-slip safe, so reset the non-slip timer
      routineTimer.reset();
      
      // Routines running outside a loop should always advance the datafile row
      if (currentLoop === psychoJS.experiment) {
        psychoJS.experiment.nextEntry(snapshot);
      }
      return Scheduler.Event.NEXT;
    }
  }
  
  
function importConditions(currentLoop) {
    return async function () {
      psychoJS.importAttributes(currentLoop.getCurrentTrial());
      return Scheduler.Event.NEXT;
      };
  }
  
  
async function quitPsychoJS(message, isCompleted) {
    // Check for and save orphaned data
    if (psychoJS.experiment.isEntryEmpty()) {
      psychoJS.experiment.nextEntry();
    }
    psychoJS.window.close();
    psychoJS.quit({message: message, isCompleted: isCompleted});
    
    return Scheduler.Event.QUIT;
  }
