# Implementation Plan — Auth guard for reservations

## Bug confirmed

**Backend:** `SecurityConfig.java` line 27 reads:
```java
.requestMatchers(HttpMethod.POST, "/api/reservas").permitAll()
```
This explicitly opens `POST /api/reservas` to unauthenticated requests. `ReservaController.crearReserva` already accepts `@AuthenticationPrincipal Jwt jwt` and passes it (or `null`) to `ReservaService.crearReserva`, which then falls through to the guest-booking path (name + email required, no user linked). So an unauthenticated user **can** create a real reservation today.

**Frontend:** `BookingPage.jsx` never checks whether `user` is set before rendering the seat map or submitting. `api.js` attaches the JWT automatically when present, but makes the call regardless when it isn't.

**Public read access is already correct:** `GET /api/peliculas/**`, `GET /api/cines/**`, `GET /api/funciones/**`, and `GET /api/asientos/funcion/**` are all `permitAll()` and must remain so.

---

- [ ] 1. **Backend — protect POST /api/reservas**

      In `SecurityConfig.java`, change the rule that opens the reservation endpoint to everyone.
      Replace:
      ```java
      .requestMatchers(HttpMethod.POST, "/api/reservas").permitAll()
      ```
      with:
      ```java
      .requestMatchers(HttpMethod.POST, "/api/reservas").authenticated()
      ```
      This line must stay above the catch-all `.requestMatchers(HttpMethod.POST, "/api/**").hasRole("ADMIN")` rule (it already does in the current file — keep the ordering).
      After the change, any JWT-bearing request (any role) can book; a request without a JWT gets HTTP 401.

      Files: `BACKEND/src/main/java/com/project/cinerama/config/SecurityConfig.java`

      Verify: `cd BACKEND && mvn test` — all tests pass.

- [ ] 2. **Frontend — redirect unauthenticated users away from BookingPage**

      In `BookingPage.jsx`, add an auth guard so unauthenticated visitors are sent to `/web/login?next=<current URL>` before they ever see the seat map.

      Changes:
      1. Add `Navigate` and `useLocation` to the `react-router-dom` import in `BookingPage.jsx`.
      2. At the top of the `BookingPage()` default export function (before the show/movie/cinema lookups), call `const { user } = usePublic();` and `const location = useLocation();`. Hook calls must be unconditional so place them before early-return guards.
      3. After confirming the show, movie, and cinema are valid (the existing early-return checks), add:
         ```jsx
         if (!user) return <Navigate to={`/web/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
         ```
      4. Remove the `user` destructure from inside `BookingFlow` (it still uses `user` via `usePublic()` for pre-filling the payment form — that's fine, leave it; just don't duplicate the guard there).

      After login, `AuthPage.jsx` already reads the `next` search param and redirects the user back to the booking URL, so the round-trip works without any changes to `AuthPage`.

      Files: `FRONTEND/src/features/public/pages/BookingPage.jsx`

      Verify: `cd FRONTEND && npm test` — all existing tests pass (no component tests exist for BookingPage, so this is a build + unit-test check).

- [ ] 3. **Frontend test — document the 401 behavior**

      In `FRONTEND/tests/backend-api.test.js`, add one test that mocks `fetch` to return HTTP 401 and asserts that `createReservation(...)` throws (matching the error-handling path in `api.js` that converts non-OK responses to `Error`). This ensures the frontend handles a backend rejection correctly and documents the expected contract.

      Example skeleton:
      ```js
      test('createReservation lanza un error cuando el servidor devuelve 401', async () => {
        globalThis.fetch = async () =>
          new Response(JSON.stringify({ message: 'No autenticado' }), {
            status: 401,
            headers: { 'content-type': 'application/json' },
          });
        await assert.rejects(
          createReservation({ show: { id: 1 }, seatIds: [1], customer: { name: 'x', email: 'x@x.com' }, movie: {} }),
          /No autenticado/,
        );
      });
      ```

      Files: `FRONTEND/tests/backend-api.test.js`

      Verify: `cd FRONTEND && npm test` — new test plus all existing tests pass.
