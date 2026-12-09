# Orbit Tasks — Interactive To-Do List with LocalStorage

A responsive, animated task manager built with HTML, CSS and vanilla JavaScript for InternCircle Project 02.

## Features
- Add tasks using the Add button or Enter key.
- Mark tasks complete and undo completion.
- Delete individual tasks.
- Filter the list by All, Active and Done.
- Clear all completed tasks at once.
- Live task statistics and completion progress.
- Saves tasks in browser LocalStorage and restores them on reload.
- Handles invalid/corrupted stored JSON safely.
- Renders user-entered task text with `textContent` to avoid HTML injection.
- Responsive layout and reduced-motion support.

## Run locally
1. Extract the project ZIP.
2. Open the folder in VS Code.
3. Open `index.html` with the Live Server extension (or open it directly in a modern browser).
4. Add a few tasks and refresh the page to verify persistence.

## How saving and loading work
The app keeps all task objects in one JavaScript array named `tasks`. Each task contains an `id`, `text`, and `done` value. When a task is added, completed, undone, deleted, or cleared, `saveTasks()` converts the array into a JSON string with `JSON.stringify()` and stores it under the `orbitTasks` key using `localStorage.setItem()`. At startup, `loadTasks()` reads that string with `localStorage.getItem()`, converts it back into an array using `JSON.parse()` and validates the records. A `try/catch` prevents invalid stored data from breaking the app. `renderTasks()` rebuilds the visible list from the array after each change.

## Project files
- `index.html` — page structure and accessible controls
- `style.css` — responsive visual design and animations
- `app.js` — task state, DOM updates, event listeners and LocalStorage
