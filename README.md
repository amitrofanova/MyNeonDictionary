# Dictionary

A personal English dictionary for one person, running locally. Vue 3, Nuxt 4, and TypeScript. Words, phrases, the daily goal, and the streak are stored as JSON and written through the Nitro API, so a reload keeps them.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm run preview
```

## Pages

- `/` — the list: today’s progress, search, add, and the cards.
- `/settings` — the daily goal.

## Entries

A word and a phrase are the same record. There is no kind field.

| Field | |
| --- | --- |
| `term` | English headword or phrase. Unique after trim and a case-insensitive compare. A duplicate is `409`. |
| `definition` | English. |
| `translation` | Russian. Hidden until click, tap, or keyboard reveals it. |
| `examples` | Optional. An empty list is allowed. |
| `createdAt`, `updatedAt` | ISO UTC instants. |

Add inserts a form row in the list. Edit turns that card into the same fields. Save and cancel stay on the row. Delete asks for confirmation on the card. An edit keeps `createdAt`.

Search matches `term` only: a case-insensitive substring. It does not look at the definition, translation, or examples.

## Daily goal and streak

`server/data/progress.json`:

```json
{
  "dailyGoal": 3,
  "streak": 0,
  "lastCompletedDate": null
}
```

Only new inserts count toward the goal. Edits never count. Extra inserts on the same local day still count, so progress can pass the goal.

`createdAt` is UTC. The calendar day is the browser’s local date (`YYYY-MM-DD`), not the first ten characters of the ISO string. The streak badge and the today counter render on the client so the server timezone cannot change the number. `lastCompletedDate` is that local date, and the client writes streak fields through the API.

The streak goes up by 1 when the goal is met that local day. If local midnight passes without meeting the goal, the streak becomes 0. There is no freeze and no restore. Deleting entries can drop today back under the goal and take that day’s streak point away.

## Data

The client never reads these files. Pages use `useFetch` and `$fetch`.

- `server/data/dictionary.json` — array of entries, newest first.
- `server/data/progress.json` — goal, streak, and last completed local date.

Each write goes to a temporary file and is renamed into place.

## API

| Method | Path | |
| --- | --- | --- |
| `GET` | `/api/dictionary` | All entries. |
| `POST` | `/api/dictionary` | Create. `201`. `409` if the term exists. |
| `PUT` | `/api/dictionary/:id` | Replace the text fields. `404` if missing. `409` on a duplicate term. |
| `DELETE` | `/api/dictionary/:id` | Remove. `204`. `404` if missing. |
| `GET` | `/api/progress` | Goal and streak. |
| `PUT` | `/api/progress` | Partial update of `dailyGoal`, `streak`, and `lastCompletedDate`. |

Create and update body:

```json
{
  "term": "shortage",
  "definition": "a state in which something needed cannot be obtained in sufficient amounts",
  "translation": "нехватка, дефицит",
  "examples": ["a shortage of hard cash"]
}
```

`examples` may also be a newline-separated string. Blank lines are dropped. `term`, `definition`, and `translation` are required.

`dailyGoal` is a whole number of at least 1. `streak` is a whole number of at least 0. `lastCompletedDate` is `YYYY-MM-DD` or `null`.
