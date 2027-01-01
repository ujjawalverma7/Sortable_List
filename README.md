#Live Link - https://sortable-pi.vercel.app/

# React Sortable List

A small sortable list built with React and the native HTML Drag and Drop API.
No drag and drop library is needed.

## Features
- Drag and drop, arrow buttons, and Alt + arrow key reordering
- Add, remove, and undo
- Screen reader announcements
- Smooth reorder animation that respects reduced motion

## Run locally
    npm install
    npm run dev

## How it works
The list is kept in state. Each change saves the previous list for undo, and
rows are animated from their old position to their new one.
