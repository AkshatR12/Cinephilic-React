# Cinephilic Client

React client application built with Vite.

## Development

```sh
npm install
npm run dev
```

## Google sign-in

Google sign-in requires a Google OAuth 2.0 **Web application** client ID:

1. In Google Cloud Console, create a Web application OAuth client and add
   `http://localhost:5173` as an authorized JavaScript origin. Add any other
   local or deployed origins where the client will run.
2. Copy `.env.example` to `.env` in this directory and replace
   `VITE_GOOGLE_CLIENT_ID` with that client ID.
3. Configure the same value as `GOOGLE_CLIENT_ID` for the server (for local
   development, set it in `Server/.env`).
4. Restart both the Vite client and the Spring Boot server after changing
   environment variables.

The client ID is public configuration, not a client secret. Do not put a
Google client secret in the client environment.

## Checks

```sh
npm run lint
npm run build
```
.\mvnw.cmd spring-boot:run