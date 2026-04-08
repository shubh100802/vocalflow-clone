# Vocalflow-style Flow Builder (Prototype)

This project is a simplified web prototype inspired by Vocalflow-style visual builders.  
It is built with React (Vite) and React Flow (`@xyflow/react`) and focuses on core flow-editing behavior that can be implemented quickly in a 48-hour assignment window.

## Features Implemented

- Full-screen flow canvas using React Flow
- Node types:
  - Start Node
  - Message Node
  - Decision Node
- Drag, pan, zoom, connect nodes with edges
- Inline node edit action with modal editor:
  - Edit label
  - Edit text content
- Flow simulation:
  - `Run Flow` starts from Start Node
  - Traverses connected nodes and prints execution steps
  - Outputs to browser console and right-side run panel
- API balance panel:
  - Shows Deepgram balance (from Deepgram management APIs)
  - Shows Groq balance (best-effort endpoint check with fallback message)
- Save flow as JSON:
  - `Save Flow` downloads `flow.json`
- UI/UX:
  - Top toolbar
  - Canvas background grid
  - Controls + MiniMap
  - Responsive layout for desktop/mobile widths

## What Is Simplified vs Real Vocalflow

- No backend or database
- No user authentication
- No backend or database persistence
- Decision logic is basic (takes first outgoing edge)
- No collaboration, versioning, analytics, or deployment pipeline
- Groq balance endpoint is not clearly documented publicly, so this prototype handles it as a best-effort fetch with graceful fallback

This keeps the prototype understandable and working end-to-end without overengineering.

## Tech Stack

- React 18
- Vite 5
- React Flow (`@xyflow/react`)

## Project Structure

```text
src/
  components/
    FlowCanvas.jsx
    Toolbar.jsx
    NodeEditor.jsx
    BalancePanel.jsx
  config/
    apiConfig.js
  services/
    balanceService.js
  App.jsx
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Configure API keys in:

`src/config/apiConfig.js`

- `deepgramApiKey` is intentionally hardcoded in config as requested in assignment.
- `groqApiKey` is also configured in the same file for balance fetch attempts.

4. Build for production:

```bash
npm run build
```

5. Preview production build:

```bash
npm run preview
```

## Usage Notes

- Click toolbar buttons to add nodes.
- Connect nodes by dragging handles between them.
- Click `Edit` on any node to update label and text.
- Click `Refresh Balances` to reload Deepgram and Groq balance cards.
- Click `Run Flow` to simulate execution from the Start Node.
- Click `Save Flow` to download JSON export of the current graph.
