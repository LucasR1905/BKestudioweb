export type ClothingSize = 'S' | 'M' | 'L' | 'XL' | 'XXL'

export const CLOTHING_SIZES: ClothingSize[] = ['S', 'M', 'L', 'XL', 'XXL']

export interface ClothingColorVariant {
  id: string
  label: string
  hex: string
  front: string
  side: string
  back: string
}

export interface ClothingProduct {
  id: string
  name: string
  category: string
  description: string
  variants: ClothingColorVariant[]
}

// 6 unique designs on the BK Estudio rack (colorways grouped under each design — zero duplicate designs)
export const CLOTHING_CATALOG: ClothingProduct[] = [
  {
    id: 'hoodie-sincere',
    name: 'Hoodie Sincere',
    category: 'Buzo Oversize',
    description:
      'Buzo canguro de frisa pesada con recortes laterales en contraste, capucha forrada y estampa frontal deportiva.',
    variants: [
      {
        id: 'negro',
        label: 'Negro',
        hex: '#161719',
        front: '/clothing/hoodie-sincere-negro-front.png',
        side: '/clothing/hoodie-sincere-negro-side.png',
        back: '/clothing/hoodie-sincere-negro-back.png',
      },
      {
        id: 'marron',
        label: 'Marrón',
        hex: '#4A312A',
        front: '/clothing/hoodie-sincere-marron-front.png',
        side: '/clothing/hoodie-sincere-marron-side.png',
        back: '/clothing/hoodie-sincere-marron-back.png',
      },
    ],
  },
  {
    id: 'sweater-tribal',
    name: 'Sweater Tribal',
    category: 'Tejido Jacquard',
    description:
      'Sweater de punto grueso calce relajado con trama tribal jacquard en frente, mangas y espalda.',
    variants: [
      {
        id: 'crudo',
        label: 'Crudo & Negro',
        hex: '#DDDCD6',
        front: '/clothing/sweater-tribal-crudo-front.png',
        side: '/clothing/sweater-tribal-crudo-side.png',
        back: '/clothing/sweater-tribal-crudo-back.png',
      },
      {
        id: 'marron',
        label: 'Marrón & Crudo',
        hex: '#4C3328',
        front: '/clothing/sweater-tribal-marron-front.png',
        side: '/clothing/sweater-tribal-marron-side.png',
        back: '/clothing/sweater-tribal-marron-back.png',
      },
    ],
  },
  {
    id: 'hoodie-floral',
    name: 'Hoodie Ink Floral',
    category: 'Buzo Oversize',
    description:
      'Buzo canguro tono marfil con ilustración artística en tinta negra en pecho y espalda de alto impacto.',
    variants: [
      {
        id: 'crudo',
        label: 'Crudo',
        hex: '#ECEAE2',
        front: '/clothing/hoodie-floral-crudo-front.png',
        side: '/clothing/hoodie-floral-crudo-side.png',
        back: '/clothing/hoodie-floral-crudo-back.png',
      },
    ],
  },
  {
    id: 'polo-archive',
    name: 'Buzo Polo Archive',
    category: 'Crewneck Polo',
    description:
      'Buzo cuello polo abierto de algodón premium con bordado "Studio Archive Collective" y bolsillo canguro.',
    variants: [
      {
        id: 'negro',
        label: 'Negro',
        hex: '#181A1C',
        front: '/clothing/polo-archive-negro-front.png',
        side: '/clothing/polo-archive-negro-side.png',
        back: '/clothing/polo-archive-negro-back.png',
      },
      {
        id: 'gris',
        label: 'Gris Acero',
        hex: '#676E73',
        front: '/clothing/polo-archive-gris-front.png',
        side: '/clothing/polo-archive-gris-side.png',
        back: '/clothing/polo-archive-gris-back.png',
      },
    ],
  },
  {
    id: 'remera-community',
    name: 'Remera Community',
    category: 'Remera Boxy',
    description:
      'Remera oversize de algodón peinado pesado con hombros caídos, recortes curvos en mangas y estampa puff.',
    variants: [
      {
        id: 'arena',
        label: 'Arena',
        hex: '#A89F91',
        front: '/clothing/remera-community-arena-front.png',
        side: '/clothing/remera-community-arena-side.png',
        back: '/clothing/remera-community-arena-back.png',
      },
      {
        id: 'negro',
        label: 'Negro',
        hex: '#191A1C',
        front: '/clothing/remera-community-negro-front.png',
        side: '/clothing/remera-community-negro-side.png',
        back: '/clothing/remera-community-negro-back.png',
      },
      {
        id: 'blanco',
        label: 'Blanco',
        hex: '#F1F1EE',
        front: '/clothing/remera-community-blanco-front.png',
        side: '/clothing/remera-community-blanco-side.png',
        back: '/clothing/remera-community-blanco-back.png',
      },
    ],
  },
  {
    id: 'remera-gamef',
    name: 'Remera Game F. Club',
    category: 'Jersey Urbano',
    description:
      'Remera boxy inspirada en estética futbolera retro con vivos en contraste sobre los hombros y gráficas bordadas.',
    variants: [
      {
        id: 'topo',
        label: 'Topo',
        hex: '#7C7367',
        front: '/clothing/remera-gamef-topo-front.png',
        side: '/clothing/remera-gamef-topo-side.png',
        back: '/clothing/remera-gamef-topo-back.png',
      },
      {
        id: 'blanco',
        label: 'Blanco',
        hex: '#F2F1EC',
        front: '/clothing/remera-gamef-blanco-front.png',
        side: '/clothing/remera-gamef-blanco-side.png',
        back: '/clothing/remera-gamef-blanco-back.png',
      },
    ],
  },
]
