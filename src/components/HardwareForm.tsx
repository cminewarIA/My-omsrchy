import React, { useState } from "react";
import { Cpu, Shield, HelpCircle, Sparkles, Sliders, ChevronDown } from "lucide-react";
import { HardwareProfile } from "../types";
import { motion } from "motion/react";

interface HardwareFormProps {
  onSubmit: (profile: HardwareProfile) => void;
  isLoading: boolean;
}

const PRESETS = [
  {
    name: "Estación de Trabajo NVIDIA Intel",
    desc: "Optimizado para renderizado, desarrollo y uso estable con gráficos NVIDIA y CPU Intel.",
    profile: {
      gpuVendor: 'nvidia' as const,
      gpuModel: 'NVIDIA GeForce RTX 4060 / 4070 / 4080',
      cpuVendor: 'intel' as const,
      desktopEnv: 'gnome' as const,
      kernel: 'linux-lts' as const,
      extraDrivers: ['broadcom-wl', 'sof-firmware', 'xf86-input-libinput'],
      extraUtils: ['tlp', 'flatpak', 'neofetch-ranger', 'developer-base'],
      hostname: 'omarchy-workstation',
      customPrompt: 'Optimiza la hibernación y acelera el renderizado CUDA.'
    }
  },
  {
    name: "Rendimiento Gaming All-AMD",
    desc: "Optimizado para máximo rendimiento Gaming, usando el kernel Zen con Hyprland de baja latencia.",
    profile: {
      gpuVendor: 'amd' as const,
      gpuModel: 'AMD Radeon RX 7800 XT / 7900 XTX',
      cpuVendor: 'amd' as const,
      desktopEnv: 'hyprland' as const,
      kernel: 'linux-zen' as const,
      extraDrivers: ['realtek-wifi', 'xf86-input-libinput', 'xbox-driver'],
      extraUtils: ['gaming-proton', 'gamemode', 'neofetch-ranger'],
      hostname: 'omarchy-beast',
      customPrompt: 'Habilita FSR y optimiza la configuración de baja latencia para la GPU de AMD con Pipewire.'
    }
  },
  {
    name: "Laptop Portátil Eficiente",
    desc: "Configuración ligera y de bajo consumo orientada a extender la duración de batería.",
    profile: {
      gpuVendor: 'intel' as const,
      gpuModel: 'Intel Iris Xe Graphics (Shared)',
      cpuVendor: 'intel' as const,
      desktopEnv: 'kde' as const,
      kernel: 'linux' as const,
      extraDrivers: ['sof-firmware', 'xf86-input-libinput'],
      extraUtils: ['tlp', 'flatpak', 'neofetch-ranger'],
      hostname: 'omarchy-portable',
      customPrompt: 'Minimiza la frecuencia de la CPU cuando esté con batería para ahorrar un 30% más.'
    }
  },
  {
    name: "Servidor / Consola Minimalista",
    desc: "Un sistema seguro, sin interfaz gráfica, utilizando el kernel asegurado.",
    profile: {
      gpuVendor: 'generic' as const,
      gpuModel: 'Matrox o VGA Genérico',
      cpuVendor: 'generic' as const,
      desktopEnv: 'none' as const,
      kernel: 'linux-hardened' as const,
      extraDrivers: [],
      extraUtils: ['developer-base'],
      hostname: 'omarchy-server',
      customPrompt: 'Asegura puertos de red, deshabilita kernel modules innecesarios.'
    }
  }
];

