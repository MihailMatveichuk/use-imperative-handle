import { useImperativeHandle, useRef, useState, type Ref } from "react";

type CounterHandle = { increment(): void };

function Counter({ ref }: { ref: Ref<CounterHandle> }) {
  const [count, setCount] = useState(0);
  useImperativeHandle(ref, () => ({
    increment() {
      setCount(previous => previous + 1);
    },
  }), []);

  return <strong>Счётчик — {count}</strong>;
}

export function LifecycleDemo() {
  const counter = useRef<CounterHandle>(null);
  const [version, setVersion] = useState(1);
  const [mounted, setMounted] = useState(true);
  const [message, setMessage] = useState("Вызовите increment() дважды");

  function increment() {
    if (!counter.current) {
      setMessage("ref.current === null · команда пропущена");
      return;
    }
    counter.current.increment();
    setMessage("counter.current.increment() · key = " + version);
  }

  return (
    <section>
      <h2>Что будет с ref после размонтирования?</h2>
      <p>Увеличьте счётчик, смените ключ, затем уберите компонент и попробуйте вызвать метод ещё раз.</p>
      <div className="panel">
        <h3>Дочерний компонент · key = {version}</h3>
        {mounted ? <Counter ref={counter} key={version} /> : <strong>Компонент удалён</strong>}
        <div className="actions">
          <button onClick={increment}>increment()</button>
          <button className="secondary" disabled={!mounted} onClick={() => {
            setVersion(n => n + 1);
            setMessage("Новый экземпляр начинает с 0");
          }}>Сменить key</button>
          <button className="secondary" onClick={() => {
            setMounted(!mounted);
            setMessage(mounted ? "Проверьте доступность команды" : "Создан новый экземпляр");
          }}>{mounted ? "Размонтировать" : "Смонтировать"}</button>
        </div>
        <output>{message}</output>
      </div>
      <p>Родитель хранит тот же объект ref. React обновляет его <code>current</code> при подключении и отключении дочернего компонента.</p>
    </section>
  );
}
