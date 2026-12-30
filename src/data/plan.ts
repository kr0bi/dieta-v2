import type { FoodId } from "./foods";

export interface Portion {
  id: FoodId;
  amount: number;
  recipe?: string;
}

export interface Day {
  meals: Portion[][];
}

function portion(id: FoodId, amount: number, recipe?: string): Portion {
  return recipe ? { id, amount, recipe } : { id, amount };
}

function dailyExtras(oilTeaspoons: number): Portion[][] {
  return [[portion("cioccolato", 10)], [portion("olio", oilTeaspoons)]];
}

// Dal lunedì alla domenica. Gli yogurt greci sono espressi in grammi (1 vasetto = 150 g).
export const plan: Day[] = [
  {
    meals: [
      [portion("pane", 105), portion("burroArachidi", 25), portion("kiwi", 125)],
      [portion("greco", 150), portion("mela", 150), portion("anacardi", 30)],
      [portion("integrale", 120), portion("mais", 100), portion("tonno", 150), portion("crude", 200)],
      [portion("grecoDelattosato", 150), portion("banana", 125), portion("risoSoffiato", 45)],
      [portion("polenta", 400), portion("pollo", 210), portion("crude", 200)],
      ...dailyExtras(10),
    ],
  },
  {
    meals: [
      [portion("grecoDelattosato", 150), portion("fiocchi", 60), portion("mandarino", 125)],
      [portion("proteine", 30), portion("burroArachidi", 25), portion("pera", 150), portion("pane", 65)],
      [
        portion("pasta", 120, "Pasta integrale con le verdure"),
        portion("cotte", 110, "Pasta integrale con le verdure"),
        portion("salmone", 100),
        portion("crude", 200),
      ],
      [portion("mela", 150), portion("parmigiano", 20), portion("pane", 70)],
      [portion("piselli", 40), portion("tacchino", 160), portion("patate", 300), portion("crude", 200)],
      ...dailyExtras(9),
    ],
  },
  {
    meals: [
      [portion("uovo", 1), portion("pane", 100), portion("pera", 150)],
      [portion("budino", 200), portion("mela", 150), portion("anacardi", 30)],
      [portion("integrale", 110), portion("mais", 100), portion("sgombro", 150), portion("crude", 200)],
      [portion("grecoDelattosato", 150), portion("banana", 125), portion("fiocchiIntegrali", 50)],
      [portion("trota", 250), portion("cotte", 200), portion("patate", 275)],
      ...dailyExtras(10),
    ],
  },
  {
    meals: [
      [
        portion("yogurt", 125),
        portion("chia", 25),
        portion("mela", 165),
        portion("fiocchiIntegrali", 50),
      ],
      [
        portion("proteine", 30),
        portion("burroArachidi", 20),
        portion("mandarino", 125),
        portion("pane", 40),
      ],
      [portion("integrale", 110), portion("manzo", 175), portion("crude", 200)],
      [portion("greco", 225), portion("arancia", 200), portion("risoSoffiato", 45)],
      [
        portion("ceci", 60, "Passato di ceci"),
        portion("uovo", 2),
        portion("crude", 200),
        portion("pane", 90),
      ],
      ...dailyExtras(8),
    ],
  },
  {
    meals: [
      [portion("uovo", 1), portion("kiwi", 125), portion("pane", 100)],
      [portion("budino", 200), portion("cremaAnacardi", 25), portion("mandarino", 125)],
      [portion("couscous", 110), portion("merluzzo", 240), portion("crude", 200)],
      [portion("grecoDelattosato", 150), portion("uva", 150), portion("risoSoffiato", 45)],
      [
        portion("basmati", 110),
        portion("hamburger", 150),
        portion("peperoni", 150),
        portion("crude", 200),
      ],
      ...dailyExtras(8),
    ],
  },
  {
    meals: [
      [portion("latte", 300), portion("fiocchi", 60), portion("kiwi", 125)],
      [portion("greco", 225), portion("mela", 150), portion("anacardi", 20)],
      [
        portion("riso", 100, "Riso con le verdure"),
        portion("cotte", 90, "Riso con le verdure"),
        portion("maiale", 200),
        portion("crude", 200),
      ],
      [portion("arancia", 180), portion("parmigiano", 30), portion("pane", 90)],
      [
        portion("lenticchie", 90, "Passato di lenticchie"),
        portion("uovo", 2, "Frittata con zucchine"),
        portion("zucchine", 150, "Frittata con zucchine"),
        portion("crude", 200),
        portion("pane", 80),
      ],
      ...dailyExtras(7),
    ],
  },
  {
    meals: [
      [portion("pane", 95), portion("burroArachidi", 25), portion("kiwi", 125)],
      [portion("budino", 200), portion("banana", 125), portion("anacardi", 30)],
      [portion("polenta", 400), portion("tacchino", 165), portion("crude", 200)],
      [portion("pera", 150), portion("greco", 150), portion("fiocchiIntegrali", 50)],
      [portion("piselli", 80), portion("merluzzo", 200), portion("crude", 200), portion("patate", 300)],
      ...dailyExtras(10),
    ],
  },
];
