# ToDo app — Back4App (Parse)

Frontend (Web Hosting) + Cloud Code backend for a per-user todo list.

## Memory (≤ 256 MB)

This bundle is built for **small instances**:

| Layer | Runtime | Typical RAM |
|-------|---------|-------------|
| **Frontend** | Static Web Hosting (`public/` only — HTML/CSS/vanilla JS + Parse browser SDK from CDN) | ~0 on your container |
| **Backend** | Parse **Cloud Code** (`cloud/main.js`, **zero** npm dependencies) | Handled by Back4App’s Cloud Code worker |

**Do not** add Python, Express, or Next.js on Back4App for this app — Parse stores data and runs `beforeSave` / cloud functions. That keeps your deploy inside **256 MB** if you later add a tiny container; for classic Parse apps you only upload `public/` + `cloud/`.

## 1. Create the Parse app

Back4App MCP `create_parse_app` may return **502** when their API is down. Use either:

- **Dashboard:** [Back4App](https://www.back4app.com) → **Create a new app** → name it e.g. `VisrivaTodoList`
- **Cursor MCP** (when healthy): ask the agent to run `create_parse_app` with your account key configured.

## 2. Keys

**Server Settings → Security & Keys** → copy **Application ID** and **JavaScript Key** into:

`public/config.js`

## 3. Schema (Dashboard → Database → Todo)

| Field      | Type    |
|-----------|---------|
| `title`   | String  |
| `done`    | Boolean |
| `sortOrder` | Number |
| `user`    | Pointer → `_User` |

**CLP:** Only authenticated users can create/read/update/delete (default for new classes is often open — lock down in **Security → Class Level Permissions** for `Todo`).

## 4. Deploy (MCP)

With the app created, deploy from repo root (agent or you with Back4App MCP):

1. `activate_web_hosting` → note `*.b4a.app` URL  
2. `deploy_cloud_code_files` → `cloud/main.js`, `cloud/package.json`  
3. `deploy_web_hosting_files` → everything under `public/`  
4. Optional: `call_parse_server_rest_api` to create `Todo` schema

Or use **Dashboard → Cloud Code** / **Web Hosting** and upload the same folders.

## 5. Try it

Open your `https://yourapp.b4a.app` (or Web Hosting URL) → **Sign up** → add todos.

Cloud function (optional test after login):

```bash
curl -X POST "https://parseapi.back4app.com/functions/todoStats" \
  -H "X-Parse-Application-Id: YOUR_APP_ID" \
  -H "X-Parse-Session-Token: USER_SESSION" \
  -H "Content-Type: application/json" \
  -d '{}'
```