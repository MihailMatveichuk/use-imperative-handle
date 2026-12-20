import { useImperativeHandle, useRef, useState, type Ref } from "react";

type FileHandle = { selectName(): void };
type Layout = { separate: boolean };

function nameEnd(value: string) {
  const dot = value.lastIndexOf(".");
  return dot > 0 ? dot : value.length;
}

// Оба редактора используют одну разметку и одинаковый исходный файл.
function FileField({ separate, ref }: Layout & { ref: Ref<HTMLInputElement> }) {
  return (
    <label className="file-field">
      <input key={String(separate)} ref={ref} aria-label="Имя файла" spellCheck={false}
        defaultValue={separate ? "report.final" : "report.final.pdf"} />
      {separate && <span>.pdf</span>}
    </label>
  );
}

function FileEditor({ separate, ref }: Layout & { ref: Ref<FileHandle> }) {
  const input = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    selectName() {
      const field = input.current;
      if (!field) return;
      field.focus();
      if (separate) field.select();
      else field.setSelectionRange(0, nameEnd(field.value));
    },
  }), [separate]);

  return <FileField ref={input} separate={separate} />;
}

function DirectExample({ separate }: Layout) {
  const input = useRef<HTMLInputElement>(null);

  function rename() {
    const field = input.current;
    if (!field) return;
    field.focus();
    // Специально оставляем старое предположение родителя для второго опыта.
    field.setSelectionRange(0, nameEnd(field.value));
  }

  return (
    <fieldset>
      <legend>А · Без useImperativeHandle</legend>
      <small>Родитель получает HTMLInputElement</small>
      <FileField ref={input} separate={separate} />
      <button onClick={rename}>Выделить имя</button>
      <pre><code>{`field.focus();
field.setSelectionRange(
  0, nameEnd(field.value)
);`}</code></pre>
      <p>Родитель считает расширением всё после последней точки в поле.</p>
    </fieldset>
  );
}

function HandleExample({ separate }: Layout) {
  const editor = useRef<FileHandle>(null);

  return (
    <fieldset>
      <legend>Б · С useImperativeHandle</legend>
      <small>Родитель получает FileHandle</small>
      <FileEditor ref={editor} separate={separate} />
      <button onClick={() => editor.current?.selectName()}>Выделить имя</button>
      <pre><code>editor.current?.selectName();</code></pre>
      <p>Редактор сам выбирает диапазон. Родителю достаточно одной команды.</p>
    </fieldset>
  );
}

export function FileComparison() {
  const [separate, setSeparate] = useState(false);

  return (
    <section>
      <h2>Переименование файла без потери расширения</h2>
      <p>Нажмите «Выделить имя» в каждом редакторе и напечатайте <code>draft</code>.
        Цель в обоих случаях — <code>draft.pdf</code>. Затем переключите разметку и повторите опыт.</p>
      <div className="actions">
        <button aria-pressed={!separate} onClick={() => setSeparate(false)}>1 · Всё в одном поле</button>
        <button aria-pressed={separate} onClick={() => setSeparate(true)}>2 · .pdf отдельно</button>
      </div>
      <p className="hint">Смена разметки возвращает исходный файл. Под кнопками показан код родителя.</p>
      <div className="comparison">
        <DirectExample separate={separate} />
        <HandleExample separate={separate} />
      </div>
      <div className="explanation" aria-live="polite">
        {separate ? (
          <p>В А выделится только <code>report</code>. После ввода получится <code>draft.final.pdf</code>.
            В Б редактор знает, что расширение уже снаружи, и выделяет всё поле. Получится <code>draft.pdf</code>.</p>
        ) : (
          <p>Оба варианта выделяют <code>report.final</code>. Пока поле содержит полное имя, оба родителя получают ожидаемый результат.</p>
        )}
      </div>
      <details>
        <summary>Что изменилось внутри редактора Б?</summary>
        <pre><code>{`useImperativeHandle(ref, () => ({
  selectName() {
    const field = input.current;
    if (!field) return;
    field.focus();
    if (separate) field.select();
    else field.setSelectionRange(0, nameEnd(field.value));
  },
}), [separate]);`}</code></pre>
        <p>Вариант А тоже можно исправить, добавив ту же проверку в родителя. В Б проверка живёт рядом с разметкой. Все потребители продолжают вызывать один метод.</p>
      </details>
    </section>
  );
}
