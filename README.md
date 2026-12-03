# GeoPWA — Semana 13
Mini aplicación de geolocalización basada en la práctica guiada. HTML, CSS y JavaScript sin compilación. Leaflet 1.9.4 y OpenStreetMap. No requiere API key, base de datos ni servidor backend.

## Ejecutar
1. Extrae el ZIP y abre GeoPWA en Visual Studio Code.
2. Instala Live Server si no lo tienes. Abre index.html con Open with Live Server. Usa la URL localhost o 127.0.0.1 que aparezca.
3. Pulsa Obtener ubicación y concede permiso. En Windows, activa también la ubicación del sistema.
4. Para usar el móvil, publica los archivos en un sitio HTTPS (por ejemplo GitHub Pages). Una IP local con HTTP normalmente no permite geolocalización.
5. Instala desde el botón Instalar app cuando aparezca, o desde el menú del navegador si ofrece esa opción.

## Pruebas y evidencias
- Ubicación: confirma latitud, longitud, precisión y marcador.
- Chrome DevTools: F12 > menú de tres puntos > More tools > Sensors. Selecciona una ubicación o introduce coordenadas. Pulsa Obtener ubicación.
- Seguimiento: pulsa Iniciar seguimiento, cambia coordenadas en Sensors y verifica que el marcador y recorrido cambien. Detén el seguimiento.
- Destino: fija un punto desde el mapa o el formulario. Simula coordenadas a menos de 50 metros del destino. Debe aparecer el aviso de llegada. Prueba la vibración en un móvil compatible; no todos los navegadores la admiten.
- Permisos: bloquea ubicación y confirma el mensaje de error; después vuelve a permitirla.
- Offline: abre la aplicación en línea, verifica que el Service Worker esté activo en DevTools > Application > Service Workers y recarga una vez en línea. Cambia Network a Offline y recarga. La interfaz debe permanecer disponible. El mapa base necesita conexión; Leaflet se obtiene de CDN y se almacena cuando pasa por el Service Worker activo. Las teselas de OpenStreetMap no se almacenan por el Service Worker.
- Captura evidencia de ubicación, mapa, seguimiento, llegada, instalación y caché.

## Archivos
index.html: interfaz; styles.css: diseño adaptable; app.js: ubicación, mapa, seguimiento y destino; sw.js: caché; manifest.json: instalación; iconos PNG: identidad visual.

## Alcance
Se incluye el reto de watchPosition y vibración, con radio de llegada de 50 m y distancia en línea recta (no navegación vial). La posición puede variar por precisión GPS. No se guarda ni se transmite el historial a un backend. La carga de mapas de terceros implica solicitudes de teselas. El seguimiento está diseñado para la aplicación abierta, no en segundo plano. No se requiere cámara o micrófono para el mini-proyecto.

## Vista planetaria
La vista inicial es un globo terrestre interactivo con proyección ortográfica, textura geográfica local de Natural Earth (datos de dominio público, baja resolución), fondo estrellado y marcadores GPS reales. Arrastra para rotar, usa +/− o la rueda para ampliar y toca la superficie para fijar destino. El botón Mapa de calles conserva Leaflet/OpenStreetMap para seleccionar destinos con precisión urbana. El planeta funciona offline después de instalar la caché; no es una imagen de Snapchat ni incluye datos sociales o mapas de calor ficticios. No es un mapa de navegación vial. Para destinos a 50 m usa la vista de calles o el formulario.

## Instalación mediante QR
Pulsa «Instalar en celular» en la cabecera. El QR se genera automáticamente con la dirección HTTPS de la aplicación publicada. Desde Live Server, introduce manualmente la URL HTTPS pública (por ejemplo, la de GitHub Pages) y pulsa Generar QR. Puedes guardar el PNG o copiar el enlace. Escanea el QR desde el móvil, abre el sitio y utiliza el menú de instalación de Chrome o Safari. El QR abre la aplicación: no instala automáticamente. No se genera un QR de localhost porque el teléfono no puede acceder al localhost de tu computadora. La generación es local, sin servicios externos; la librería QR se incluye en el ZIP y en la caché del Service Worker. No se ha publicado el sitio ni verificado su URL pública.
