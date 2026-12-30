import { useState } from "preact/hooks";
import { ArrowLeftRight, ChevronRight, Info } from "lucide-preact";
import { plan, type Portion } from "../data/plan";
import { position } from "../domain/choices";
import { schedule } from "../domain/week";
import { total, type Nutrients } from "../domain/nutrition";
import { foods, type FoodId } from "../data/foods";
import { dateText, kcal, number } from "./format";
import { jump, useInitialScroll } from "./scroll";
import { FoodLine, Details, Swap } from "./Details";

interface Props {
  dates: Date[];
  index: number;
  today: number;
  active: number;
  meals: Portion[][];
  base: Portion[][];
  onChoose: (key: string, id?: FoodId) => void;
  onDay: (index: number) => void;
}

const weekday = (date: Date) => {
  const name = dateText(date, { weekday: "long" });
  return name[0].toUpperCase() + name.slice(1);
};
const monthDay = (date: Date) => dateText(date, { day: "numeric", month: "long" });

function Summary({ values, open }: { values: Nutrients; open: () => void }) {
  const macros = [
    { label: "Proteine", grams: values.protein, factor: 4, color: "var(--protein)" },
    { label: "Carboidrati", grams: values.carbs, factor: 4, color: "var(--carbs)" },
    { label: "Grassi", grams: values.fat, factor: 9, color: "var(--fat)" },
  ];
  return (
    <section class="summary" aria-label="Totali stimati della proposta">
      <button class="info" onClick={open} aria-label="Dettagli della proposta e surplus stimato">
        Massa · stima <Info size={16} />
      </button>
      <div class="energy">
        {number(Math.round(values.kcal))} <small>kcal</small>
      </div>
      <div class="bar" aria-hidden="true">
        {macros.map((m) => (
          <i key={m.label} style={{ flex: m.grams * m.factor, background: m.color }} />
        ))}
      </div>
      <dl>
        {macros.map((m) => (
          <div key={m.label}>
            <dt>
              <i style={{ background: m.color }} />
              {m.label}
            </dt>
            <dd>{number(m.grams)} g</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function Day({ dates, index, today, active, meals, base, onChoose, onDay }: Props) {
  const date = dates[index];
  const original = plan[index].meals;
  const estimated = total(meals.flat());
  const [dialog, setDialog] = useState<"info" | { meal: number; item: number } | null>(null);
  useInitialScroll(index, active);
  const close = () => setDialog(null);

  return (
    <main class="wrap day">
      <aside class="guide">
        <div class="date-heading">
          <h1>
            {weekday(date)} <span>{monthDay(date)}</span>
          </h1>
          <button class="today" onClick={() => onDay(today)}>
            {index === today ? "Oggi" : "Vai a oggi"}
          </button>
        </div>
        <nav class="days" aria-label="Giorni della settimana">
          {dates.map((d, i) => (
            <button
              key={i}
              aria-pressed={i === index}
              aria-current={i === today ? "date" : undefined}
              aria-label={weekday(d) + " " + monthDay(d)}
              onClick={() => onDay(i)}
            >
              <span>{weekday(d).slice(0, 3)}</span>
              <b>{d.getUTCDate()}</b>
            </button>
          ))}
        </nav>
        <Summary values={estimated} open={() => setDialog("info")} />
        <nav class="shortcuts" aria-label="Vai al pasto">
          {schedule.map(({ title, time }, m) => (
            <button
              key={title}
              aria-current={m === active ? "time" : undefined}
              onClick={() => jump(index, m)}
            >
              <span>{time || "Extra"}</span>
              {title}
              <ChevronRight size={16} />
            </button>
          ))}
        </nav>
      </aside>
      <div class="meals">
        {meals.map((items, m) => {
          const { title, time } = schedule[m];
          const current = m === active;
          return (
            <section
              key={title}
              class={"panel meal" + (current ? " current" : "")}
              id={`meal-${index}-${m}`}
              aria-labelledby={"title-" + m}
            >
              <header>
                <div class="meal-title">
                  {time && <time>{time}</time>}
                  <h2 id={"title-" + m}>{title}</h2>
                  {current && <span class="now">Adesso</span>}
                </div>
                <strong>{kcal(total(items).kcal)}</strong>
              </header>
              <ul>
                {items.map((portion, i) => {
                  const { recipe } = original[m][i];
                  const intact =
                    recipe &&
                    !original[m].some((item, k) => item.recipe === recipe && items[k].id !== item.id);
                  const changed = portion.id !== base[m][i].id;
                  const seasonal = base[m][i].id !== original[m][i].id;
                  return (
                    <li key={i}>
                      {intact && original[m][i - 1]?.recipe !== recipe && <p class="recipe">{recipe}</p>}
                      <div class="ingredient">
                        <FoodLine
                          portion={portion}
                          note={changed ? "Alternativa scelta" : seasonal ? "Di stagione" : undefined}
                        />
                        <button
                          class="swap"
                          aria-label={"Alternative per " + foods[portion.id].name}
                          onClick={() => setDialog({ meal: m, item: i })}
                        >
                          <ArrowLeftRight size={19} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <p class="footnote">
          Proposta da verificare con il nutrizionista. Pesi a crudo, al netto degli scarti, salvo diversa
          indicazione. <button onClick={() => setDialog("info")}>Dettagli della proposta</button>
        </p>
      </div>
      {dialog === "info" ? (
        <Details estimated={estimated} close={close} />
      ) : (
        dialog && (
          <Swap
            close={close}
            month={date.getUTCMonth() + 1}
            original={original[dialog.meal][dialog.item]}
            base={base[dialog.meal][dialog.item]}
            selected={meals[dialog.meal][dialog.item]}
            choose={(id) => {
              onChoose(position(index, dialog.meal, dialog.item), id);
              close();
            }}
          />
        )
      )}
    </main>
  );
}
