@echo off
setlocal
cd /d "%~dp0" || exit /b 1

where.exe npm.cmd >nul 2>&1 || set "PATH=%ProgramFiles%\nodejs;%PATH%"
where.exe npm.cmd >nul 2>&1
if errorlevel 1 (
  echo No se encontro npm. Instala Node.js con npm y vuelve a abrir este archivo.
  pause
  exit /b 1
)

if not exist "node_modules\.bin\astro.cmd" goto instalar
if exist "node_modules\.bin\decap-server.cmd" goto iniciar
:instalar
call npm.cmd ci
if errorlevel 1 goto error

:iniciar
echo Abre http://127.0.0.1:4322/admin/ cuando Astro este listo.
node scripts\servicio-activo.mjs cms
if not errorlevel 1 goto sitio
node scripts\servicio-activo.mjs astro
if not errorlevel 1 (
  echo El sitio ya esta abierto. Esta ventana inicia el editor.
  call npm.cmd run cms
  exit /b
)
start "" /b "%ComSpec%" /d /c npm.cmd run cms
:sitio
node scripts\servicio-activo.mjs astro
if not errorlevel 1 (
  echo El sitio y el editor ya estan abiertos.
  exit /b 0
)
call npm.cmd run dev -- --host 127.0.0.1
if not errorlevel 1 exit /b 0
:error
pause
exit /b 1
