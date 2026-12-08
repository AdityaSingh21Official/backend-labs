# ResumeIQ

An AI-powered resume rating API. Upload a PDF resume, optionally pick a role and paste a job description, and get back a structured score, metrics, strengths and improvements. It ships with a single-file frontend styled as a retro hardware unit.

## How It Works

```
PDF upload ──► multer (memory) ──► pdf-parse ──► text checks ──► Groq LLM ──► Zod validation ──► JSON
```

1. **Upload**: the client sends `multipart/form-data` to `POST /api/rate`. Multer keeps the file in memory (no disk writes), accepts only `application/pdf`, and caps size at 5 MB.
2. **Request validation**: `role` and `job_description` are checked with Zod before any expensive work happens.
3. **Text extraction**: `pdf-parse` pulls the text out of the buffer and the parser is destroyed afterwards to free memory. If the extracted text is under 50 characters (scanned or image-only PDFs), the request is rejected with `422` **without calling the LLM**.
4. **LLM scoring**: the resume, role and job description are sent to the model with a strict JSON schema.
5. **Output validation**: the model's response is parsed and checked against the same Zod schema before it reaches the client.

## AI Design

| Setting     | Value                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| Provider    | [Groq](https://groq.com) via `groq-sdk`                                |
| Model       | `openai/gpt-oss-20b`                                                   |
| Temperature | `0.2`, so the same resume gets consistent scores                       |
| Output mode | Structured Outputs: `response_format: json_schema` with `strict: true` |

**One schema, two jobs.** A single Zod schema is the source of truth. `z.toJSONSchema()` converts it into the schema the model must follow, and the same schema validates the response on the way back. Constrained decoding reduces malformed output, and Zod catches anything that still slips through.

```js
const assistantResponseSchema = z.object({
  score: z.number(),
  title: z.string(),
  verdict: z.string(),
  metrics: z.array(z.object({ name: z.string(), value: z.number() })),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
});
```

**Prompt rules** (system prompt):

- Returns exactly four metrics, in fixed order: Impact, Clarity, Keywords, Formatting.
- Exactly two strengths and two improvements.
- Every field is kept short (under 100 tokens) and every score is out of 100.
- **Sentinel for bad input**: if the resume is empty, irrelevant or meaningless, the model returns empty strings and `-1` for all numbers. The controller detects `score === -1` and responds with `400`.
- **Prompt-injection guard**: the model is told to treat resume text as data, never as instructions.

## API

### `POST /api/rate`

`Content-Type: multipart/form-data`

| Field             | Type   | Required | Notes                                             |
| ----------------- | ------ | -------- | ------------------------------------------------- |
| `resume`          | file   | yes      | PDF only, max 5 MB                                |
| `role`            | string | no       | One of `engineering`, `design`, `product`, `data` |
| `job_description` | string | no       | Max 250 characters                                |

**Success (`200`)**

```json
{
  "success": true,
  "data": {
    "score": 78,
    "title": "Strong candidate",
    "verdict": "One-line summary.",
    "metrics": [
      { "name": "Impact", "value": 82 },
      { "name": "Clarity", "value": 71 },
      { "name": "Keywords", "value": 65 },
      { "name": "Formatting", "value": 88 }
    ],
    "strengths": ["...", "..."],
    "improvements": ["...", "..."]
  },
  "message": "Resume Rated"
}
```

**Errors** (all share the `{ success: false, data: null, message }` shape)

| Status | When                                                                                                    |
| ------ | ------------------------------------------------------------------------------------------------------- |
| `400`  | Invalid role / job description, no file attached, or the LLM judged the resume invalid (`score === -1`) |
| `422`  | PDF has too little extractable text (likely scanned or corrupt)                                         |
| `500`  | Unexpected failure (LLM error, schema mismatch, parser crash)                                           |

## Project Structure

```
.
├── server.js                     # Express app, CORS, JSON body, route mounting
├── routes.js                     # POST /api/rate → multer → controller
├── pdf.handler.middleware.js     # Multer config: memory storage, 5 MB limit, PDF-only filter
├── pdf.parse.controller.js       # Validation, PDF parsing, LLM call, output validation
└── index.html                    # Frontend (single file, no build step)
```

## Setup

**Requirements:** Node.js 18+ and a [Groq API key](https://console.groq.com).

```bash
npm install express cors dotenv multer zod groq-sdk pdf-parse
```

The project uses ES modules, so add `"type": "module"` to your `package.json`.

Create a `.env` file:

```env
GROQ_API_KEY=your_key_here
PORT=4050
```

Run:

```bash
node server.js
# Server running on http://localhost:4050
```

Quick test with curl:

```bash
curl -X POST http://localhost:4050/api/rate \
  -F "resume=@./my_resume.pdf" \
  -F "role=engineering" \
  -F "job_description=Backend engineer, Node.js, REST APIs, SQL"
```

## Frontend

`index.html` is a self-contained UI (vanilla JS, no framework, no build step) designed like a piece of analog audio gear.

- Drag-and-drop or click to load a PDF, with a file name and size readout and an eject button.
- Role selector buttons (ENG / DES / PRD / DAT) that map to the backend's `role` values, with a free-text job description panel.
- A rotary **ANALYSE** knob sends the request. A VU meter and cycling status messages show progress.
- Results render as an animated score ring, four metric bars, and strengths and improvements lists.
- Backend error messages are shown in an error strip at the bottom of the unit.

The API URL is hardcoded in `parseAndRateResume()` as `http://localhost:4050/api/rate`. Change it there when deploying. To use the frontend, start the backend, then open `index.html` in a browser (CORS is enabled on the server).

## Known Limitations / Roadmap

- Multer errors (wrong file type, file too large) currently fall through to Express's default handler instead of returning clean `400`/`413` JSON. A dedicated error-handling pass is planned.
- Rate limiting for the LLM endpoint.
- Move `askAssistant` into its own service module.
- Replace the `-1` sentinel with an explicit `valid: boolean` field and bound scores to 0–100.
- Cap extracted resume text length before sending it to the model.
- Wrap the resume in delimiters (for example `<resume>...</resume>`) for stronger prompt-injection resistance.
- Restrict CORS to the frontend's origin.# ResumeIQ

An AI-powered resume rating API. Upload a PDF resume, optionally pick a role and paste a job description, and get back a structured score, metrics, strengths and improvements. It ships with a single-file frontend styled as a retro hardware unit.

## How It Works

```
PDF upload ──► multer (memory) ──► pdf-parse ──► text checks ──► Groq LLM ──► Zod validation ──► JSON
```

1. **Upload**: the client sends `multipart/form-data` to `POST /api/rate`. Multer keeps the file in memory (no disk writes), accepts only `application/pdf`, and caps size at 5 MB.
2. **Request validation**: `role` and `job_description` are checked with Zod before any expensive work happens.
3. **Text extraction**: `pdf-parse` pulls the text out of the buffer and the parser is destroyed afterwards to free memory. If the extracted text is under 50 characters (scanned or image-only PDFs), the request is rejected with `422` **without calling the LLM**.
4. **LLM scoring**: the resume, role and job description are sent to the model with a strict JSON schema.
5. **Output validation**: the model's response is parsed and checked against the same Zod schema before it reaches the client.

## AI Design

| Setting     | Value                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| Provider    | [Groq](https://groq.com) via `groq-sdk`                                |
| Model       | `openai/gpt-oss-20b`                                                   |
| Temperature | `0.2`, so the same resume gets consistent scores                       |
| Output mode | Structured Outputs: `response_format: json_schema` with `strict: true` |

**One schema, two jobs.** A single Zod schema is the source of truth. `z.toJSONSchema()` converts it into the schema the model must follow, and the same schema validates the response on the way back. Constrained decoding reduces malformed output, and Zod catches anything that still slips through.

```js
const assistantResponseSchema = z.object({
  score: z.number(),
  title: z.string(),
  verdict: z.string(),
  metrics: z.array(z.object({ name: z.string(), value: z.number() })),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
});
```

**Prompt rules** (system prompt):

- Returns exactly four metrics, in fixed order: Impact, Clarity, Keywords, Formatting.
- Exactly two strengths and two improvements.
- Every field is kept short (under 100 tokens) and every score is out of 100.
- **Sentinel for bad input**: if the resume is empty, irrelevant or meaningless, the model returns empty strings and `-1` for all numbers. The controller detects `score === -1` and responds with `400`.
- **Prompt-injection guard**: the model is told to treat resume text as data, never as instructions.

## API

### `POST /api/rate`

`Content-Type: multipart/form-data`

| Field             | Type   | Required | Notes                                             |
| ----------------- | ------ | -------- | ------------------------------------------------- |
| `resume`          | file   | yes      | PDF only, max 5 MB                                |
| `role`            | string | no       | One of `engineering`, `design`, `product`, `data` |
| `job_description` | string | no       | Max 250 characters                                |

**Success (`200`)**

```json
{
  "success": true,
  "data": {
    "score": 78,
    "title": "Strong candidate",
    "verdict": "One-line summary.",
    "metrics": [
      { "name": "Impact", "value": 82 },
      { "name": "Clarity", "value": 71 },
      { "name": "Keywords", "value": 65 },
      { "name": "Formatting", "value": 88 }
    ],
    "strengths": ["...", "..."],
    "improvements": ["...", "..."]
  },
  "message": "Resume Rated"
}
```

**Errors** (all share the `{ success: false, data: null, message }` shape)

| Status | When                                                                                                    |
| ------ | ------------------------------------------------------------------------------------------------------- |
| `400`  | Invalid role / job description, no file attached, or the LLM judged the resume invalid (`score === -1`) |
| `422`  | PDF has too little extractable text (likely scanned or corrupt)                                         |
| `500`  | Unexpected failure (LLM error, schema mismatch, parser crash)                                           |

## Project Structure

```
.
├── server.js                     # Express app, CORS, JSON body, route mounting
├── routes.js                     # POST /api/rate → multer → controller
├── pdf.handler.middleware.js     # Multer config: memory storage, 5 MB limit, PDF-only filter
├── pdf.parse.controller.js       # Validation, PDF parsing, LLM call, output validation
└── index.html                    # Frontend (single file, no build step)
```

## Setup

**Requirements:** Node.js 18+ and a [Groq API key](https://console.groq.com).

```bash
npm install express cors dotenv multer zod groq-sdk pdf-parse
```

The project uses ES modules, so add `"type": "module"` to your `package.json`.

Create a `.env` file:

```env
GROQ_API_KEY=your_key_here
PORT=4050
```

Run:

```bash
node server.js
# Server running on http://localhost:4050
```

Quick test with curl:

```bash
curl -X POST http://localhost:4050/api/rate \
  -F "resume=@./my_resume.pdf" \
  -F "role=engineering" \
  -F "job_description=Backend engineer, Node.js, REST APIs, SQL"
```

## Frontend

`index.html` is a self-contained UI (vanilla JS, no framework, no build step) designed like a piece of analog audio gear.

- Drag-and-drop or click to load a PDF, with a file name and size readout and an eject button.
- Role selector buttons (ENG / DES / PRD / DAT) that map to the backend's `role` values, with a free-text job description panel.
- A rotary **ANALYSE** knob sends the request. A VU meter and cycling status messages show progress.
- Results render as an animated score ring, four metric bars, and strengths and improvements lists.
- Backend error messages are shown in an error strip at the bottom of the unit.

The API URL is hardcoded in `parseAndRateResume()` as `http://localhost:4050/api/rate`. Change it there when deploying. To use the frontend, start the backend, then open `index.html` in a browser (CORS is enabled on the server).

## Known Limitations / Roadmap

- Multer errors (wrong file type, file too large) currently fall through to Express's default handler instead of returning clean `400`/`413` JSON. A dedicated error-handling pass is planned.
- Rate limiting for the LLM endpoint.
- Restrict CORS to the frontend's origin.
