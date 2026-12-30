import { jump } from "./scroll";
import { CalendarDays, ShoppingBasket } from "lucide-preact";
import { useState, useEffect, useMemo } from "preact/hooks";
import { calendar, weekMenu } from "../domain/week";
import { applyChoices, type Choices } from "../domain/choices";
import Day from "./Day";
import Shop from "./Shop";
import ThemeToggle from "./ThemeToggle";

interface Preferences {
  week: string;
  choices: Choices;
  checked: Record<string, number>;
}

const storageKey = "dieta-v2.week";
function load(week: string): Preferences {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (data?.week === week && data.choices && data.checked) return data;
  } catch {
    /* La memoria locale può essere disabilitata. */
  }
  return { week, choices: {}, checked: {} };
}

export default function App() {
  const [clock, setClock] = useState(() => calendar(new Date()));
  useEffect(() => {
    const update = () => setClock(calendar(new Date()));
    const interval = setInterval(update, 30_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const week = clock.dates[0].toISOString();
  return <Planner key={week} week={week} clock={clock} />;
}

function Planner({ week, clock }: { week: string; clock: ReturnType<typeof calendar> }) {
  const { today, dates, active } = clock;
  const [prefs, setPrefs] = useState(() => load(week));
  const [selected, setSelected] = useState<number | null>(null);
  const [shopping, setShopping] = useState(location.hash === "#spesa");
  const day = selected ?? today;
  const base = useMemo(() => weekMenu(dates), [week]);
  const menu = useMemo(() => applyChoices(base, dates, prefs.choices), [base, prefs.choices]);

  useEffect(() => {
    const route = () => setShopping(location.hash === "#spesa");
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(prefs));
    } catch {
      /* Le scelte restano disponibili durante la sessione. */
    }
  }, [prefs]);

  function choose(key: string, id?: Choices[string]) {
    const choices = { ...prefs.choices };
    if (id) choices[key] = id;
    else delete choices[key];
    setPrefs({ ...prefs, choices });
  }

  return (
    <>
      <header class="top">
        <div class="wrap toolbar">
          <a
            class="brand"
            href="#giorno"
            onClick={() => {
              setSelected(null);
              jump(today, active);
            }}
          >
            <img
              src={import.meta.env.BASE_URL.replace(/\/$/, "") + "/icon.svg"}
              alt=""
              width="34"
              height="34"
            />
            Dieta v2
          </a>
          <nav aria-label="Sezioni">
            <a href="#giorno" aria-current={!shopping ? "page" : undefined}>
              <CalendarDays />
              Giorno
            </a>
            <a href="#spesa" aria-current={shopping ? "page" : undefined}>
              <ShoppingBasket />
              Spesa
            </a>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      {shopping ? (
        <Shop
          menu={menu}
          dates={dates}
          checked={prefs.checked}
          onChange={(checked) => setPrefs({ ...prefs, checked })}
        />
      ) : (
        <Day
          key={day}
          dates={dates}
          index={day}
          today={today}
          active={day === today ? active : -1}
          meals={menu[day]}
          base={base[day]}
          onChoose={choose}
          onDay={(index) => {
            setSelected(index === today ? null : index);
            if (index === day) jump(day, day === today ? active : 0);
          }}
        />
      )}
    </>
  );
}
