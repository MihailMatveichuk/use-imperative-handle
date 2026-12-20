import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { EditorDemo } from "./Editor";
import { ClosureDemo } from "./Closure";
import { LifecycleDemo } from "./Lifecycle";
import "./style.css";

const examples = [
  { title: "Доступ к DOM", Demo: EditorDemo },
  { title: "Зависимости", Demo: ClosureDemo },
  { title: "Жизненный цикл", Demo: LifecycleDemo },
];

function App() {
  const [selected, setSelected] = useState(0);
  const [revision, setRevision] = useState(0);
  const { Demo } = examples[selected];

  return (
    <main>
      <header>React 19 · TypeScript</header>
      <h1>useImperativeHandle</h1>
      <nav aria-label="Эксперименты">
        {examples.map(({ title }, index) => (
          <button key={title} aria-pressed={selected === index} onClick={() => setSelected(index)}>
            0{index + 1} · {title}
          </button>
        ))}
      </nav>
      <Demo key={revision} />
      <button className="secondary" onClick={() => setRevision(n => n + 1)}>Начать заново</button>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
