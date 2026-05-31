import React, { useState } from "react";
import { Copy, Check, FileText, Code, CheckCircle, AlertTriangle, Terminal, Info, Download } from "lucide-react";
import { IsoRecipe, HardwareProfile } from "../types";
import { motion } from "motion/react";

interface RecipeDisplayProps {
  recipe: IsoRecipe;
  profile: HardwareProfile;
}

export default function RecipeDisplay({ recipe, profile }: RecipeDisplayProps) {
  const [activeSegment, setActiveSegment] = useState<'summary' | 'installer' | 'builder' | 'pacman' | 'packages' | 'troubleshoot'>('summary');
  const [copiedState, setCopiedState] = useState<Record<string, boolean>>({});

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedState(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedState(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const downloadFile = (content: string, filename: string) => {
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("No se pudo iniciar la descarga:", e);
    }
  };

  // Sections configuration
  const sections = [
    { id: 'summary' as const, label: 'Resumen de Hardware', icon: Info },
    { id: 'installer' as const, label: 'install.sh (Disco)', icon: Code },
    { id: 'builder' as const, label: 'build_iso.sh (archiso)', icon: Terminal },
    { id: 'pacman' as const, label: 'pacman.conf', icon: FileText },
    { id: 'packages' as const, label: 'Lista de Paquetes', icon: FileText },
    { id: 'troubleshoot' as const, label: 'Resolución de Problemas', icon: AlertTriangle },
  ];

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl transition-all">
      
      {/* Recipe Header */}
      <div className="px-6 py-5 bg-gradient-to-r from-slate-950/80 to-slate-900/80 border-b border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <h2 className="text-lg font-bold text-white tracking-tight">Receta Omarchy ISO Generada</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Revisa los códigos, scripts de bash y configuraciones generadas por la IA para tu hardware {profile.gpuVendor.toUpperCase()} / {profile.cpuVendor.toUpperCase()}.
          </p>
        </div>

        {/* Total Project Download Button */}
        <button
          id="btn_download_guide"
          onClick={() => {
            const readme = `
# Omarchy Custom Installer Project for ${profile.hostname}
Generado el ${new Date().toLocaleDateString()} para GPU: ${profile.gpuVendor} (${profile.gpuModel})

## Contenido del Entorno
1. \`install.sh\`: Script automatizado para instalar el sistema operativo al disco final.
2. \`build_iso.sh\`: Script para compilar tu propia ISO con archiso personalizada.
3. \`pacman.conf\`: Tu gestor de paquetes personalizado con repos habilitados.
4. \`packages.x86_64\`: Listado de paquetes de tu arquitectura.

## Resumen del Entorno
${recipe.summary}

## Grub Cmd Configs
${recipe.grubConfig}

---
Disfruta de tu sistema Omarchy adaptado.
`;
            downloadFile(readme, 'OMARCHY_INSTALL_GUIDE.md');
            downloadFile(recipe.installerScript, 'install.sh');
            downloadFile(recipe.builderScript, 'build_iso.sh');
          }}
          className="flex items-center gap-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 py-2.5 px-4 rounded-xl shadow-md cursor-pointer hover:shadow-emerald-500/10 active:scale-95 transition-all self-start md:self-center"
        >
          <Download className="h-4 w-4" />
          <span>Descargar Scripts del Proyecto</span>
        </button>
      </div>

      {/* Grid: Navigation list and Code block viewer */}
      <div className="grid grid-cols-1 md:grid-cols-4">
        
        {/* Navigation list */}
        <div className="md:col-span-1 border-r border-slate-800 bg-slate-950/20 p-4 space-y-1.5">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const active = activeSegment === sec.id;
            return (
              <button
                key={sec.id}
                id={`tab_recipe_${sec.id}`}
                onClick={() => setActiveSegment(sec.id)}
                className={`w-full text-left p-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                  active
                    ? 'bg-cyan-950/40 text-cyan-400 border border-cyan-800/40'
                    : 'text-slate-400 hover:bg-slate-900/40 hover:text-slate-200 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span>{sec.label}</span>
                </div>
              </button>
            );
          })}

          <div className="mt-6 p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 text-[11px] text-slate-400 leading-relaxed font-mono">
            <span className="text-cyan-400 font-bold block mb-1">Boot Kernel CMD:</span>
            <div className="bg-slate-950 p-2 rounded text-slate-300 overflow-x-auto break-all scrollbar-custom text-[10px]">
              {recipe.grubConfig}
            </div>
          </div>
        </div>

        {/* Content & Code blocks - 3 columns */}
        <div className="md:col-span-3 p-6 bg-slate-950/30 flex flex-col justify-between">
          
          <div className="flex-1">
            {activeSegment === 'summary' && (
              <div className="space-y-5">
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
                  <h3 className="text-sm font-bold text-white mb-2 font-mono uppercase tracking-wider text-cyan-400">Análisis del Experto</h3>
                  <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                    {recipe.summary}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider font-mono">Controladores y Módulos Recomendados</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {recipe.recommendedDrivers.map((drv, idx) => (
                      <div key={idx} className="p-3 bg-slate-900/30 border border-slate-800/60 rounded-xl flex items-center gap-2.5 font-mono text-xs">
                        <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                        <span className="font-semibold text-slate-200">{drv}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeSegment === 'installer' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">install.sh</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Script completo para correr dentro del live terminal tras bootear el ISO.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopy(recipe.installerScript, 'installer')}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[11px] text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      {copiedState['installer'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedState['installer'] ? 'Copiado' : 'Copiar'}</span>
                    </button>
                    <button
                      onClick={() => downloadFile(recipe.installerScript, 'install.sh')}
                      className="p-1 px-2.5 rounded-lg bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-800/40 text-[11px] text-cyan-400 cursor-pointer flex items-center gap-1 transition-all"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Descargar</span>
                    </button>
                  </div>
                </div>

                <pre className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl overflow-x-auto text-[11px] font-mono text-cyan-300 max-h-[350px] scrollbar-custom">
                  <code>{recipe.installerScript}</code>
                </pre>
              </div>
            )}

            {activeSegment === 'builder' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">build_iso.sh</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Compila tu ISO customizado usando la herramienta archiso.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopy(recipe.builderScript, 'builder')}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[11px] text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      {copiedState['builder'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedState['builder'] ? 'Copiado' : 'Copiar'}</span>
                    </button>
                    <button
                      onClick={() => downloadFile(recipe.builderScript, 'build_iso.sh')}
                      className="p-1 px-2.5 rounded-lg bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-800/40 text-[11px] text-cyan-400 cursor-pointer flex items-center gap-1 transition-all"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Descargar</span>
                    </button>
                  </div>
                </div>

                <pre className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl overflow-x-auto text-[11px] font-mono text-cyan-300 max-h-[350px] scrollbar-custom">
                  <code>{recipe.builderScript}</code>
                </pre>
              </div>
            )}

            {activeSegment === 'pacman' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">/etc/pacman.conf</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Repositorios requeridos para librerías de 32 bits y drivers.</p>
                  </div>
                  <button
                    onClick={() => handleCopy(recipe.pacmanConf, 'pacman')}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[11px] text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedState['pacman'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedState['pacman'] ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>

                <pre className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl overflow-x-auto text-[11px] font-mono text-slate-300 max-h-[350px] scrollbar-custom">
                  <code>{recipe.pacmanConf}</code>
                </pre>
              </div>
            )}

            {activeSegment === 'packages' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">packages.x86_64</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Lista de paquetes a inyectar en la ISO Omarchy.</p>
                  </div>
                  <button
                    onClick={() => handleCopy(recipe.packagesList, 'packages')}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[11px] text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedState['packages'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedState['packages'] ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>

                <pre className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl overflow-x-auto text-[11px] font-mono text-emerald-400 max-h-[350px] scrollbar-custom">
                  <code>{recipe.packagesList}</code>
                </pre>
              </div>
            )}

            {activeSegment === 'troubleshoot' && (
              <div className="space-y-4">
                <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-4 flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-rose-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-rose-300 uppercase tracking-wide font-mono">Consejo de Boot y Pantalla en Negro</h4>
                    <p className="text-xs text-rose-400/90 mt-1 leading-relaxed">
                      Si el Live USB de Omarchy se cuelga en pantallas negras o ciclos de parpadeo, asegúrate de activar el parámetro de boot <code className="bg-rose-950/60 px-1 py-0.5 rounded text-[11px] text-rose-200">{recipe.grubConfig.split(' ').find(x => x.includes('modeset')) || 'nomodeset'}</code> presionando "E" en el menu de bienvenida grub.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 leading-relaxed text-sm text-slate-300 whitespace-pre-line">
                  {recipe.troubleshooting}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
