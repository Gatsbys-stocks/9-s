# 9’s — Diseño web y sistemas a medida

Web comercial de **9’s**, un equipo que diseña y desarrolla páginas web, sistemas de reservas, catálogos, tiendas online y herramientas de gestión para negocios. Trabajamos online con clientes de Barcelona y de otras zonas. Sitio estático (HTML, CSS y JavaScript puro), sin frameworks y sin dependencias, con la mascota **Debug**, un mapache programador.

## El problema que resolví

Un equipo de desarrollo necesita una web que **explique qué hace, enseñe lo que puede construir y convierta visitas en conversaciones** — sin montar un servidor, sin pagar plataformas de terceros y sin que el cliente tenga que rellenar formularios largos. Construí una página que se explica sola y que lleva cada interés del visitante directamente al WhatsApp del equipo, con el mensaje ya escrito.

## Qué hice

- **Diseño oscuro y animado**: haz de luz, suelo en perspectiva que avanza, símbolos de código flotando, paneles de cristal con brillo que sigue al cursor y aparición suave al hacer scroll.
- **Primera pantalla**: título, texto breve y dos botones (*Cuéntanos tu idea* → formulario, *Ver trabajos* → proyectos), con Debug en el centro conectado por líneas con pulsos de luz a seis funciones (citas por WhatsApp, reservas, cobros, panel, tienda, dominio).
- **Logo de 9’s** (el mismo del agente): en vectorial en el menú y el pie (un solo `<symbol id="nines-logo">` en `index.html`), y sobre el gris plata en el icono de la pestaña.
- **Debug animado** en la portada: en gris, parpadea a ratos, sigue el ratón con los ojos (en el móvil mira a un lado y a otro), mueve la cola, respira y de vez en cuando sacude la oreja; al tocarlo, parpadea y mueve la oreja. Está hecho por capas (`img/debug/`: cuerpo, cola, oreja y la forma de los ojos), generadas a partir de `img/hero.png` con `scripts/debug-capas.py`.
- **Introducción de marca** cada vez que se abre o se recarga la portada (no al entrar por un enlace a una sección ni al volver atrás): Debug entra caminando, escupe la «s» y se convierte en el logo de 9’s. Es la misma animación del agente de 9’s, reescrita sin librerías (`js/intro.js`, dibujos en `js/intro-data.js`). Se salta con «Saltar intro», tocando la pantalla o con Esc; con «reducir movimiento» solo se ve el logo. Al terminar, el logo vuela hasta su sitio en el menú.
- **Animaciones** (`js/motion.js`): en la portada, la palabra del recuadro va cambiando («a medida», «con reservas», «con WhatsApp»…) con un cursor «9’s» como si la editáramos en directo; los títulos de sección suben línea a línea desde detrás de una máscara; un muro infinito e inclinado con las capturas de los trabajos; y las tarjetas de trabajos entran como una baraja. Todo se desactiva con «reducir movimiento».
- **Algunos de nuestros trabajos** justo debajo de la portada: Tattoo Reys Studio, Nayam, Katmandu (web con reservas conectada a su TPV, que se muestra en una tablet junto al móvil), Me la salto (calculadora de faltas para FP) y Nepali Church Barcelona. Cada uno lleva una captura real en móvil dentro de un marco de teléfono, sector, frase corta y botón *Ver web*. Las capturas se actualizan solas: cada día `.github/workflows/capturas.yml` ejecuta `scripts/capturas.mjs`, que vuelve a fotografiar cada web y sube la captura nueva solo si la web ha cambiado (también se puede lanzar a mano desde la pestaña *Actions*). Para añadir un trabajo nuevo: su tarjeta en `index.html` y una línea en `scripts/capturas.mjs`.
- **Precios** (sin IVA y con el dominio aparte): web informativa 140 €, web con WhatsApp 180 € (destacada; las dos con pago único y sin cuota), web profesional 220 € + 24 €/mes, web personalizada 260 € + 24 €/mes y, debajo, webs y sistemas a medida desde 350 € + 38 €/mes, con ejemplos de funciones que se combinan según el presupuesto. La cifra cuenta hasta su valor al aparecer y la palabra «Precios» se desliza de fondo. Cada botón deja la opción elegida en el formulario.
- **Encargos sueltos** con precio propio, en rejilla tipo *bento*: reservas (desde 90 €), TPV (desde 140 € por local), cobros (desde 60 €), gestión de clientes (desde 120 €) y catálogo (desde 80 €), separados del desarrollo a medida (desde 350 €), con un terminal que se escribe solo.
- **Qué podemos montar para tu negocio**: seis sectores con funciones concretas. El botón rellena una idea de partida en el formulario si está vacío.
- **Cómo trabajamos**: cuatro pasos con su «hash» de `git log` y una línea que avanza con el scroll; **preguntas frecuentes** (acordeón accesible) y página **404** propia.
- **Formulario breve → WhatsApp**: negocio, servicio (incluye «Aún no lo sé»), qué quiere conseguir y presupuesto opcional. Muestra una vista previa y abre `wa.me` con el mensaje preparado.
- **Adaptado a móvil**: menú desplegable (se cierra con Esc), botón flotante de WhatsApp siempre visible en móvil (se aparta mientras el formulario está en pantalla) y zonas seguras de iPhone.
- **Accesible**: enlace «Saltar al contenido», HTML semántico, foco visible, `aria-*` en menú y formulario y soporte de `prefers-reduced-motion` (sin animaciones: textos y precios fijos, sin pulsos, cinta ni movimiento del mapache).

## Estructura

