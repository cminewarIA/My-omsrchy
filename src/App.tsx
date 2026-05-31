import React, { useState } from "react";
import Header from "./components/Header";
import HardwareForm from "./components/HardwareForm";
import BuildConsole from "./components/BuildConsole";
import RecipeDisplay from "./components/RecipeDisplay";
import { HardwareProfile, IsoRecipe } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { Cpu, Terminal, Sparkles, HelpCircle, ArrowRight, CornerDownRight, Check, CheckCircle2 } from "lucide-react";

export default function App() {
  const [profile, setProfile] = useState<HardwareProfile | null>(null);
  const [recipe, setRecipe] = useState<IsoRecipe | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [isBuildComplete, setIsBuildComplete] = useState(false);
  const [errorString, setErrorString] = useState<string | null>(null);

  // Triggers the AI pipeline to analyze drivers & packages
  const handleProfileSubmit = async (selectedProfile: HardwareProfile) => {
    setIsGenerating(true);
    setProfile(selectedProfile);
    setErrorString(null);

    try {
      const response = await fetch("/api/generate-omarchy-iso", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(selectedProfile)
      });

      if (!response.ok) {
        throw new Error("Ocurrió un error consultando al servicio de IA de Omarchy");
      }

      const generatedRecipe: IsoRecipe = await response.json();
      setRecipe(generatedRecipe);
      
      // Auto-trigger compilation simulation once recipe is returned
      setIsBuilding(true);
    } catch (e: any) {
      console.error(e);
      setErrorString(e.message || "No se ha podido conectar con el Generador Inteligente.");
      setProfile(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setProfile(null);
    setRecipe(null);
    setIsGenerating(false);
    setIsBuilding(false);
    setIsBuildComplete(false);
    setErrorString(null);
  };

  return (
    <div id="app_root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-all selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Premium Studio Navigation Header */}
      <Header onReset={handleReset} isFormSubmitting={isGenerating} />

      {/* Main Core Viewport */}
      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
        
        {/* Step progress indicator bar */}
        <div className="grid grid-cols-3 gap-3 max-w-3xl mx-auto font-mono text-[11px] font-bold text-center uppercase tracking-wider text-slate-500">
          <div className={`p-2 rounded-lg border flex items-center justify-center gap-1.5 transition-all ${!profile ? 'border-cyan-500/50 bg-cyan-950/20 text-cyan-400' : 'border-slate-900 bg-slate-900/30 text-slate-400'}`}>
            <span>1. Hardware</span>
          </div>
          <div className={`p-2 rounded-lg border flex items-center justify-center gap-1.5 transition-all ${profile && !isBuildComplete ? 'border-cyan-500/50 bg-cyan-950/20 text-cyan-400' : 'border-slate-900 bg-slate-900/30 text-slate-400'}`}>
            <span>2. Compilación</span>
          </div>
          <div className={`p-2 rounded-lg border flex items-center justify-center gap-1.5 transition-all ${isBuildComplete ? 'border-cyan-500/50 bg-cyan-950/20 text-cyan-400' : 'border-slate-900 bg-slate-900/30 text-slate-400'}`}>
            <span>3. Descarga ISO</span>
          </div>
        </div>

        {/* Global Error Notice feedback */}
        {errorString && (
          <div className="p-4 bg-red-950/40 border border-red-900/40 text-red-200 text-sm rounded-xl max-w-3xl mx-auto flex items-center justify-between">
            <p className="leading-relaxed">Error: {errorString}</p>
            <button
              onClick={() => setErrorString(null)}
              className="text-xs font-mono font-bold bg-slate-950 px-2 py-1 rounded border border-slate-800 hover:text-white"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Dynamic content sections */}
        <AnimatePresence mode="wait">
          
          {/* Section 1: Spec form selection */}
          {!profile && !isGenerating && (
            <motion.div
              key="hardware-input"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Context hero card info */}
              <div className="bg-gradient-to-tr from-slate-900/80 to-slate-950/80 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden relative">
                <div className="space-y-3 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-950 border border-cyan-800 rounded-full text-xs font-mono text-cyan-400 font-semibold">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Controladores e ISO a Medida</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
                    Prepara una ISO de instalación para Omarchy
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed font-light">
                    Omarchy se adapta mejor cuando conoce tu hardware exacto. Este asistente inteligente analiza tu configuración de CPU y GPU, determina los controladores propietarios necesarios (como NVIDIA DKMS) y empaqueta un script de instalación completo para que lo instales de inmediato.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col gap-3.5 min-w-[240px] font-mono text-xs">
                  <span className="text-cyan-400 font-bold block pb-1 border-b border-slate-800">
                    Sugerencia Técnica
                  </span>
                  <div className="space-y-2 text-slate-400">
                    <div className="flex items-start gap-1">
                      <ArrowRight className="h-3.5 w-3.5 text-slate-600 shrink-0 mt-0.5" />
                      <span>Para conocer tu GPU en Linux:</span>
                    </div>
                    <code className="bg-slate-950 p-1.5 rounded block text-slate-200 text-[10px]">
                      lspci | grep -i vga
                    </code>
                    <div className="flex items-start gap-1 mt-1">
                      <ArrowRight className="h-3.5 w-3.5 text-slate-600 shrink-0 mt-0.5" />
                      <span>Para CPU o sistema básico:</span>
                    </div>
                    <code className="bg-slate-950 p-1.5 rounded block text-slate-200 text-[10px]">
                      lscpu | grep 'Model name'
                    </code>
                  </div>
                </div>
              </div>

              {/* Hardware configuration form */}
              <HardwareForm onSubmit={handleProfileSubmit} isLoading={isGenerating} />
            </motion.div>
          )}

          {/* Section 2: Loading State */}
          {isGenerating && (
            <motion.div
              key="generating-ai-recipe"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto space-y-5"
            >
              <div className="relative p-6">
                <div className="absolute inset-0 rounded-full bg-cyan-500/10 blur-xl animate-pulse" />
                <svg className="animate-spin h-10 w-10 text-cyan-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white tracking-tight">Escribiendo Receta Omarchy...</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">
                  Gemini está analizando la GPU {profile?.gpuVendor.toUpperCase()} y los firmwares para crear configuraciones estables de boot, instalación y controladores.
                </p>
              </div>
            </motion.div>
          )}

          {/* Section 3: Terminal Compiler Simulator */}
          {profile && !isGenerating && !isBuildComplete && (
            <motion.div
              key="compiling-iso"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white font-mono">WORKSPACE TEMP: /tmp/omarchy-iso</h3>
                  <p className="text-xs text-slate-400 mt-0.5">La compilación de la imagen arrancará simulando la inyección nativa de tus controladores.</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 font-mono">
                    GPU: {profile.gpuVendor}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 font-mono">
                    DE: {profile.desktopEnv}
                  </span>
                </div>
              </div>

              <BuildConsole
                profile={profile}
                onBuildComplete={() => setIsBuildComplete(true)}
                isBuilding={isBuilding}
                setIsBuilding={setIsBuilding}
              />
            </motion.div>
          )}

          {/* Section 4: Final Config / Downloads Viewer */}
          {isBuildComplete && recipe && profile && (
            <motion.div
              key="result-recipe-viewer"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 25, stiffness: 120 }}
              className="space-y-6"
            >
              
              {/* Build successful banner info */}
              <div className="p-5 bg-emerald-950/20 border border-emerald-800/40 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-white">¡ISO Omarchy Personalizada Ensamblada con Éxito!</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Se han generado todas las instrucciones de pre-instalación y el instalador automatizado para tu equipo con gráficos <strong>{profile.gpuModel || profile.gpuVendor.toUpperCase()}</strong>.
                    </p>
                  </div>
                </div>
                
                <button
                  id="btn_recompile_again"
                  onClick={handleReset}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 font-semibold cursor-pointer active:scale-95 transition-all text-center self-start md:self-center"
                >
                  Configurar Otro Hardware
                </button>
              </div>

              {/* Recipe Display */}
              <RecipeDisplay recipe={recipe} profile={profile} />

              {/* Bottom steps for next operations guide */}
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-cyan-400 animate-pulse" />
                  <span>Próximos Pasos para Instalar Omarchy en tu PC</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs text-slate-400">
                  <div className="space-y-2 p-3 bg-slate-950/30 border border-slate-800/60 rounded-xl relative">
                    <span className="text-cyan-400 font-black text-lg block mb-1">1</span>
                    <strong className="text-white block">Prepara los Archivos</strong>
                    <p className="leading-relaxed">Descarga los scripts haciendo clic en el botón superior en formato de texto plano y colócalos en tu directorio de trabajo.</p>
                  </div>

                  <div className="space-y-2 p-3 bg-slate-950/30 border border-slate-800/60 rounded-xl relative">
                    <span className="text-cyan-400 font-black text-lg block mb-1">2</span>
                    <strong className="text-white block font-sans">Compila el ISO (Opcional)</strong>
                    <p className="leading-relaxed">Ejecuta el script <code className="text-cyan-400 text-[10px]">build_iso.sh</code> en cualquier entorno Arch Linux para generar la imagen de arranque <code className="text-cyan-400 text-[10px]">omarchy-custom.iso</code>.</p>
                  </div>

                  <div className="space-y-2 p-3 bg-slate-950/30 border border-slate-800/60 rounded-xl relative">
                    <span className="text-cyan-400 font-black text-lg block mb-1">3</span>
                    <strong className="text-white block font-sans">Instalación Directa</strong>
                    <p className="leading-relaxed">Escribe la ISO en un pendrive USB, reinicia tu PC con UEFI, bootea y ejecuta <code className="text-cyan-400 text-[10px]">./install.sh</code> para realizar la instalación en disco definitivo.</p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Humble Footer with neutral information */}
      <footer className="py-6 border-t border-slate-900 mt-12 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500 font-mono">
          <span>Omarchy OS Custom ISO Project Studio - Diseñado bajo estándares de máxima rigurosidad y rendimiento.</span>
        </div>
      </footer>

    </div>
  );
}
