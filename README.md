# Rule-Based Content Filter

A web application where users define keyword rules to automatically detect and visually annotate patterns in text — highlighted in a chosen color, or marked with a tooltip label.

## Tech Stack

| Layer    | Technology                       |
|----------|----------------------------------|
| Frontend | Next.js 14, TypeScript, Tailwind |
| Backend  | Express.js, TypeScript           |
| Database | Microsoft SQL Server (MSSQL)     |

---

## Prerequisites

Install these before starting:

1. **Node.js 18+** — download from [nodejs.org](https://nodejs.org)
2. **SQL Server Express** — search "SQL Server 2022 Express download" on Microsoft's site, install with the **Basic** option
3. **SQL Server Management Studio (SSMS)** — search "Download SSMS" on Microsoft's site

---

## Step 1 — Configure SQL Server

These steps are done once after installing SQL Server Express.

### Enable SQL Server Authentication

1. Open **SSMS**
2. In the connect dialog, set:
   - Server name: `localhost\SQLEXPRESS`
   - Authentication: **Windows Authentication**
   - Check **Trust server certificate** (under Options >> Connection Properties or on the main screen)
3. Click **Connect**
4. In Object Explorer (left panel), right-click the server → **Properties**
5. Go to **Security** → select **SQL Server and Windows Authentication mode** → click **OK**

### Enable the `sa` login

1. In Object Explorer, expand **Security** → **Logins** → right-click **sa** → **Properties**
2. **General** tab: set a password (e.g. `Admin123!`), uncheck "Enforce password policy"
3. **Status** tab: set Login to **Enabled**
4. Click **OK**

### Enable TCP/IP on port 1433

1. Open **SQL Server Configuration Manager** (search in Start menu)
2. Expand **SQL Server Network Configuration** → **Protocols for SQLEXPRESS**
3. Right-click **TCP/IP** → **Enable**
4. Double-click **TCP/IP** → go to **IP Addresses** tab → scroll to **IPAll**
5. Clear **TCP Dynamic Ports**, set **TCP Port** to `1433`
6. Click **OK**

### Restart SQL Server

Open **services.msc** → right-click **SQL Server (SQLEXPRESS)** → **Restart**

---

## Step 2 — Create the Database

In SSMS, click **New Query**, paste and run:

```sql
CREATE DATABASE content_filter;
GO
USE content_filter;
GO
```

Then run the schema file. In SSMS: **File** → **Open** → **File** → select `database/schema.sql` → click **Execute** (or press F5).

---

## Step 3 — Backend

```bash
cd backend

# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Open `backend/.env` and fill in your credentials:

```env
DB_SERVER=localhost
DB_PORT=1433
DB_DATABASE=content_filter
DB_USER=sa
DB_PASSWORD=Admin123!
DB_ENCRYPT=false
PORT=4000
FRONTEND_URL=http://localhost:3000
```

Start the backend:

```bash
npm install
npm run dev
```

You should see: `Backend running on http://localhost:4000`

---

## Step 4 — Frontend

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Testing

From the `backend` directory:

```bash
npm test
```

---

## Usage

1. **Create rules** in the left panel — set a keyword, match type, and action (highlight or tooltip).
2. **Enter text** in the right panel textarea.
3. Click **Process Text** — matched words appear highlighted or with tooltip labels.

### Match Types

| Type        | Behavior                                     |
|-------------|----------------------------------------------|
| Contains    | Keyword appears anywhere as a substring      |
| Starts With | Word starts with the keyword (word-level)    |
| Exact Match | Word exactly equals the keyword (word-level) |

### Actions

| Action    | Result                                        |
|-----------|-----------------------------------------------|
| Highlight | Matched text is colored with the chosen color |
| Tooltip   | Matched text shows a label badge on hover     |

---

## API Reference

| Method | Endpoint                | Description               |
|--------|-------------------------|---------------------------|
| GET    | `/api/rules`            | List all rules            |
| POST   | `/api/rules`            | Create a rule             |
| PATCH  | `/api/rules/:id/toggle` | Enable / disable a rule   |
| DELETE | `/api/rules/:id`        | Delete a rule             |
| POST   | `/api/process`          | Process text against rules |

### POST `/api/rules` — Request body

```json
{ "keyword": "urgent", "matchType": "contains", "actionType": "highlight", "color": "#ef4444" }
```
```json
{ "keyword": "deadline", "matchType": "exact", "actionType": "tooltip", "tooltipText": "IMPORTANT" }
```

### POST `/api/process` — Response

```json
{
  "segments": [
    { "text": "The meeting is ", "rules": [] },
    { "text": "urgent", "rules": [{ "actionType": "highlight", "color": "#ef4444" }] },
    { "text": ".", "rules": [] }
  ]
}
```

---

## Project Structure

```
assignment/
├── database/
│   └── schema.sql              # DB schema — run once in SSMS
├── backend/
│   ├── src/
│   │   ├── server.ts
│   │   ├── db.ts
│   │   ├── routes/
│   │   │   ├── rules.ts
│   │   │   └── textProcessing.ts
│   │   └── services/
│   │       ├── rulesService.ts
│   │       └── textProcessingService.ts
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── RuleManager.tsx
│   │   ├── RuleTable.tsx
│   │   ├── RuleForm.tsx
│   │   ├── TextProcessor.tsx
│   │   └── AnnotatedText.tsx
│   ├── lib/api.ts
│   └── package.json
└── README.md
```
