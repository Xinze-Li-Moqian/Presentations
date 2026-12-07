import { useCard } from './cardContext.js';

/**
 * Words in running text that open a card: <CardLink card="futurex">FutureX</CardLink>, or with page={3} at its
 * fourth page. In the text of a block, [FutureX](card:futurex) does the same. A link to a card that does not
 * exist is shown as plain text (and named in the console while developing).
 */
export function CardLink({ card, page = 0, children }) {
  const { open, has } = useCard();
  if (!has(card)) {
    if (import.meta.env.DEV) console.warn(`A link to the card "${card}", which does not exist, or has no pages (src/library/).`);
    return children;
  }
  return (
    <button
      type="button"
      className="card-link"
      data-card={card}
      onKeyDown={(e) => {
        if ([' ', 'Enter'].includes(e.key)) e.stopPropagation();
      }}
      onClick={() => open(card, page)}
    >
      {children}
    </button>
  );
}
