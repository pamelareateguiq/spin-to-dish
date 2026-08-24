# Spin & Cook

Crea una web app llamada “¿Qué cocino hoy?”, diseñada principalmente para usarla desde un celular y grabar videos verticales para TikTok.

OBJETIVO

La aplicación debe elegir aleatoriamente una categoría de recetas y luego elegir aleatoriamente un número de video dentro de esa categoría.

IMPORTANTE: NO necesitamos registrar las recetas individualmente. Los videos ya existen dentro de mis colecciones de TikTok. La aplicación solamente debe trabajar con las categorías y la cantidad de videos de cada una.

CATEGORÍAS

Usar exactamente estas categorías:

🥢 Asiático — 128 videos

🍿 Snacks — 180 videos

🍞 Pan y masa — 78 videos

🥕 Vegetales — 35 videos

🍰 Postres — 100 videos

🍲 Sopas — 79 videos

🥩 Carne — 21 videos

🥫 Salsas — 54 videos

🍝 Pastas — 56 videos

🍗 Pollo — 26 videos

🥗 Ensalada — 10 videos

FLUJO PRINCIPAL

La pantalla inicial debe mostrar:

🎰
¿QUÉ COCINO HOY?

Texto pequeño:

“Deja que el azar decida.”

Botón grande:

🎲 GIRAR

Al pulsarlo comienza la animación de selección de categoría.

ANIMACIÓN DE CATEGORÍA

Mostrar los emojis de las categorías pasando rápidamente.

Ejemplo:

🥢 → 🍿 → 🍞 → 🥕 → 🍰 → 🍲 → 🥩 → 🥫 → 🍝 → 🍗 → 🥗

La animación debe durar aproximadamente 2–3 segundos y desacelerar antes de detenerse.

Al terminar, mostrar claramente:

¡CATEGORÍA!

Emoji grande.

Nombre de la categoría.

Cantidad de videos disponibles.

Ejemplo:

🥢

ASIÁTICO

128 videos

Después mostrar un botón:

🎲 ELEGIR VIDEO

SELECCIÓN DEL VIDEO

Al pulsar “ELEGIR VIDEO”, generar un número aleatorio entre 1 y la cantidad máxima de videos de esa categoría.

Ejemplo:

Asiático tiene 128 videos → elegir un número entre 1 y 128.

Durante aproximadamente 2–3 segundos mostrar números cambiando rápidamente:

012
087
034
119
006
091
063

La animación debe desacelerar y terminar en el número seleccionado.

El resultado debe mostrarse de manera grande:

🥢 ASIÁTICO

063

VIDEO #063

Texto:

“Busca este video en tu colección de TikTok.”

IMPORTANTE SOBRE LOS NÚMEROS

Los números son independientes dentro de cada categoría.

Por ejemplo:

Asiático:
#001–#128

Snacks:
#001–#180

Postres:
#001–#100

etc.

NO mostrar el número global de 767 recetas.

BOTONES DESPUÉS DEL RESULTADO

Mostrar:

🔄 GIRAR DE NUEVO

y

🏠 NUEVA CATEGORÍA

“Girar de nuevo” debe volver a elegir solamente el número dentro de la categoría actual.

“Nueva categoría” debe volver al primer sorteo y seleccionar una categoría nueva.

DISEÑO

Quiero que se sienta como una pequeña máquina de azar / ruleta moderna, pero relacionada con comida.

Debe ser:

divertida

limpia

visual

muy fácil de entender

optimizada para celular

pensada para grabar videos de TikTok

con números y emojis grandes

animaciones fluidas

botones grandes para poder tocar desde el celular

No quiero una interfaz empresarial ni una dashboard complicada.

La pantalla principal debe concentrarse en la ruleta.

ESTILO VISUAL

Usar fondo claro y una estética moderna de cocina.

Los emojis deben tener bastante protagonismo.

La tipografía debe ser grande y fácil de leer en una grabación.

El resultado final debe tener suficiente contraste para que pueda verse claramente en un video vertical.

FORMATO

Optimizar primero para:

9:16 / móvil

Pero hacer que también funcione correctamente en computadora.

INFORMACIÓN SECUNDARIA

En una esquina o parte inferior mostrar:

11 categorías

767 videos

Esto representa el total actual de videos de todas las colecciones.

REGLAS DEL SORTEO

Usar selección verdaderamente aleatoria.

No debe existir ningún patrón visible.

Si sale nuevamente un número que ya salió anteriormente, NO importa en esta primera versión.

No es necesario guardar historial todavía.

No es necesario conectar TikTok.

No es necesario introducir manualmente las recetas.

No crear una base de datos de recetas individuales.

EXPERIENCIA DEL USUARIO

Quiero que el proceso se sienta así:

“¿Qué voy a cocinar?”

🎰 La categoría gira.

😱 Descubro la categoría.

🎰 El número gira.

😱 Descubro el número.

Abro TikTok.

Busco ese video en mi colección.

Cocino lo que salió.

ESTRUCTURA DE DATOS

Mantener las categorías en una estructura fácilmente editable, por ejemplo:

category:

name

emoji

count

De esta forma posteriormente pueda agregar nuevas categorías o modificar la cantidad de videos sin tener que modificar toda la aplicación.

IMPORTANTE

Construye una primera versión completamente funcional.

No agregues funciones innecesarias todavía.

Prioridad:

Sorteo de categoría.

Animación.

Sorteo de número.

Animación.

Resultado.

Botones para volver a girar.

Quiero que el código quede organizado de manera que posteriormente podamos agregar historial, recetas realizadas, dificultad, tiempo de preparación y modo especial para grabar TikToks.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://spin-to-dish.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/de44a85c-cf4d-4e79-9740-2b4600282ebb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
