import { Product } from '@module/product/product.type'

export default function generateSkus(groups: Product['variants']): string[] {
  if (groups.length === 0) return []
  return groups.reduce((acc: string[], currentGroup) => {
    if (acc.length === 0) {
      return currentGroup.options
    }
    const combinations: string[] = []
    acc.forEach((prevValue) => {
      currentGroup.options.forEach((option) => {
        combinations.push(`${prevValue}-${option}`)
      })
    })
    return combinations
  }, [])
}
