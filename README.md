# Web de AIME con Astro y Decap CMS

## Edición local

Usa npm con Node.js 22.24.0, la versión comprobada en las compilaciones. La actualización de Astro requiere como mínimo Node.js 22.23.4. Después de actualizar desde Astro 5, ejecuta `npm ci` para instalar las versiones de `package-lock.json`. Los dos despliegues utilizan este mismo archivo.

En Windows, abre **Iniciar-AIME.cmd** y espera a que Astro muestre la dirección local. Abre [el panel](http://127.0.0.1:4322/admin/) para editar y [la portada](http://127.0.0.1:4322/) para revisar el resultado. Mantén la ventana abierta mientras trabajas.

Para iniciar manualmente, ejecuta `npm ci` y `npm run dev` desde la raíz del repositorio, y `npm run cms` en otra terminal. El editor usa el puerto 8082 para guardar en esta copia. La demostración de PROPUESTA-DECAP usa otros puertos.

Los cambios se guardan en `src/content/` y los adjuntos en `public/uploads/`. Revisa los archivos con `git status -sb` y comprueba que estás en `feature/cms` antes de registrar cambios. El repositorio es público. Usa únicamente material apto para difusión.

Cada envío a `feature/cms` compila el sitio y publica el resultado en `https://pruebas.aimecuador.org/`. En GitHub, limita el entorno `pruebas` a esa rama y configura los secretos `PRUEBAS_FTP_SERVER`, `PRUEBAS_FTP_USER` y `PRUEBAS_FTP_PASSWORD`. La raíz de la cuenta FTPS debe ser la carpeta del subdominio. La publicación del dominio principal usa el flujo de `main`.

## Publicación oficial

La web y el [editor oficial](https://www.aimecuador.org/admin/) usan `main`. Las solicitudes de integración solo validan la compilación. La integración en `main`, los cambios guardados en el editor oficial y la ejecución diaria de las 00:17 de Ecuador continental compilan y publican la web. GitHub puede retrasar una ejecución programada. Un cambio de fecha se refleja en la siguiente publicación correcta.

1. Antes de la primera publicación, respalda `public_html` en cPanel, incluidos los archivos ocultos. Guarda la copia fuera de las carpetas públicas. Conserva también el identificador de la última versión estable de `main`.
2. Registra una aplicación privada de GitHub para AIME con página de inicio `https://www.aimecuador.org/admin/` y retorno `https://www.aimecuador.org/auth/callback.php`. Desactiva el webhook y permite leer y escribir contenido únicamente en `Aimecuador/aime-website`. El inicio de sesión comprueba el identificador de la cuenta Aimecuador y el permiso de escritura. Esta comprobación limita el editor. Los permisos del repositorio se gestionan por separado en GitHub.
3. En el inicio de cPanel crea `aime-decap-produccion.ini` con permisos `600` y las mismas dos claves que en el ejemplo de pruebas, usando los valores exclusivos de la aplicación oficial. El archivo debe quedar fuera de `public_html`. Evita incluir secretos en el código, los adjuntos o los registros.
4. La publicación usa los secretos existentes `SERVER`, `USER` y `PASSWORD` y comprueba que la cuenta FTPS sea `deploy@aimecuador.org`. Debe tener como raíz `public_html`. El entorno `produccion` debe limitarse a `main`. El despliegue mantiene el `.htaccess` raíz del alojamiento y usa su propio registro de sincronización.
5. Ejecuta `npm run build:oficial` para comprobar la salida de producción o `npm run build:pruebas` para la del subdominio. Solo se modifica la salida de `dist/`. Verifica que las páginas, el editor y el retorno de GitHub funcionen en el destino después de publicar.

Si falla una compilación, el trabajo de publicación se omite. Si una transferencia deja el sitio incompleto, restaura la copia de cPanel y revierte la integración mediante una solicitud de cambios en GitHub antes de reanudar los despliegues. No elimines la copia de seguridad hasta validar todas las rutas y los adjuntos.

## Acceso a Decap en pruebas

En [el panel de pruebas](https://pruebas.aimecuador.org/admin/) se inicia sesión con GitHub. La aplicación debe estar instalada solo en `Aimecuador/aime-website` y tener permiso de lectura y escritura de contenido. La dirección de retorno es `https://pruebas.aimecuador.org/auth/callback.php`. El servidor necesita PHP con cURL y sesiones. Cuando caduque el acceso, vuelve a iniciar sesión.

En el directorio de inicio de cPanel, junto a las carpetas `public_html` y `pruebas.aimecuador.org` y fuera de ambas, crea `aime-decap-pruebas.ini` con permisos `600`. Usa los valores de **Client ID** y **Client secret** de la aplicación de pruebas. Mantén este archivo fuera de Git y de las carpetas públicas.

```ini
client_id=REEMPLAZAR
client_secret=REEMPLAZAR
```

Decap escribe en `feature/cms`. El permiso de la aplicación abarca el repositorio. Configura las protecciones de `main` en GitHub por separado.

## Astro Starter Kit

```sh
npm create astro@latest -- --template basics
```

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/withastro/astro/tree/latest/examples/basics)
[![Open with CodeSandbox](https://assets.codesandbox.io/github/button-edit-lime.svg)](https://codesandbox.io/p/sandbox/github/withastro/astro/tree/latest/examples/basics)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/withastro/astro?devcontainer_path=.devcontainer/basics/devcontainer.json)

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

![just-the-basics](https://github.com/withastro/astro/assets/2244813/a0a5533c-a856-4198-8470-2d67b1d7c554)

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src/
│   ├── layouts/
│   │   └── Layout.astro
│   └── pages/
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
