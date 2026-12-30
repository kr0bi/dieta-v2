import { useLayoutEffect, useRef } from "preact/hooks";
import type { ComponentChildren } from "preact";
import { ChevronRight, X } from "lucide-preact";
import { foods, type FoodId } from "../data/foods";
import type { Portion } from "../data/plan";
import { alternatives, nutrients, type Nutrients } from "../domain/nutrition";
import { number, kcal, quantity } from "./format";

const calendarSource =
  "https://www.regione.fvg.it/rafvg/export/sites/default/RAFVG/salute-sociale/promozione-salute-prevenzione/allegati/PubblicazioneRISTORAZIONEScolastica_170x240Br.pdf#page=36";

function Macros({ values }: { values: Nutrients }) {
  return (
    <span class="macros">
      <span>
        <abbr title="Proteine">P</abbr> {number(values.protein)} g
      </span>
      <span>
        <abbr title="Carboidrati">C</abbr> {number(values.carbs)} g
      </span>
      <span>
        <abbr title="Grassi">G</abbr> {number(values.fat)} g
      </span>
    </span>
  );
}

export function FoodLine({ portion, note }: { portion: Portion; note?: string }) {
  const values = nutrients(portion);
  return (
    <span class="food">
      <span class="name">
        {foods[portion.id].name}
        {portion.id === "olio" && (
          <small>{number(portion.amount * foods.olio.gramsPerUnit!)} g in totale</small>
        )}
        {note && <small>{note}</small>}
      </span>
      <strong>{quantity(portion)}</strong>
      <span class="facts">
        {kcal(values.kcal)} <Macros values={values} />
      </span>
    </span>
  );
}

type Close = { close: () => void };
function Sheet({ title, children, close }: Close & { title: string; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div class="sheet">
        <header>
          <h2 id="modal-title">{title}</h2>
          <button class="close" aria-label="Chiudi" onClick={close}>
            <X size={21} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

interface SwapProps extends Close {
  month: number;
  original: Portion;
  base: Portion;
  selected: Portion;
  choose: (id?: FoodId) => void;
}

export function Swap({ month, original, base, selected, choose, close }: SwapProps) {
  const changed = selected.id !== base.id;
  const options = alternatives(base, month).filter((p) => p.id !== selected.id);
  if (changed) options.unshift(base);
  return (
    <Sheet title="Alternative" close={close}>
      <div class="selected">
        <FoodLine portion={selected} />
      </div>
      {original.id !== base.id && (
        <p>
          La proposta di partenza prevede {quantity(original)} di {foods[original.id].name.toLowerCase()}
          . Qui trovi solo frutta di stagione.
        </p>
      )}
      <p>
        Porzioni con calorie e macro simili. Concorda le sostituzioni con il nutrizionista. La scelta
        aggiorna anche la spesa di questa settimana.
      </p>
      <ul class="options">
        {options.map((p) => (
          <li key={p.id}>
            <button class="option" onClick={() => choose(p.id === base.id ? undefined : p.id)}>
              <FoodLine portion={p} note={p.id === base.id ? "Ripristina" : undefined} />
              <ChevronRight size={19} />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

// Riferimento indicativo, non una misura del dispendio individuale.
const maintenance = 2700;

export function Details({ estimated, close }: Close & { estimated: Nutrients }) {
  const difference = Math.round(estimated.kcal) - maintenance;
  return (
    <Sheet title="Proposta per la massa" close={close}>
      <div class="compare">
        <h3>Menu selezionato</h3>
        <strong>{kcal(estimated.kcal)}</strong>
        <Macros values={estimated} />
        <h3>Mantenimento stimato</h3>
        <strong>{kcal(maintenance)}</strong>
        <h3>{difference > 0 ? "Surplus stimato" : "Differenza stimata"}</h3>
        <strong>
          {difference > 0 ? "+" : ""}
          {kcal(difference)}
        </strong>
      </div>
      <p>
        Questa proposta da circa 2.800 kcal aumenta soprattutto i carboidrati e i grassi insaturi. Il
        surplus dipende dal tuo dispendio reale. Verifica le porzioni con il nutrizionista prima di
        cambiare il <a href="https://kr0bi.github.io/dieta/">piano originale</a>.
      </p>
      <p>
        Il totale include l’olio, la frutta del mese e le alternative scelte. P = proteine, C =
        carboidrati, G = grassi. Le stime usano le{" "}
        <a href="https://www.alimentinutrizione.it/tabelle-nutrizionali">tabelle CREA</a> e valori
        indicativi dei prodotti confezionati.
      </p>
      <p>
        Un uovo corrisponde a 60 g, un cucchiaino di olio a 4 g e un vasetto di yogurt greco a 150 g. La
        frutta segue il <a href={calendarSource}>calendario del Friuli Venezia Giulia</a>.
      </p>
    </Sheet>
  );
}
