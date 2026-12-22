# Web de AIME con Astro y Decap CMS

## Edición local

En Windows, abre **Iniciar-AIME.cmd** y espera a que Astro muestre la dirección local. Abre [el panel](http://127.0.0.1:4322/admin/) para editar y [la portada](http://127.0.0.1:4322/) para revisar el resultado. Mantén la ventana abierta mientras trabajas.

Para iniciar manualmente, ejecuta `npm ci` y `npm run dev` desde la raíz del repositorio, y `npm run cms` en otra terminal. El editor usa el puerto 8082 para guardar en esta copia. La demostración de PROPUESTA-DECAP usa otros puertos.

Los cambios se guardan en `src/content/` y los adjuntos en `public/uploads/`. Revisa los archivos con `git status -sb` y comprueba que estás en `feature/cms` antes de registrar cambios. El repositorio es público. Usa únicamente material apto para difusión.

Cada envío a `feature/cms` compila el sitio y publica el resultado en `https://pruebas.aimecuador.org/`. En GitHub, limita el entorno `pruebas` a esa rama y configura los secretos `PRUEBAS_FTP_SERVER`, `PRUEBAS_FTP_USER` y `PRUEBAS_FTP_PASSWORD`. La raíz de la cuenta FTPS debe ser la carpeta del subdominio. La publicación del dominio principal usa el flujo de `main`.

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
