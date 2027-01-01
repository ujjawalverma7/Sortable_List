# Live Link - https://sortable-pi.vercel.app/

# React Sortable List

A small sortable list built with React and the native HTML Drag and Drop API.
No drag and drop library is needed.

## Features
- Drag and drop, arrow buttons, and Alt + arrow key reordering
- Add, remove, and undo
- Screen reader announcements
- Smooth reorder animation that respects reduced motion

## Situation: Reordering items looks simple, and I wanted to understand what it takes to make it work well.

## Task: Build a sortable list without a drag and drop library, usable with both mouse and keyboard.

## Action:
 Used the HTML Drag and Drop API and React state
 Added undo, keyboard controls and screen reader announcements
 Animated rows from their old positions to their new ones

## Challenges I faced:
 The app crashed with "Cannot read properties of undefined" when the component got no data. A default list fixed it.
 Moving rows could cause flickering during a drag, so I ignore rows that are still animating.
 One drag can move an item many times, so I save a single undo step when the drag starts.

## Result: A working sortable list with smooth animations and more than one way to reorder.

## What I learned:
 Never update state by mutating the original array
 Stable keys matter when items move
 Components should handle missing data
 Accessibility belongs in the design from the start

## Run locally
    npm install
    npm run dev

## How it works
The list is kept in state. Each change saves the previous list for undo, and
rows are animated from their old position to their new one.