export default function HardwareForm({ onSubmit, isLoading }: HardwareFormProps) {
  // Config state
  const [profile, setProfile] = useState<HardwareProfile>({
    gpuVendor: 'nvidia',
    gpuModel: 'NVIDIA GeForce RTX 3060 Mobile',
    cpuVendor: 'intel',
    desktopEnv: 'gnome',
    kernel: 'linux',
    extraDrivers: ['sof-firmware', 'xf86-input-libinput'],
    extraUtils: ['tlp', 'neofetch-ranger'],
    hostname: 'omarchy-custom',
    customPrompt: ''
  });

  const [activeTab, setActiveTab] = useState<'specs' | 'presets'>('specs');

  const handleApplyPreset = (presetProfile: HardwareProfile) => {
    setProfile(presetProfile);
    setActiveTab('specs'); // Switch back to view it
  };

  const handleDriverToggle = (driver: string) => {
    setProfile(prev => ({
      ...prev,
      extraDrivers: prev.extraDrivers.includes(driver)
        ? prev.extraDrivers.filter(d => d !== driver)
        : [...prev.extraDrivers, driver]
    }));
  };

  const handleUtilToggle = (util: string) => {
    setProfile(prev => ({
      ...prev,
      extraUtils: prev.extraUtils.includes(util)
        ? prev.extraUtils.filter(u => u !== util)
        : [...prev.extraUtils, util]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(profile);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      
      {/* Tab Navigation */}
      <div className="flex border-b border-slate-800 mb-6">
        <button
          id="tab_hardware_config"
          onClick={() => setActiveTab('specs')}
          className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all flex items-center justify-center gap-2 ${
            activeTab === 'specs'
              ? 'border-cyan-500 text-cyan-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="h-4 w-4" />
          <span>Configurar Especificaciones</span>
        </button>
        <button
          id="tab_presets"
          onClick={() => setActiveTab('presets')}
          className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all flex items-center justify-center gap-2 ${
            activeTab === 'presets'
              ? 'border-cyan-500 text-cyan-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Presets de Hardware</span>
        </button>
      </div>

      {activeTab === 'presets' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRESETS.map((p, index) => (
            <div
              key={index}
              onClick={() => handleApplyPreset(p.profile)}
              className="group cursor-pointer p-4 bg-slate-950/40 hover:bg-slate-800/40 border border-slate-800/70 hover:border-cyan-800 rounded-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
                  {p.name}
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {p.desc}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-500">
                  GPU: {p.profile.gpuVendor.toUpperCase()} | CPU: {p.profile.cpuVendor.toUpperCase()}
                </span>
                <span className="text-cyan-400 group-hover:underline">Aplicar Preset &rarr;</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* CPU & GPU row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* CPU Vendor */}
            <div>
              <label htmlFor="cpu_vendor" className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">
                Arquitectura CPU
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['intel', 'amd', 'generic'].map((vendor) => (
                  <button
                    key={vendor}
                    type="button"
                    onClick={() => setProfile(prev => ({ ...prev, cpuVendor: vendor as any }))}
                    className={`p-3 rounded-lg border text-xs font-medium capitalize transition-all ${
                      profile.cpuVendor === vendor
                        ? 'bg-cyan-950/40 border-cyan-500 text-cyan-400'
                        : 'bg-slate-950/30 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {vendor}
                  </button>
                ))}
              </div>
            </div>

            {/* GPU Vendor */}
            <div>
              <label htmlFor="gpu_vendor" className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">
                Tarjeta Gráfica (GPU)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {['nvidia', 'amd', 'intel', 'generic'].map((vendor) => (
                  <button
                    key={vendor}
                    type="button"
                    onClick={() => setProfile(prev => ({ ...prev, gpuVendor: vendor as any }))}
                    className={`p-2.5 rounded-lg border text-xs font-medium capitalize transition-all ${
                      profile.gpuVendor === vendor
                        ? 'bg-cyan-950/40 border-cyan-500 text-cyan-400'
                        : 'bg-slate-950/30 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {vendor}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Model of GPU & Hostname */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="gpu_model_input" className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">
                Modelo exacto de GPU (Opcional)
              </label>
              <input
                id="gpu_model_input"
                type="text"
                value={profile.gpuModel}
                onChange={(e) => setProfile(prev => ({ ...prev, gpuModel: e.target.value }))}
                placeholder="ej. NVIDIA GeForce RTX 4060 Laptop"
                className="w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 outline-none transition-all"
              />
            </div>

            <div>
              <label htmlFor="hostname_input" className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">
                Nombre del Equipo (Hostname)
              </label>
              <input
                id="hostname_input"
                type="text"
                value={profile.hostname}
                onChange={(e) => setProfile(prev => ({ ...prev, hostname: e.target.value }))}
                placeholder="omarchy-pc"
                className="w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Desktop & Kernel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* DE */}
            <div>
              <label htmlFor="desktop_select" className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">
                Entorno de Escritorio
              </label>
              <select
                id="desktop_select"
                value={profile.desktopEnv}
                onChange={(e) => setProfile(prev => ({ ...prev, desktopEnv: e.target.value as any }))}
                className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-sm text-white outline-none transition-all"
              >
                <option value="gnome">GNOME (Muy moderno y pulido)</option>
                <option value="kde">KDE Plasma (Altamente configurable y ligero)</option>
                <option value="xfce">XFCE (Extremadamente liviano y clásico)</option>
                <option value="cinnamon">Cinnamon (Elegante y tradicional)</option>
                <option value="hyprland">Hyprland (Manejador de ventanas Wayland dinámico)</option>
                <option value="none">Sin Entorno (Sólo Consola TTY)</option>
              </select>
            </div>

            {/* Kernel */}
            <div>
              <label htmlFor="kernel_select" className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">
                Kernel Linux
              </label>
              <select
                id="kernel_select"
                value={profile.kernel}
                onChange={(e) => setProfile(prev => ({ ...prev, kernel: e.target.value as any }))}
                className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-sm text-white outline-none transition-all"
              >
                <option value="linux">Kernel Linux Estándar (Último mainline)</option>
                <option value="linux-lts">Kernel LTS (Soporte a largo plazo - Recomendado para estabilidad/NVIDIA)</option>
                <option value="linux-zen">Kernel Zen (Optimizado para Gaming y respuesta interactiva)</option>
                <option value="linux-hardened">Kernel Hardened (Seguridad reforzada)</option>
              </select>
            </div>
          </div>

          {/* Core Drivers (Checkbox Grid) */}
          <div>
            <span className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-3">
              Controladores Adicionales y Firmware
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'broadcom-wl', name: 'Broadcom Wi-Fi module', desc: 'Drivers propietarios broadcom-wl' },
                { id: 'realtek-wifi', name: 'Realtek dkms adapter', desc: 'Firmwares extras de Wi-Fi y BT' },
                { id: 'sof-firmware', name: 'Intel Audio Firmware (SOF)', desc: 'Pipewire para tarjetas integradas' },
                { id: 'xf86-input-libinput', name: 'Xorg Touchpad (Libinput)', desc: 'Desplazamiento multi-toque fluido' },
                { id: 'xbox-driver', name: 'Xbox Controller driver', desc: 'Para xpadneo / soporte de gamepad' },
                { id: 'rtl8125-ethernet', name: 'Realtek RTL8125 Ethernet', desc: 'Soporte adaptador 2.5Gbps' },
              ].map((drv) => {
                const checked = profile.extraDrivers.includes(drv.id);
                return (
                  <div
                    key={drv.id}
                    onClick={() => handleDriverToggle(drv.id)}
                    className={`cursor-pointer border p-3 rounded-lg select-none transition-all flex flex-col justify-between ${
                      checked
                        ? 'border-cyan-500/70 bg-cyan-950/20 text-cyan-200'
                        : 'border-slate-800/80 bg-slate-950/20 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}} // handled by div click
                        className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 h-3.5 w-3.5"
                      />
                      <span className="text-xs font-semibold">{drv.name}</span>
                    </div>
                    <span className="text-[10px] block mt-1.5 text-slate-500 leading-tight">
                      {drv.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Utilities & Extra Packages */}
          <div>
            <span className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-3">
              Herramientas y Características Avanzadas
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'gaming-proton', name: 'Entorno Gaming Pro (Steam + Proton)', desc: 'Habilita multilib, Wine dkms, y soporte para vulkan nativo.' },
                { id: 'tlp', name: 'Gestor TLP de Energía', desc: 'Recomendado para laptops. Maximiza batería un 25%.' },
                { id: 'gamemode', name: 'Feral GameMode', desc: 'Para optimizaciones de CPU/GPU al ejecutar juegos pesados.' },
                { id: 'flatpak', name: 'Soporte Flatpak', desc: 'Sandbox para aplicaciones de escritorio generales.' },
                { id: 'neofetch-ranger', name: 'Monitoreo Gráfico CLI (Neofetch, Btpm, Ranger)', desc: 'Utilidades estéticas preconfiguradas.' },
                { id: 'developer-base', name: 'Base Universales Developer (Git, Docker, Node, GCC)', desc: 'Compiladores esenciales.' },
              ].map((util) => {
                const checked = profile.extraUtils.includes(util.id);
                return (
                  <div
                    key={util.id}
                    onClick={() => handleUtilToggle(util.id)}
                    className={`cursor-pointer border p-3.5 rounded-xl select-none transition-all flex items-start gap-3 ${
                      checked
                        ? 'border-cyan-500/70 bg-cyan-950/20 text-cyan-200'
                        : 'border-slate-800/80 bg-slate-950/20 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}} // handled by click
                      className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-500 h-4 w-4 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold block">{util.name}</span>
                      <p className="text-[10px] text-slate-500 mt-1 leading-normal">{util.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom specifications prompts */}
          <div>
            <label htmlFor="custom_prompt_area" className="block text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">
              Instrucciones manuales para el Generador Inteligente (Opcional)
            </label>
            <textarea
              id="custom_prompt_area"
              rows={3}
              value={profile.customPrompt}
              onChange={(e) => setProfile(prev => ({ ...prev, customPrompt: e.target.value }))}
              placeholder="Ej. 'Agrega configuración dual-boot de Windows, configura el teclado español latinoamericano por defecto y optimiza el trackpad Synaptics...'"
              className="w-full bg-slate-950/50 border border-slate-800 hover:border-slate-700 focus:border-cyan-500 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-600 outline-none focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
            />
          </div>

          {/* Action Trigger Button */}
          <div className="pt-2">
            <button
              id="btn_submit_config"
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-slate-950 hover:shadow-lg hover:shadow-cyan-500/10 font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Generando Receta Omarchy Inteligente...</span>
                </>
              ) : (
                <>
                  <Cpu className="h-4.5 w-4.5" />
                  <span>Analizar y Crear Entorno de Compilación</span>
                </>
              )}
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
