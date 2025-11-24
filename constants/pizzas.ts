export type ExtraOption = {
  id: string;
  name: string;
  price: number;
};

export type PizzaData = {
  id: string;
  name: string;
  description: string;
  price: number;
  extras: ExtraOption[];
};

export type Pizza = PizzaData;

const BASE_EXTRAS: ExtraOption[] = [
  { id: "extra-queso", name: "Extra queso", price: 1000 },
  { id: "tocino", name: "Tocino", price: 1200 },
  { id: "tomate", name: "Rodajas de tomate", price: 700 },
  { id: "aceitunas", name: "Aceitunas", price: 900 },
];

export const PIZZAS: PizzaData[] = [
  {
    id: "margarita",
    name: "Margarita",
    description: "Tomate, mozzarella, albahaca",
    price: 6990,
    extras: BASE_EXTRAS,
  },
  {
    id: "pepperoni",
    name: "Pepperoni",
    description: "Mozzarella y pepperoni",
    price: 7490,
    extras: BASE_EXTRAS,
  },
  {
    id: "hawaiana",
    name: "Hawaiana",
    description: "Piña, jamón, queso",
    price: 7990,
    extras: BASE_EXTRAS,
  },
  {
    id: "4quesos",
    name: "4 Quesos",
    description: "Mozzarella, gorgonzola, parmesano, gouda",
    price: 8490,
    extras: BASE_EXTRAS,
  },
];