```
9s-web/
├── index.html            # Página principal
├── 404.html              # Página de error
├── css/
│   ├── fonts.css         # Fuentes alojadas en el repo (@font-face)
│   └── styles.css        # Estilos
├── js/
│   ├── boot.js           # Marca "con JS" antes de pintar (archivo externo por la CSP)
│   ├── app.js            # Interacciones, formulario y envío a WhatsApp
│   └── count.js          # GoatCounter (estadísticas de visitas), alojado en el repo
├── img/                  # Mapache Debug, favicon, og.png (vista previa al compartir)
│   └── debug/            # Debug por capas para la animación de la portada
│   └── trabajos/         # Capturas de los proyectos publicados
├── fonts/                # Inter Tight y JetBrains Mono (SIL OFL)
├── scripts/
│   ├── serve.mjs         # Servidor local sin dependencias
│   └── check.mjs         # Comprobaciones de seguridad y calidad
├── .github/
│   ├── workflows/check.yml   # CI: ejecuta las comprobaciones en cada push/PR
│   └── dependabot.yml        # Actualiza las GitHub Actions
├── _headers              # Cabeceras de seguridad (Netlify / Cloudflare Pages)
├── robots.txt
├── SECURITY.md           # Política de seguridad
├── LICENSE
└── package.json          # Sin dependencias
```

## Configuración (solo `js/app.js`, primeras líneas)

```js
const CONTACT = {
  whatsapp: '34662925875',   // código de país + número, solo dígitos
  email: '',                 // opcional: aparece en el pie de página
  legal: [],                 // opcional: [{ label: 'Aviso legal', href: 'aviso-legal/' }, …]
};
const SERVICES = { … };      // servicios del formulario y cómo se nombran en el mensaje
```

Para añadir un trabajo publicado, copia un `<article class="work">` en `index.html` y guarda su captura (1280×800) en `img/trabajos/`.

## Estadísticas de visitas (GoatCounter)

La web cuenta visitas con [GoatCounter](https://www.goatcounter.com): sin cookies, sin guardar datos personales y sin banner de cookies. El panel está en https://9-s.goatcounter.com.

- El script oficial está **copiado en `js/count.js`** (licencia ISC) en lugar de cargarlo desde `gc.zgo.at`: así la política de seguridad no necesita permitir scripts de terceros.
- La CSP solo permite enviar datos a `https://9-s.goatcounter.com` (`img-src` y `connect-src` en `index.html` y `_headers`).
- Si cambias el nombre de tu cuenta de GoatCounter, cambia esa URL en tres sitios: la etiqueta `<script data-goatcounter=...>` y la CSP de `index.html`, y `_headers`.
- GoatCounter no cuenta las visitas desde `localhost`. Para que no cuente tus propias visitas, abre tu web con `#toggle-goatcounter` al final de la dirección una vez en cada navegador.
- Los bloqueadores de anuncios (uBlock, etc.) pueden impedir el conteo de algunos visitantes: es normal.

## Ejecutar en local

Necesitas [Node.js](https://nodejs.org) 18 o superior (no se instala nada más):

```bash
npm start          # abre http://localhost:5173
npm run check      # comprobaciones de seguridad y calidad
npm run versiones  # actualiza los ?v= de CSS/JS tras cambiarlos (check avisa si falta)
```

Los CSS, JS y las capas de Debug se enlazan con `?v=<huella>`: así, al publicar un cambio, los navegadores descargan la versión nueva al momento en vez de usar la copia guardada en caché (GitHub Pages la guarda 10 minutos).

También puedes abrir `index.html` directamente con doble clic.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `9s-web`) y sube estos archivos:

   ```bash
   git init
   git add .
   git commit -m "Primera versión de la web de 9's"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/9s-web.git
   git push -u origin main
   ```

2. En el repositorio: **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, rama `main`, carpeta `/ (root)`. Guarda.
3. En un minuto tendrás la web en `https://TU-USUARIO.github.io/9s-web/`.
4. *(Opcional)* Dominio propio: en la misma pantalla escribe tu dominio y activa **Enforce HTTPS**.

> En un repositorio de proyecto la web vive en `/9s-web/`. Todas las rutas son relativas, así que funciona sin cambios. Solo la `404.html` asume que el enlace roto está en la raíz del sitio.

## Seguridad

Resumen (detalle completo en [SECURITY.md](SECURITY.md)):

- Sitio **100 % estático**: sin servidor, base de datos, cuentas ni contraseñas.
- **Sin secretos** en el repositorio (el `.gitignore` bloquea `.env`, `*.pem`, `*.key`). El número de WhatsApp es un dato público de contacto, igual que en el enlace de la web.
- **Content Security Policy estricta**: solo se ejecuta código propio; sin scripts ni estilos en línea; sin recursos de terceros.
- **Fuentes alojadas en el repo** (sin Google Fonts): no se envía la IP de los visitantes a terceros.
- **Sin `innerHTML` con datos externos**; enlaces externos con `rel="noopener noreferrer"`.
- **Cero dependencias**: no hay paquetes que puedan ser comprometidos.
- **CI** que falla si alguien introduce código en línea, recursos externos o posibles secretos.
- Los datos del formulario **no pasan por ningún servidor**: se componen en el navegador y se envían por `wa.me`.

Antes de publicar, activa en GitHub: **2FA** en tu cuenta, **Secret scanning** y **Dependabot alerts** (Settings → Code security) y **protección de la rama `main`**.

## Licencia

Código bajo licencia [MIT](LICENSE). Las ilustraciones del mapache (`img/`) son propiedad de 9's — todos los derechos reservados. Las fuentes (`fonts/`) se distribuyen bajo SIL Open Font License 1.1.
