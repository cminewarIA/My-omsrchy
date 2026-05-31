import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json({ limit: '10mb' }));

  // API Endpoint to generate Custom ISO setup details via Gemini
  app.post("/api/generate-omarchy-iso", async (req, res) => {
    try {
      const {
        gpuVendor,
        gpuModel,
        cpuVendor,
        desktopEnv,
        kernel,
        extraDrivers,
        extraUtils,
        hostname,
        customPrompt
      } = req.body;

      // Construct a very detailed prompt for Gemini
      const prompt = `
        Necesito crear una ISO personalizada para instalar el sistema Omarchy (basado en Arch Linux robusto y optimizado) en mi computadora personal.
        A continuación se detallan las especificaciones técnicas del hardware y preferencias seleccionadas:

        - Hostname deseado: ${hostname || 'omarchy-pc'}
        - Fabricante de GPU: ${gpuVendor} (Modelo exacto de GPU: ${gpuModel || 'No especificado'})
        - Procesador: ${cpuVendor}
        - Entorno de Escritorio: ${desktopEnv}
        - Kernel Linux seleccionado: ${kernel}
        - Controladores extra requeridos: ${extraDrivers?.join(", ") || "Ninguno"}
        - Herramientas y utilidades adicionales seleccionadas: ${extraUtils?.join(", ") || "Ninguno"}
        ${customPrompt ? `- Requisitos especiales del usuario: ${customPrompt}` : ""}

        Por favor, diseña las configuraciones óptimas tanto para crear la imagen ISO con 'archiso' como el Script de Instalación posterior en el disco.
        Debes determinar exactamente qué controladores propietarios o de código abierto (Mesa, NVIDIA dkms, xf86-video-intel, amdgpu, etc.), firmwares inalámbricos (Broadcom, Realtek) y utilidades de audio (Pipewire, etc.) se requieren para que el sistema arranque 100% funcional con aceleración gráfica.

        Genera el contenido estructurado en un formato JSON estricto de acuerdo al esquema indicado. Todo el texto de explicaciones debe estar en idioma Español.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Eres un ingeniero especialista en sistemas operativos del kernel Linux, distribuciones basadas en Arch Linux y configuración avanzada de hardware (NVIDIA, AMD GPU, controladores de audio y red). Generas scripts de instalación de bash libres de errores, optimizados y altamente explicados en Español.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "Un resumen técnico elegante explicando la configuración propuesta de controladores para este hardware específico.",
              },
              recommendedDrivers: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Lista de los controladores, módulos del kernel e hilos de firmware específicos recomendados para este equipo (ej: nvidia-dkms, mesa, sof-firmware).",
              },
              builderScript: {
                type: Type.STRING,
                description: "Un script en bash de nivel producción utilizando 'archiso' (o mkarchiso) para compilar una ISO personalizada con estos controladores embebidos.",
              },
              installerScript: {
                type: Type.STRING,
                description: "Un script bash interactivo 'install.sh' ultra-detallado para instalar Omarchy en el disco duro final, creando particiones, montando, pacstrap con los controladores y configurando el cargador de arranque GRUB.",
              },
              pacmanConf: {
                type: Type.STRING,
                description: "El archivo /etc/pacman.conf personalizado recomendado, incluyendo repositorios multilib si se requiere para Steam/Drivers comerciales.",
              },
              packagesList: {
                type: Type.STRING,
                description: "Lista cruda formateada linea por línea de los paquetes exactos recomendados para colocar en el archivo de configuración de paquetes de archiso (packages.x86_64).",
              },
              grubConfig: {
                type: Type.STRING,
                description: "Configuración o parámetros de boot recomendados (parámetros del kernel en GRUB_CMDLINE_LINUX_DEFAULT) para solucionar fallos, por ejemplo, amdgpu.modeset=1 o nvidia-drm.modeset=1.",
              },
              troubleshooting: {
                type: Type.STRING,
                description: "Guía de resolución de problemas de arranque típicos en español, enfocada en la combinación particular de GPU/CPU y placa base ingresada.",
              }
            },
            required: [
              "summary",
              "recommendedDrivers",
              "builderScript",
              "installerScript",
              "pacmanConf",
              "packagesList",
              "grubConfig",
              "troubleshooting"
            ]
          }
        }
      });

      const responseText = response.text || "{}";
      const resultData = JSON.parse(responseText);
      res.json(resultData);
    } catch (error: any) {
      console.error("Error generating ISO recipe via Gemini:", error);
      res.status(500).json({ error: error.message || "Error interno del servidor" });
    }
  });

  // Serve static files / Vite bundle in dev and production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
