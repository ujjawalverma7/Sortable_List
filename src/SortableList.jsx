import { useLayoutEffect, useRef, useState } from "react";

const css = `
.sortable ul { list-style: none; padding: 0; margin: 0; }
.sortable { padding: 1rem; border-radius: 20px;
  background: linear-gradient(160deg, #1d2b53, #3a2f6b); font-family: system-ui, sans-serif; }
.sortable .row { display: flex; gap: .6rem; align-items: center; padding: .8rem 1rem;
  margin-bottom: .6rem; background: #fff; color: #1d2b53; border-radius: 12px; cursor: grab;
  box-shadow: 0 3px 8px rgba(0,0,0,.2); transition: box-shadow .2s, background .2s, scale .2s;
  animation: enter .35s ease backwards; }
.sortable .row:last-child { margin-bottom: 0; }
.sortable .row:hover { box-shadow: 0 8px 18px rgba(0,0,0,.35); }
.sortable .row.dragging { scale: 1.04; background: #ffe8a3; cursor: grabbing; }
.sortable .rank { opacity: .5; min-width: 1.2rem; }
.sortable .row:focus-visible { outline: 3px solid #ff9f1c; }
.sortable .bar { display: flex; gap: .5rem; }
.sortable input { flex: 1; min-width: 0; border: 0; border-radius: 8px; padding: 0 .8rem; font: inherit; }
.sortable .bar button { width: auto; padding: 0 .8rem; }
.sortable .hint { color: #d9d6ff; font-size: .85rem; }
.sortable .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.sortable .label { flex: 1; font-weight: 600; }
.sortable button { border: 0; border-radius: 8px; width: 2rem; height: 2rem; cursor: pointer;
  background: #e8e6ff; color: #1d2b53; transition: background .2s, transform .1s; }
.sortable button:hover:enabled { background: #c9c4ff; }
.sortable button:active:enabled { transform: scale(.88); }
.sortable button:focus-visible { outline: 3px solid #ff9f1c; }
.sortable button:disabled { opacity: .3; cursor: default; }
@keyframes enter { from { opacity: 0; translate: 0 12px; } }
@media (prefers-reduced-motion: reduce) { .sortable * { animation: none !important; transition: none !important; } }
`;

// Returns a new array with the item moved from one index to another.
export function moveItem(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const sampleItems = [
  { id: 1, label: "Learn React" },
  { id: 2, label: "Build a sortable list" },
  { id: 3, label: "Push it to GitHub" },
];

export default function SortableList({ initialItems = sampleItems }) {
  const [items, setItems] = useState(initialItems);
  const [history, setHistory] = useState([]);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const [dragIndex, setDragIndex] = useState(null);
  const rows = useRef(new Map());
  const positions = useRef(new Map());

  // Slide each row from its old position to its new one after a reorder.
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rows.current.forEach((el, id) => {
      const before = positions.current.get(id);
      const after = el.offsetTop;
      if (!reduce && before !== undefined && before !== after) {
        el.animate(
          [{ transform: `translateY(${before - after}px)` }, { transform: "translateY(0)" }],
          { duration: 250, easing: "ease-out" }
        );
      }
      positions.current.set(id, after);
    });
  }, [items]);

  const remember = () => setHistory((h) => [...h, items]);

  const move = (from, to, record = true) => {
    const next = moveItem(items, from, to);
    if (next === items) return;
    if (record) remember();
    setItems(next);
    setMessage(`${items[from].label} moved to position ${to + 1} of ${items.length}`);
  };

  const add = () => {
    const label = draft.trim();
    if (!label) return;
    remember();
    setItems([...items, { id: Date.now(), label }]);
    setDraft("");
    setMessage(`${label} added`);
  };

  const remove = (item) => {
    remember();
    setItems(items.filter((i) => i.id !== item.id));
    setMessage(`${item.label} removed`);
  };

  const undo = () => {
    if (!history.length) return;
    setItems(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    setMessage("Last change undone");
  };

  return (
    <div className="sortable">
      <style>{css}</style>
      <div className="bar">
        <input
          aria-label="New task"
          placeholder="Add a task"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button onClick={add}>Add</button>
        <button onClick={undo} disabled={!history.length}>Undo</button>
      </div>
      <p className="hint">Drag a row, or focus it and press Alt with an arrow key.</p>
      {items.length === 0 && <p className="hint">No tasks yet. Add one to start.</p>}
      <ul>
        {items.map((item, index) => (
          <li
            key={item.id}
            ref={(el) => {
              if (el) rows.current.set(item.id, el);
              else rows.current.delete(item.id);
            }}
            className={index === dragIndex ? "row dragging" : "row"}
            tabIndex={0}
            draggable
            onKeyDown={(e) => {
              const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
              if (!e.altKey || !step) return;
              e.preventDefault();
              move(index, index + step);
            }}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", String(item.id));
              e.dataTransfer.effectAllowed = "move";
              remember(); // one undo step for the whole drag
              setDragIndex(index);
            }}
            onDragOver={(e) => {
              if (dragIndex === null) return;
              e.preventDefault();
              // Skip rows that are still sliding, to prevent flickering.
              const sliding = e.currentTarget
                .getAnimations()
                .some((a) => !a.animationName && !a.transitionProperty && a.playState === "running");
              if (dragIndex !== index && !sliding) {
                move(dragIndex, index, false);
                setDragIndex(index);
              }
            }}
            onDrop={(e) => e.preventDefault()}
            onDragEnd={() => setDragIndex(null)}
          >
            <span className="rank">{index + 1}</span>
            <span className="label">{item.label}</span>
            <button aria-label={`Move ${item.label} up`} disabled={index === 0}
              onClick={() => move(index, index - 1)}>↑</button>
            <button aria-label={`Move ${item.label} down`} disabled={index === items.length - 1}
              onClick={() => move(index, index + 1)}>↓</button>
            <button aria-label={`Remove ${item.label}`} onClick={() => remove(item)}>×</button>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">{message}</p>
    </div>
  );
}
