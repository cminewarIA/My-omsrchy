import { Terminal, Shield, Cpu, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface HeaderProps {
  onReset: () => void;
  isFormSubmitting: boolean;
}

export default function Header({ onReset, isFormSubmitting }: HeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-950/60 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        
        {/* Left Side: Brand Concept */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-600 to-cyan-400 text-slate-950 shadow-md shadow-cyan-500/10">
            <Terminal className="h-6 w-6 stroke-[2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white leading-tight">
                Omarchy ISO Studio
              </h1>
              <span className="text-[10px] font-mono tracking-widest px-1.5 py-0.5 rounded bg-cyan-950 font-semibold text-cyan-400 border border-cyan-800">
                v1.0-STABLE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Configurador interactivo de controladores y utilidades para tu sistema personal
            </p>
          </div>
        </div>

        {/* Right Side: Quick Specs and actions */}
        <div className="flex items-center gap-3 self-end sm:self-center">
          <div className="hidden md:flex items-center gap-4 text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
            <div className="flex items-center gap-1.5 border-r border-slate-800 pr-3">
              <Shield className="h-3.5 w-3.5 text-cyan-400" />
              <span>Base: Arch Linux</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-emerald-400" />
              <span>x86_64 Core</span>
            </div>
          </div>

          <button
            id="btn_reset_studio"
            onClick={onReset}
            disabled={isFormSubmitting}
            className="flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 px-3 py-2 rounded-lg transition-all active:scale-95 disabled:opacity-50"
            title="Reiniciar configurador"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFormSubmitting ? 'animate-spin' : ''}`} />
            <span>Reiniciar</span>
          </button>
        </div>

      </div>
    </header>
  );
}
