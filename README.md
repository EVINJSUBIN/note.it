# Wrap

A local-first, highly composable hybrid note-taking app that fuses an Obsidian-style markdown vault with a Milanote-style infinite canvas.

![Mindify Canvas](assets/hero.jpg)

**[🔥 Try the development build locally](#quick-start)**

## What is Mindify?

Mindify takes the friction out of brainstorming and structured planning by letting you do both in the exact same workspace. Instead of choosing between a linear document and a scattered whiteboard, Mindify introduces the **Universal Note Block System**. Every note on your canvas is a fluid container that can hold text, interactive to-do lists, and images. 

### Features

- **Universal Composable Nodes:** Drag a text block onto the canvas to start typing. Drag a to-do list *into* that exact same note to stack them together like Notion blocks on a whiteboard.
- **Local-First Vault:** Your data never leaves your computer. Mindify uses an Electron bridge to read and write pure `.md` files directly to a local `MindifyVault` folder on your hard drive.
- **AI-Powered Layout:** Click the AI Scramble button to instantly untangle your mind-map and smoothly snap all your scattered thoughts into a clean, hierarchical DAG (Directed Acyclic Graph) layout.
- **Infinite Canvas:** Built on React Flow, providing endless space for deep workflows, with crisp corporate styling and bold Heroicons.

## Quick Start

You can spin up the development environment in seconds.

```bash
# Clone the repository
git clone https://github.com/your-username/mindify.git

# Navigate into the desktop app
cd mindify/desktop

# Install dependencies
npm install

# Start the Electron development server
npm run dev
```

## How to run it locally (Detailed)

Mindify is an Electron + React application. It uses Vite for lightning-fast frontend building. 

**Requirements:**
- Node.js (v18 or higher)
- npm or yarn

**Running the app:**
When you run `npm run dev` from the `/desktop` folder, Vite will start the React frontend in the background and immediately launch the native Electron window. On its first launch, Mindify will automatically generate a `MindifyVault` folder in your operating system's default Documents directory to store your markdown files.

## How it works

Mindify solves the classic "canvas vs. document" problem by treating everything as a **Universal Note**. 

Under the hood, we abandoned React Flow's traditional node sub-flows in favor of **Dynamic Data Merging**. When you drag an element (like a task list) and drop it onto an existing note, the React component stops the drag event from bubbling up to the canvas. Instead, it dynamically appends the dropped block to its own internal JSON state. 

We then leverage React Flow's `useUpdateNodeInternals` hook to fluidly recalculate the node boundaries in real-time as you type or add blocks. This ensures that the canvas connections (edges) stay perfectly anchored to the nodes, even as they grow from a single sentence into a massive multi-block document.

## Credits

- Built heavily utilizing the incredible [React Flow](https://reactflow.dev/) library.
- Graph layouting powered by [Dagre](https://github.com/dagrejs/dagre).
- Beautiful iconography provided by [Heroicons](https://heroicons.com/).
- Frontmatter parsing handled via [gray-matter](https://github.com/jonschlinkert/gray-matter).
