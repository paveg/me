import { Fragment } from 'react';
import { contacts, type SiteCopy } from '../data/site';
import { Icon } from './Icon';
import { Phrased } from './Phrased';
import { SocialLinks } from './SocialLinks';

export const Hero = ({ copy }: { copy: SiteCopy }) => {
  const [statement, lede] = copy.pitch;
  const roles = copy.title.split(' / ');
  return (
    <section id="top" className="hero" aria-label={copy.title}>
      <p className="statement">
        <Phrased text={statement} />
      </p>
      <p className="lede">
        <Phrased text={lede} />
      </p>
      <div className="who">
        <img className="avatar" src="/profile.jpg" alt="" width="48" height="48" />
        <p className="title">
          {roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && ' '}
              <span>{index < roles.length - 1 ? `${role} /` : role}</span>
            </Fragment>
          ))}
        </p>
      </div>
      <div className="cta">
        <a className="button" href={`mailto:${contacts.email}`}>
          <Icon name="mail" />
          {copy.ui.emailCta}
        </a>
        <SocialLinks />
      </div>
    </section>
  );
};
