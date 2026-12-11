# Roles y permisos

Recurso principal: **mensajes** (`Message`, lado N de la relacion 1:N con `Match`).

## Matriz de permisos

| Acción | Sin token | rol `user` | rol `admin` |
|---|---|---|---|
| `GET /api/mensajes` | 200 | 200 | 200 |
| `GET /api/mensajes/:id` | 200 | 200 | 200 |
| `POST /api/mensajes` | 401 | 201 | 201 |
| `PUT /api/mensajes/:id` | 401 | 403 | 200 |
| `PATCH /api/mensajes/:id` | 401 | 403 | 200 |
| `DELETE /api/mensajes/:id` | 401 | 403 | 204 |

- `requireAuth` valida el JWT (sin token o token inválido -> 401).
- `permitir("admin")` valida el rol (rol insuficiente -> 403).
- El orden en las rutas es: `requireAuth` -> `permitir(...)` -> `validarIdParam`/Zod -> controlador.

## Credenciales de prueba

| Rol | Email | Password |
|---|---|---|
| admin | `admin@machapp.com` | `secreto123` |
| user | `usuario@machapp.com` | `secreto123` |

Se crean con `npm run seed` (ver `seed.js`).

## Obtener los tokens

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@machapp.com\",\"password\":\"secreto123\"}"
```

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"usuario@machapp.com\",\"password\":\"secreto123\"}"
```

Cada respuesta trae `token` y `usuario.role`.

## Casos de prueba (PUT)

| # | Token | Comando | Esperado |
|---|---|---|---|
| 1 | Sin token | `PUT /api/mensajes/1` | 401 `Token de autenticación requerido` |
| 2 | `user` | `PUT /api/mensajes/1` | 403 `No tienes permisos para esta acción` |
| 3 | `admin` | `PUT /api/mensajes/1` | 200 (mensaje actualizado) |
| 4 | `admin` | `DELETE /api/mensajes/1` | 204 (sin contenido) |

Body del PUT (el `sender_id` se toma del token, no se envía):

```json
{
  "match_id": 1,
  "content": "Editado por admin"
}
```

```bash
curl -X PUT http://localhost:3000/api/mensajes/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_ADMIN" \
  -d "{\"match_id\":1,\"content\":\"Editado por admin\"}"
```

También puedes probarlo desde `docs/api-crud.http` (REST Client) usando las variables `@adminToken` y `@userToken`.
