import * as content from '../talk3/content.js';
import { FigureWalk } from './FigureWalk.jsx';

/** Talk 3: Towards Financial World Modeling, one paper, one walk. */
export function Talk3(props) {
  return (
    <FigureWalk
      {...props}
      content={content}
      route="#/talk3"
      title="Presentation 3 · Towards Financial World Modeling"
    />
  );
}
