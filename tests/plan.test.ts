import assert from "node:assert/strict";
import { test } from "node:test";
import { aisles, foods, type Food } from "../src/data/foods";
import { plan, type Portion } from "../src/data/plan";
import { alternatives, nutrients, total } from "../src/domain/nutrition";
import { inSeason } from "../src/domain/season";
import { calendar, weekMenu } from "../src/domain/week";

test("Sette giorni con sette fasce, porzioni positive e nessun doppione nello stesso pasto", () => {
  assert.equal(plan.length, 7);
  for (const { meals } of plan) {
    assert.equal(meals.length, 7);
    for (const meal of meals) {
      assert.ok(meal.length > 0);
      assert.equal(new Set(meal.map(({ id }) => id)).size, meal.length);
      for (const { id, amount } of meal) {
        assert.ok(Number.isFinite(amount) && amount > 0, id);
        if (foods[id].unit) assert.ok(Number.isInteger(amount), id);
      }
    }
  }
});

test("Il totale usa il peso edibile per uova e cucchiaini e i grammi per il pane", () => {
  const values = total([
    { id: "uovo", amount: 2 },
    { id: "olio", amount: 5 },
    { id: "pane", amount: 20 },
  ]);
  for (const key of ["kcal", "protein", "carbs", "fat"] as const) {
    const expected = (120 * foods.uovo[key] + 20 * foods.olio[key] + 20 * foods.pane[key]) / 100;
    assert.ok(Math.abs(values[key] - expected) < 1e-8, key);
  }
});

test("Ogni alimento ha un reparto e valori per 100 g validi", () => {
  for (const item of Object.values<Food>(foods)) {
    assert.ok(aisles.includes(item.aisle), item.name);
    assert.ok(item.kcal > 0 && item.protein >= 0 && item.carbs >= 0 && item.fat >= 0, item.name);
    if (item.unit) assert.ok(item.gramsPerUnit && item.gramsPerUnit > 0, item.name);
  }
});

test("Il calendario distingue la frutta invernale da quella estiva", () => {
  assert.ok(inSeason("mandarino", 12));
  assert.ok(!inSeason("mandarino", 7));
  assert.ok(inSeason("pesca", 7));
  assert.ok(!inSeason("pesca", 12));
});

function checkSwap(original: Portion, replacement: Portion, month: number) {
  const context = `Mese ${month}, ${original.id} × ${original.amount} → ${replacement.id} × ${replacement.amount}`;
  assert.ok(replacement.amount > 0, context);
  assert.notEqual(replacement.id, original.id, context);
  assert.equal(foods[replacement.id].group, foods[original.id].group, context);
  if (foods[replacement.id].group === "fruit") assert.ok(inSeason(replacement.id, month), context);

  const before = nutrients(original);
  const after = nutrients(replacement);
  assert.ok(Math.abs(after.kcal - before.kcal) <= before.kcal * 0.05 + 1e-8, context);
  for (const key of ["protein", "carbs", "fat"] as const) {
    const tolerance = Math.max(key === "fat" ? 2.5 : 3, before[key] * 0.25);
    assert.ok(Math.abs(after[key] - before[key]) <= tolerance + 1e-8, `${context}, ${key}`);
  }
}

for (let month = 1; month <= 12; month++) {
  // La settimana del 15 ricade per intero nel mese in esame.
  const { dates } = calendar(new Date(Date.UTC(2027, month - 1, 15, 12)));

  test(`Mese ${month}, circa 2.800 kcal e ripartizione dei macronutrienti ogni giorno`, () => {
    const menu = weekMenu(dates);
    assert.equal(menu.length, 7);
    menu.forEach((meals, index) => {
      const { kcal, protein, carbs, fat } = total(meals.flat());
      const carbsPercent = (carbs * 4 * 100) / kcal;
      const fatPercent = (fat * 9 * 100) / kcal;
      const day = `Giorno ${index + 1}`;
      assert.ok(kcal >= 2780 && kcal <= 2820, `${day}, ${kcal} kcal`);
      assert.ok(protein >= 155 && protein <= 180, `${day}, ${protein} g di proteine`);
      assert.ok(carbsPercent >= 45 && carbsPercent <= 60, `${day}, carboidrati ${carbsPercent}%`);
      assert.ok(fatPercent >= 20 && fatPercent <= 30, `${day}, grassi ${fatPercent}%`);
    });
  });

  test(`Mese ${month}, frutta di stagione e alternative per ogni porzione del menù`, () => {
    const menu = weekMenu(dates);
    plan.forEach(({ meals }, day) => {
      const portions = menu[day].flat();
      assert.equal(portions.length, meals.flat().length);
      meals.flat().forEach((original, index) => {
        const shown = portions[index];
        if (foods[original.id].group === "fruit" && !inSeason(original.id, month)) {
          checkSwap(original, shown, month);
        } else {
          assert.deepEqual(shown, original);
        }

        const choices = alternatives(shown, month);
        assert.ok(choices.length, `Nessuna alternativa per ${shown.id} × ${shown.amount}`);
        assert.equal(new Set(choices.map((item) => item.id)).size, choices.length);
        for (const item of choices) checkSwap(shown, item, month);
      });
    });
  });
}
