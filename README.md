# ImpulsaCreadores — Comunidad 100% Gratuita con Login de YouTube (@JeydedMusic)

Plataforma gratuita (`$0`) con **inicio de sesión con YouTube (Google OAuth)** y **verificación real de acciones**:

1. **Login con YouTube (`Conectar YouTube`):** Al iniciar sesión con Google (`youtube.readonly`), la web obtiene automáticamente el `@usuario` y `Channel ID` real del visitante para evitar suplantaciones.
2. **Suscripción obligatoria a `@JeydedMusic` (`+20 pts`):** Verifica vía `subscriptions.list (mine=true)` si realmente está suscrito antes de desbloquear el formulario de alta.
3. **Vistas reales (`YT.Player` API):** Solo avanza los `30s` mientras el video se reproduce en primer plano (`+4 pts`).
4. **Comentarios (`+6 pts`) y Likes (`+4 pts`) reales:** Comprobados contra YouTube Data API v3 (`commentThreads.list` y `videos.getRating`).

---

## Cómo activar el Login con YouTube y Verificación en 5 minutos ($0)
1. En [Google Cloud Console](https://console.cloud.google.com/), crea un proyecto gratis y habilita **YouTube Data API v3** (`10,000` unidades gratis/día).
2. Crea una **API Key** y pégala en `YOUTUBE_API_KEY` dentro de `apps-script-backend.gs`.
3. Crea un **ID de cliente de OAuth 2.0 (Aplicación web)**:
   - En **Orígenes autorizados de JavaScript**, agrega tu dominio (ej. `https://tu-web.pages.dev` y `http://localhost:4185` para pruebas locales).
   - Copia el **Client ID** y pégalo en `"googleClientId"` dentro de `creators.json`.
4. Crea una hoja en [Google Sheets](https://sheets.new) → **Extensiones → Apps Script**, pega `apps-script-backend.gs`, despliega como **Aplicación web** (`Ejecutar como: Yo`, `Acceso: Cualquier usuario`) y pega su URL `/exec` en `"creatorsApiUrl"` dentro de `creators.json`.

## Cómo publicarla gratis y verla en vivo
- **En la web (recomendado):** Arrastra la carpeta completa a [Cloudflare Pages](https://pages.cloudflare.com/) (**Direct Upload**).
- **En tu PC ahora mismo:** Ejecuta `py -m http.server 4185 --directory .` y abre `http://127.0.0.1:4185` en tu navegador.
