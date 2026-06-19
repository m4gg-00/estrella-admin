import { ProductSettingsData } from './types';

export const defaultProductSettings: ProductSettingsData = {
  categories: [
    { id: "cat-001", name: "Dama", status: "active", order: 1 },
    { id: "cat-002", name: "Caballero", status: "active", order: 2 },
    { id: "cat-003", name: "Niña", status: "active", order: 3 },
    { id: "cat-004", name: "Niño", status: "active", order: 4 },
    { id: "cat-005", name: "Escolar", status: "active", order: 5 },
    { id: "cat-006", name: "Deportivo", status: "active", order: 6 },
    { id: "cat-007", name: "Casual", status: "active", order: 7 },
    { id: "cat-008", name: "Formal", status: "active", order: 8 },
    { id: "cat-009", name: "Botas", status: "active", order: 9 },
    { id: "cat-010", name: "Sandalias", status: "active", order: 10 }
  ],
  brands: [
    { id: "brand-001", name: "Estrella", status: "active" },
    { id: "brand-002", name: "Flexi", status: "active" },
    { id: "brand-003", name: "Nike", status: "active" },
    { id: "brand-004", name: "Puma", status: "active" },
    { id: "brand-005", name: "Charly", status: "active" },
    { id: "brand-006", name: "Pirma", status: "active" },
    { id: "brand-007", name: "Adidas", status: "active" },
    { id: "brand-008", name: "Vans", status: "active" }
  ],
  sizes: [
    { id: "size-001", value: "16", type: "Infantil", status: "active", order: 1 },
    { id: "size-002", value: "17", type: "Infantil", status: "active", order: 2 },
    { id: "size-003", value: "18", type: "Infantil", status: "active", order: 3 },
    { id: "size-004", value: "19", type: "Infantil", status: "active", order: 4 },
    { id: "size-005", value: "20", type: "Infantil", status: "active", order: 5 },
    { id: "size-006", value: "21", type: "Infantil", status: "active", order: 6 },
    { id: "size-007", value: "22", type: "Dama", status: "active", order: 7 },
    { id: "size-008", value: "23", type: "Dama", status: "active", order: 8 },
    { id: "size-009", value: "24", type: "Dama", status: "active", order: 9 },
    { id: "size-010", value: "25", type: "Dama", status: "active", order: 10 },
    { id: "size-011", value: "26", type: "Unisex", status: "active", order: 11 },
    { id: "size-012", value: "27", type: "Caballero", status: "active", order: 12 },
    { id: "size-013", value: "28", type: "Caballero", status: "active", order: 13 },
    { id: "size-014", value: "29", type: "Caballero", status: "active", order: 14 },
    { id: "size-015", value: "30", type: "Caballero", status: "active", order: 15 }
  ],
  colors: [
    { id: "color-001", name: "Negro", hex: "#000000", status: "active", order: 1 },
    { id: "color-002", name: "Blanco", hex: "#FFFFFF", status: "active", order: 2 },
    { id: "color-003", name: "Beige", hex: "#D8C3A5", status: "active", order: 3 },
    { id: "color-004", name: "Café", hex: "#6B4226", status: "active", order: 4 },
    { id: "color-005", name: "Azul", hex: "#018EC8", status: "active", order: 5 },
    { id: "color-006", name: "Rojo", hex: "#C62828", status: "active", order: 6 },
    { id: "color-007", name: "Rosa", hex: "#F4A6C1", status: "active", order: 7 },
    { id: "color-008", name: "Miel", hex: "#C98A3A", status: "active", order: 8 },
    { id: "color-009", name: "Gris", hex: "#808080", status: "active", order: 9 }
  ],
  materials: [
    { id: "mat-001", name: "Piel", status: "active" },
    { id: "mat-002", name: "Sintético", status: "active" },
    { id: "mat-003", name: "Textil", status: "active" },
    { id: "mat-004", name: "Gamuza", status: "active" },
    { id: "mat-005", name: "Lona", status: "active" }
  ],
  shoeTypes: [
    { id: "type-001", name: "Tenis", status: "active" },
    { id: "type-002", name: "Bota", status: "active" },
    { id: "type-003", name: "Botín", status: "active" },
    { id: "type-004", name: "Sandalia", status: "active" },
    { id: "type-005", name: "Mocasín", status: "active" },
    { id: "type-006", name: "Zapato escolar", status: "active" },
    { id: "type-007", name: "Zapato formal", status: "active" }
  ],
  seasons: [
    { id: "season-001", name: "Primavera", status: "active" },
    { id: "season-002", name: "Verano", status: "active" },
    { id: "season-003", name: "Regreso a clases", status: "active" },
    { id: "season-004", name: "Buen Fin", status: "active" },
    { id: "season-005", name: "Navidad", status: "active" },
    { id: "season-006", name: "Liquidación", status: "active" }
  ],
  genders: [
    { id: "gender-001", name: "Dama", status: "active" },
    { id: "gender-002", name: "Caballero", status: "active" },
    { id: "gender-003", name: "Niña", status: "active" },
    { id: "gender-004", name: "Niño", status: "active" },
    { id: "gender-005", name: "Unisex", status: "active" }
  ],
  recommendedUses: [
    { id: "use-001", name: "Uso diario", status: "active" },
    { id: "use-002", name: "Escolar", status: "active" },
    { id: "use-003", name: "Oficina", status: "active" },
    { id: "use-004", name: "Deportivo", status: "active" },
    { id: "use-005", name: "Formal", status: "active" }
  ],
  commercialTags: [
    { id: "tag-001", name: "Nuevo", status: "active" },
    { id: "tag-002", name: "Oferta", status: "active" },
    { id: "tag-003", name: "Más vendido", status: "active" },
    { id: "tag-004", name: "Últimas piezas", status: "active" },
    { id: "tag-005", name: "Liquidación", status: "active" },
    { id: "tag-006", name: "Destacado", status: "active" }
  ]
};
