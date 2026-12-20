import { useImperativeHandle, useRef, useState, type Ref } from "react";

import { FileComparison } from "./FileComparison";

export type EditorHandle = {
  focus(): void;
  selectAll(): void;
};

type EditorProps = {
  ref?: Ref<EditorHandle>;
  value: string;
  onChange: (value: string) => void;
};

function Editor({ ref, value, onChange }: EditorProps) {
  const field = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    focus() {
      field.current?.focus();
    },
    selectAll() {
      field.current?.focus();
      field.current?.select();
    },
  }), []);

  return (
    <label>
      Текст документа
      <textarea ref={field} rows={4} value={value}
        onChange={event => onChange(event.target.value)} />
    </label>
  );
}

export function EditorDemo() {
  return (
    <>
      <FileComparison />
      <DocumentDemo />
    </>
  );
}

function DocumentDemo() {
  const editor = useRef<EditorHandle>(null);
  const [text, setText] = useState("Выделите эту строку из родительского компонента.");
  const [action, setAction] = useState("Команды ещё не вызывались");

  return (
    <section>
      <h2>Как управлять полем, не раскрывая DOM?</h2>
      <p>Измените текст. Вызовите selectAll() и напечатайте слово поверх выделения.</p>
      <div className="panel">
        <h3>Родитель · панель инструментов</h3>
        <div className="actions">
          <button onClick={() => { editor.current?.focus(); setAction("editor.current.focus()"); }}>focus()</button>
          <button onClick={() => { editor.current?.selectAll(); setAction("editor.current.selectAll()"); }}>selectAll()</button>
          <button className="secondary" onClick={() => { setText(""); setAction('setText("")'); }}>Очистить через state</button>
        </div>
        <Editor ref={editor} value={text} onChange={setText} />
        <output>{action}</output>
      </div>
      <p>Значение приходит через <code>value</code>. Через ref доступны только две команды. Очистка меняет состояние родителя.</p>
    </section>
  );
}
