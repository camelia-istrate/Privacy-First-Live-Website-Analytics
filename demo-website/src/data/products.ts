export type Product = {
  id: string
  name: string
  category: string
  price: number
  description: string
  art: 'ochre' | 'sage' | 'blue'
}

export const products: Product[] = [
  {
    id: 'clay-vase',
    name: 'Sculpted clay vase',
    category: 'Home objects',
    price: 38,
    description:
      'A quietly sculptural stoneware vase with a warm, hand-finished surface. Made for a single stem or simply to sit in the light.',
    art: 'ochre',
  },
  {
    id: 'linen-journal',
    name: 'Linen-bound journal',
    category: 'Paper goods',
    price: 24,
    description:
      'A cloth-bound journal with softly textured pages for notes, lists, and ideas worth keeping close.',
    art: 'sage',
  },
  {
    id: 'glass-bottle',
    name: 'Everyday glass bottle',
    category: 'Daily essentials',
    price: 29,
    description:
      'A reusable glass bottle with a simple silhouette, made to travel from the desk to the weekend bag.',
    art: 'blue',
  },
]

export const productPriceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})
