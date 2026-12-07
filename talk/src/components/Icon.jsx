import './icons.css';

// Every icon of the windows and the cards, by use, after the reader of free-boundary-min-max (main): a use draws
// the same figure everywhere, and its line width, size and states are set once, in icons.css.

const STROKES = {
  close: <path d="m6.5 6.5 11 11m0-11-11 11" />,
  // A page, and an arrow leaving it backwards: the places that point here.
  'used-in': (
    <>
      <path d="M9 3.5h6.5l4 4V20a.5.5 0 0 1-.5.5H9.5A.5.5 0 0 1 9 20Z" />
      <path d="M15.5 3.5v4h4" />
      <path d="M13 14H3.5m3-3-3 3 3 3" />
    </>
  ),
  // An open book: the works an entry rests on.
  sources: (
    <>
      <path d="M3.5 5.5c2.8-1.2 5.6-1.2 8.5.8v13.2c-2.9-2-5.7-2-8.5-.8Z" />
      <path d="M20.5 5.5c-2.8-1.2-5.6-1.2-8.5.8v13.2c2.9-2 5.7-2 8.5-.8Z" />
    </>
  ),
  // Points right when closed and down when open; the state turns it (icons.css).
  disclosure: <path d="m9.5 6.5 5.5 5.5-5.5 5.5" />,
  // Open the entry as a card.
  card: (
    <>
      <rect x="4" y="9" width="11" height="11" rx="1.5" />
      <path d="M9 9V5.5A1.5 1.5 0 0 1 10.5 4h8A1.5 1.5 0 0 1 20 5.5v8a1.5 1.5 0 0 1-1.5 1.5H15" />
    </>
  ),
};

/** An icon, drawn for its use. It is decoration: the control around it carries the name. */
export function Icon({ name }) {
  if (!STROKES[name]) throw Error(`Unknown icon: ${name}`);
  return (
    <svg className={`icon icon-${name}`} aria-hidden="true" focusable="false" viewBox="0 0 24 24">
      {STROKES[name]}
    </svg>
  );
}

/** A button that is only an icon (and a count): its name is also its tip on hover and focus. */
export function IconButton({ icon, label, count, expanded, className = '', ...props }) {
  return (
    <button type="button" {...props} className={`icon-button ${className}`} aria-label={label} data-tip={label} aria-expanded={expanded}>
      <Icon name={icon} />
      {count !== undefined && (
        <span className="icon-count" aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}
