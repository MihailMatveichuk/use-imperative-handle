import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";

test("Контракт ref в браузере", async t => {
  const server = await preview({ preview: { host: "127.0.0.1", open: false } });
  t.after(() => server.httpServer.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());

  for (const width of [360, 1280]) {
    await t.test("Ширина " + width, async () => {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      page.setDefaultTimeout(4000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(server.resolvedUrls.local[0]);
      const click = name => page.getByRole("button", { name, exact: true }).click();
      const output = () => page.locator("output").innerText();
      const fits = async () => assert(await page.evaluate(() =>
        document.documentElement.scrollWidth <= window.innerWidth));

      for (const separate of [false, true]) {
        if (separate) await click("2 · .pdf отдельно");
        assert.equal(await page.getByRole("group", { name: /useImperativeHandle/ }).count(), 2);
        for (const [index, group] of (await page.getByRole("group", { name: /useImperativeHandle/ }).all()).entries()) {
          const input = group.getByRole("textbox");
          await group.getByRole("button", { name: "Выделить имя" }).click();
          const selection = await input.evaluate(node =>
            node.value.slice(node.selectionStart, node.selectionEnd));
          const broken = separate && index === 0;
          assert.equal(selection, broken ? "report" : "report.final");
          await page.keyboard.type("draft");
          const suffix = separate ? await group.locator(".file-field span").innerText() : "";
          assert.equal((await input.inputValue()) + suffix, broken ? "draft.final.pdf" : "draft.pdf");
        }
        await fits();
      }
      const field = page.getByRole("textbox", { name: "Текст документа" });
      await field.fill("React");
      await click("focus()");
      assert(await field.evaluate(node => node === document.activeElement));
      await click("selectAll()");
      await page.keyboard.type("TypeScript");
      assert.equal(await field.inputValue(), "TypeScript");
      await click("Очистить через state");
      assert.equal(await field.inputValue(), "");
      await fits();

      await click("02 · Зависимости");
      await click("Увеличить value");
      await click("Увеличить value");
      await click("Вызвать оба read()");
      assert.match(await output(), /3 → 1 и 3/);
      await fits();
      await click("Начать заново");
      await click("Вызвать оба read()");
      assert.match(await output(), /1 → 1 и 1/);

      await click("03 · Жизненный цикл");
      const counter = () => page.locator("strong").innerText();
      await click("increment()");
      await click("increment()");
      assert.equal(await counter(), "Счётчик — 2");
      await click("Сменить key");
      assert.equal(await counter(), "Счётчик — 0");
      await click("Размонтировать");
      await click("increment()");
      assert.match(await output(), /ref.current === null/);
      await fits();
      await click("Смонтировать");
      await click("increment()");
      assert.equal(await counter(), "Счётчик — 1");
      assert.deepEqual(errors, []);
      await page.close();
    });
  }
});
