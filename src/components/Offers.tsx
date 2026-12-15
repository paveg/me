import type { SiteCopy } from '../data/site';
import { Phrased } from './Phrased';

export const Offers = ({ copy }: { copy: SiteCopy }) => {
  return (
    <section id="offers">
      <h2>{copy.ui.offersHeading}</h2>
      <ul className="offer">
        {copy.offers.map((offer) => (
          <li key={offer.title}>
            <h3>
              <Phrased text={offer.title} />
            </h3>
            <p>
              <Phrased text={offer.body} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
};
