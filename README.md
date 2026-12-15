# Angular authentication

An Angular 20 client with a login form, a guarded dashboard and an HTTP interceptor.

## Local setup

Use Node.js 22.12 or later in the 22.x series and npm. Start a compatible API at `http://localhost:5286/api` or edit the base URL in [AuthService](src/app/services/auth.service.ts). Allow requests from the local Angular origin in your API’s CORS settings.

```sh
npm ci
npm start
```

Open [the application](http://localhost:4200). The root route redirects to `/login`. The client posts `username` and `password` to `/api/auth/login` and expects `accessToken`, `refreshToken` and a `user` object with `id`, `name` and `role`.

## Check the flow

Visit `/dashboard` before signing in to check the guard. Sign in with a test account, reload the dashboard, then log out and revisit the protected URL. The demo stores tokens in local storage. The API must independently authorize each protected request.

Run `npm run build` to compile the app and `npm test` to launch the test runner.
