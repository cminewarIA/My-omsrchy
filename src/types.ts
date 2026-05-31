export interface HardwareProfile {
  gpuVendor: 'nvidia' | 'amd' | 'intel' | 'generic';
  gpuModel: string;
  cpuVendor: 'amd' | 'intel' | 'generic';
  desktopEnv: 'gnome' | 'kde' | 'xfce' | 'cinnamon' | 'hyprland' | 'none';
  kernel: 'linux' | 'linux-lts' | 'linux-zen' | 'linux-hardened';
  extraDrivers: string[];
  extraUtils: string[];
  hostname: string;
  customPrompt: string;
}

export interface IsoRecipe {
  summary: string;
  recommendedDrivers: string[];
  builderScript: string;
  installerScript: string;
  pacmanConf: string;
  packagesList: string;
  grubConfig: string;
  troubleshooting: string;
}

export interface BuildLogLine {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'command';
}

export interface BuildStep {
  id: string;
  label: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  progress: number;
}
