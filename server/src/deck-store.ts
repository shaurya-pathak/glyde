/** @type {Map<string, { slug: string, createdAt: string }>} */
const decks = new Map()

export function registerDeck(slug) {
  const record = {
    slug,
    createdAt: new Date().toISOString(),
  }
  decks.set(slug, record)
  return record
}

export function listDecks() {
  return [...decks.values()]
}
