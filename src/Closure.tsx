import { useImperativeHandle, useRef, useState, type Ref } from "react";

type Reader = { read(): number };
type Props = { ref: Ref<Reader>; value: number };

// Намеренная ошибка для эксперимента: первый handle запоминает начальный value.
function StaleReader({ ref, value }: Props) {
  useImperativeHandle(ref, () => ({ read: () => value }), []);
  return null;
}

function CurrentReader({ ref, value }: Props) {
  useImperativeHandle(ref, () => ({ read: () => value }), [value]);
  return null;
}

export function ClosureDemo() {
  const stale = useRef<Reader>(null);
  const current = useRef<Reader>(null);
  const [value, setValue] = useState(1);
  const [result, setResult] = useState<{ at: number; left: number; right: number } | null>(null);

  function compare() {
    if (!stale.current || !current.current) return;
    setResult({ at: value, left: stale.current.read(), right: current.current.read() });
  }

  return (
    <section>
      <h2>Почему read() возвращает старое значение?</h2>
      <p>Увеличьте value дважды. Затем вызовите оба метода. Они читают один и тот же проп с разными зависимостями.</p>
      <StaleReader ref={stale} value={value} />
      <CurrentReader ref={current} value={value} />
      <div className="panel">
        <h3>Родитель · value = {value}</h3>
        <div className="actions">
          <button className="secondary" onClick={() => setValue(n => n + 1)}>Увеличить value</button>
          <button onClick={compare}>Вызвать оба read()</button>
        </div>
        <div className="pair">
          <div><code>[]</code><strong>{result?.left ?? "—"}</strong>Первое замыкание</div>
          <div><code>[value]</code><strong>{result?.right ?? "—"}</strong>Актуальное замыкание</div>
        </div>
        <output>{result ? "Последнее чтение при value = " + result.at + " → " + result.left + " и " + result.right : "Ожидается вызов read()"}</output>
      </div>
      <p>Слева метод помнит первый рендер. Справа React создаёт новый объект при изменении value. Числа фиксируют момент нажатия.</p>
    </section>
  );
}
