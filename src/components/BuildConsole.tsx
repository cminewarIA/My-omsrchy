import React, { useState, useEffect, useRef } from "react";
import { Terminal, Play, Pause, FastForward, CheckSquare, RefreshCw, Volume2, VolumeX, Download } from "lucide-react";
import { BuildLogLine, BuildStep, HardwareProfile } from "../types";
import { motion } from "motion/react";

interface BuildConsoleProps {
  profile: HardwareProfile;
  onBuildComplete: () => void;
  isBuilding: boolean;
  setIsBuilding: (val: boolean) => void;
}

export default function BuildConsole({
  profile,
  onBuildComplete,
  isBuilding,
  setIsBuilding
}: BuildConsoleProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [steps, setSteps] = useState<BuildStep[]>([
    { id: '1', label: 'Cargar perfil de hardware y drivers', status: 'idle', progress: 0 },
    { id: '2', label: 'Generar scripts de compilación archiso', status: 'idle', progress: 0 },
    { id: '3', label: 'Preparar base airootfs y pacman mirrors', status: 'idle', progress: 0 },
    { id: '4', label: 'Descargar paquetes base del kernel Linux', status: 'idle', progress: 0 },
    { id: '5', label: 'Empaquetar controladores propietarios GP', status: 'idle', progress: 0 },
    { id: '6', label: 'Construir firmware initramfs y cargador', status: 'idle', progress: 0 },
    { id: '7', label: 'Generar e inyectar install.sh', status: 'idle', progress: 0 },
    { id: '8', label: 'Finalizar empaquetado ISO Omarchy', status: 'idle', progress: 0 }
  ]);

  const [logs, setLogs] = useState<BuildLogLine[]>([
    { id: '0', timestamp: new Date().toLocaleTimeString(), message: '--- INICIALIZANDO COMPILADOR DE ISO OMARCHY ---', type: 'info' }
  ]);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [speed, setSpeed] = useState<'normal' | 'fast' | 'instant'>('normal');

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Sound effect helper (Web Audio API synth-beeps)
  const playBeep = (freq = 800, type: OscillatorType = "sine", duration = 0.08) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.error(e);
    }
  };

  // Add log helper
  const addLog = (msg: string, type: BuildLogLine['type'] = 'info') => {
    setLogs(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        timestamp: new Date().toLocaleTimeString(),
        message: msg,
        type
      }
    ]);

    // Play tone based on log type
    if (type === 'success') playBeep(987.77, 'sine', 0.12); // B5 note
    else if (type === 'warn') playBeep(440, 'triangle', 0.15); // A4
    else if (type === 'error') playBeep(220, 'sawtooth', 0.3); // A3
    else if (type === 'command') playBeep(1200, 'sine', 0.03); // quick click
    else playBeep(700, 'sine', 0.04); // normal log ticker
  };

  // Auto scroll logs
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Main compilation loop logic
  useEffect(() => {
    if (!isBuilding) return;

    let timer: NodeJS.Timeout;
    const speedMs = speed === 'fast' ? 500 : speed === 'instant' ? 50 : 1200;

    const runSimulationStep = () => {
      setSteps(prevSteps => {
        const nextSteps = [...prevSteps];
        const step = nextSteps[currentStepIndex];

        if (!step) return prevSteps;

        // Start step if idle
        if (step.status === 'idle') {
          step.status = 'running';
          step.progress = 10;
          addLog(`Iniciando etapa: [${step.label}]...`, 'info');

          // Generate stage-specific logs
          if (step.id === '1') {
            addLog(`> Analizando especificaciones de GPU: ${profile.gpuVendor.toUpperCase()} (${profile.gpuModel || 'Genérico'})`, 'command');
            addLog(`> Procesador principal: ${profile.cpuVendor.toUpperCase()}. Cargando microcódigo correspondiente.`, 'info');
            addLog(`> Hostname configurado con éxito como: "${profile.hostname}"`, 'success');
          } else if (step.id === '2') {
            addLog(`> Creando estructura temporal de compilación en /tmp/omarchy-iso`, 'command');
            addLog(`> Configurando repositorios pacman en la maqueta base`, 'info');
            addLog(`> Inyectando el Kernel Linux ${profile.kernel.toUpperCase()}`, 'success');
          } else if (step.id === '3') {
            addLog(`> Descargando mirrorlist sincronizado para Arch Linux`, 'command');
            addLog(`> Generando estructura base '/' con airootfs`, 'info');
            if (profile.desktopEnv !== 'none') {
              addLog(`> Preparando archivos de sesión para entorno: ${profile.desktopEnv.toUpperCase()}`, 'info');
            }
          } else if (step.id === '4') {
            addLog(`> Descargando base, base-devel e instaladores iniciales...`, 'command');
            addLog(`> [PACMAN] Instalando 128 paquetes base de Omarchy`, 'info');
            addLog(`> Configurando locales en /etc/locale.gen en Español`, 'success');
          } else if (step.id === '5') {
            addLog(`> Empaquetando drivers de video: ${profile.gpuVendor.toUpperCase()}`, 'command');
            if (profile.gpuVendor === 'nvidia') {
              addLog(`> [MÓDULOS] Habilitando NVIDIA DRM y módulo propietario dkms`, 'warn');
              addLog(`> Asegurando nvidia-drm.modeset=1 en arranque`, 'info');
            } else if (profile.gpuVendor === 'amd') {
              addLog(`> [MESA] Inyectando soporte RadeonSI, Vulkan-Radeon y optimizadores AMDGPU`, 'success');
            } else {
              addLog(`> Integrando drivers genéricos Mesa 3D xf86-video-intel`, 'info');
            }
            profile.extraDrivers.forEach(drv => {
              addLog(`> Cargando soporte de hardware para: ${drv}`, 'success');
            });
          } else if (step.id === '6') {
            addLog(`> Ejecutando mkinitcpio -P para compilar microcódigo del kernel`, 'command');
            addLog(`> Configurando el cargador de arranque GRUB en el Live ISO`, 'info');
            addLog(`> Archivo de arranque GRUB cargado exitosamente`, 'success');
          } else if (step.id === '7') {
            addLog(`> Empaquetando instalador automatizado "install.sh" optimizado para este hardware`, 'command');
            addLog(`> Inyectando guías de solución de problemas y particionado en /root`, 'info');
          } else if (step.id === '8') {
            addLog(`> Creando binario iso comprimido mkarchiso final`, 'command');
            addLog(`> Verificando sumas de verificación md5 sum`, 'info');
            addLog(`> ¡ISO Omarchy personalizado compilada correctamente!`, 'success');
          }

          return nextSteps;
        }

        // Simulating progress
        if (step.status === 'running') {
          if (step.progress < 100) {
            step.progress += speed === 'instant' ? 30 : 25;
            if (step.progress >= 100) {
              step.progress = 100;
              step.status = 'completed';
              addLog(`Etapa completada con éxito: [${step.label}]`, 'success');

              // Move to next step if any
              if (currentStepIndex < steps.length - 1) {
                setCurrentStepIndex(currentStepIndex + 1);
              } else {
                // All completed!
                setIsBuilding(false);
                onBuildComplete();
                addLog('======= CONSTRUCCIÓN EXITOSA === COMPILACIÓN FINALIZADA =======', 'success');
              }
            } else {
              addLog(`... Procesando [${step.label}] (${step.progress}%)`, 'info');
            }
            return nextSteps;
          }
        }

        return prevSteps;
      });
    };

    timer = setTimeout(runSimulationStep, speedMs);

    return () => clearTimeout(timer);
  }, [isBuilding, currentStepIndex, speed]);

  const totalProgress = Math.round(
    (steps.reduce((acc, s) => acc + s.progress, 0) / (steps.length * 100)) * 100
  );

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl terminal-glow">
      
      {/* Console Topbar */}
      <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400 rotate-1 flex-shrink-0 animate-pulse" />
          <span className="text-xs font-mono font-bold text-slate-300">
            Consola de Compilación Omarchy ISO
          </span>
        </div>

        {/* Console stats */}
        <div className="flex items-center gap-3">
          {/* Sounds */}
          <button
            id="toggle_sounds"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1 rounded hover:bg-slate-800 text-xs text-slate-400 transition-colors flex items-center gap-1 ${soundEnabled ? 'text-cyan-400' : ''}`}
            title="Efectos de sonido retro"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline font-mono text-[10px]">Tono</span>
          </button>

          {/* Speed adjuster */}
          <div className="flex items-center bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[10px] font-mono gap-1 text-slate-300">
            <span className="text-slate-500">Velocidad:</span>
            {(['normal', 'fast', 'instant'] as const).map(option => (
              <button
                key={option}
                type="button"
                onClick={() => setSpeed(option)}
                className={`px-1.5 py-0.5 rounded capitalize ${speed === option ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'text-slate-400'}`}
              >
                {option === 'normal' ? '1x' : option === 'fast' ? '2x' : 'Inst.'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid: Left logs, Right steps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 min-h-[400px]">
        
        {/* Logs terminal area - 2 columns */}
        <div className="lg:col-span-2 bg-[#020617] border-b lg:border-b-0 lg:border-r border-slate-800 p-4 font-mono text-xs overflow-y-auto max-h-[480px] scrollbar-custom flex flex-col">
          <div className="flex-1 space-y-1.5">
            {logs.map((log) => {
              let color = 'text-slate-300';
              if (log.type === 'success') color = 'text-emerald-400 font-bold';
              else if (log.type === 'warn') color = 'text-amber-400';
              else if (log.type === 'error') color = 'text-red-400 font-bold';
              else if (log.type === 'command') color = 'text-cyan-400';

              return (
                <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-slate-600 select-none text-[10px] mt-0.5">[{log.timestamp}]</span>
                  <span className={`${color} whitespace-pre-wrap`}>
                    {log.message}
                  </span>
                </div>
              );
            })}
            <div ref={consoleEndRef} />
          </div>
        </div>

        {/* Build progress and steps - 1 column */}
        <div className="p-4 bg-slate-950 flex flex-col justify-between">
          
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <span className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Etapas de Creación</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">{totalProgress}%</span>
            </div>

            {/* Steps list */}
            <div className="space-y-2.5">
              {steps.map((step, idx) => {
                let statusColor = 'bg-slate-800 text-slate-500';
                let progressBg = 'bg-slate-800';
                let isCurrent = step.status === 'running';

                if (step.status === 'completed') {
                  statusColor = 'bg-emerald-950 text-emerald-400 border-emerald-800/50';
                  progressBg = 'bg-emerald-500';
                } else if (step.status === 'running') {
                  statusColor = 'bg-cyan-950 text-cyan-400 border-cyan-800/50 animate-pulse';
                  progressBg = 'bg-cyan-400';
                }

                return (
                  <div
                    key={step.id}
                    className={`p-2.5 rounded-lg border transition-all ${
                      isCurrent
                        ? 'border-cyan-800 bg-cyan-950/10'
                        : 'border-slate-900/40 bg-slate-900/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${statusColor}`}>
                          0{idx + 1}
                        </span>
                        <span className={`font-semibold ${isCurrent ? 'text-cyan-300' : 'text-slate-300'}`}>
                          {step.label}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        {step.status === 'completed' ? 'Hecho' : step.status === 'running' ? `${step.progress}%` : 'Espera'}
                      </span>
                    </div>

                    {/* mini progress bar */}
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${progressBg}`}
                        style={{ width: `${step.progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Terminal Actions */}
          <div className="pt-4 border-t border-slate-900 mt-4 space-y-3">
            <div className="flex gap-2">
              {isBuilding ? (
                <button
                  id="btn_pause_iso_assembly"
                  onClick={() => {
                    setIsBuilding(false);
                    addLog('Simulación PAUSADA por el operador.', 'warn');
                  }}
                  className="flex-1 py-2 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg flex items-center justify-center gap-1.5 transition-all"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pausar Ensamble</span>
                </button>
              ) : (
                <button
                  id="btn_play_iso_assembly"
                  disabled={totalProgress >= 100}
                  onClick={() => {
                    setIsBuilding(true);
                    addLog('Reanudando ensamble de ISO...', 'info');
                  }}
                  className="flex-1 py-2 text-xs bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-800 text-cyan-400 rounded-lg flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{totalProgress > 0 ? 'Reanudar' : 'Compilar ISO'}</span>
                </button>
              )}
            </div>
            
            <p className="text-[10px] text-slate-500 text-center leading-relaxed">
              *Este proceso simula paso a paso la construcción de paquetes en contenedores. El resultado incluye los códigos de arranque nativos.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
