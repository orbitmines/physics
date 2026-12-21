// Whether a small picture shows nothing: a tile of it would only be black.
export function blank({ data }: { data: ArrayLike<number> }): boolean {
  let lit = 0; const n = data.length / 4; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 20 && Math.max(data[i], data[i + 1], data[i + 2]) > 60) lit++
  return lit < Math.max(12, n * 2e-4)
}
