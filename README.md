# NRLauncher — Ninja's Rise Official Launcher

Launcher multiplataforma (Windows, macOS y Linux) desarrollado con **Electron + React + TypeScript + Tailwind CSS** para el servidor **Ninja's Rise**.

## Características principales

- **Multi-Modpack / Multi-Versión:** Configurado para **Ninja's Rise 1.12.2 (Forge + CatServer)** y preparado para agregar más perfiles o migrar a versiones futuras (1.20.1 / 1.21+ con Forge, Fabric o Vanilla).
- **Java Automático:** Descarga e instala automáticamente **Eclipse Temurin** (Java 8, 17 o 21 según el perfil) sin tocar el Java del sistema.
- **Autenticación Mixta:** Inicio de sesión con **Microsoft (Premium)** y **Modo Offline (No-Premium)** con UUID determinístico compatible con CatServer.
- **Sincronización Delta de Mods:** Lee `manifest.json` desde [`imarriaga20/Ninja-s-Rise-Proyect`](https://github.com/imarriaga20/Ninja-s-Rise-Proyect), verifica hashes SHA-256, descarga solo mods nuevos/actualizados y elimina mods obsoletos automáticamente.
- **Monitor de Servidor en Vivo:** Muestra jugadores conectados y ping en cuanto configures la IP en `manifest.json` (y estado "En desarrollo" mientras tanto).
- **Consola en Vivo y Ajustes:** Control de RAM, resolución, argumentos JVM, carpeta aislada y visor de logs en tiempo real.

## Desarrollo local

```bash
npm install
npm run dev
```

## Compilar instaladores

```bash
npm run build:win    # Windows (.exe NSIS)
npm run build:mac    # macOS (.dmg)
npm run build:linux  # Linux (.AppImage / .deb)
```

## Conectar los mods de `Ninja-s-Rise-Proyect`

1. Copia [`scripts/generate-manifest.mjs`](scripts/generate-manifest.mjs) a `Ninja-s-Rise-Proyect/scripts/generate-manifest.mjs`.
2. Copia [`scripts/github-action-update-manifest.yml`](scripts/github-action-update-manifest.yml) a `Ninja-s-Rise-Proyect/.github/workflows/update-manifest.yml`.
3. Cada vez que hagas `git push` con nuevos mods en `Ninja-s-Rise-Proyect`, GitHub Actions regenerará `manifest.json` automáticamente y todos los jugadores recibirán la actualización al abrir **NRLauncher**.
