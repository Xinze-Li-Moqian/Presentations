import { createContext } from 'react';

/** In a walk through a figure (pages/FigureWalk.jsx): { step, pick(n) }, the step of the page that is lit (or null)
 *  and how to light one. Elsewhere (a card) there is none, and a block with steps shows all of them at once. */
export const StepContext = createContext(null);
