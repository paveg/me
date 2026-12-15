import { Fragment } from 'react';
import { contacts, type SiteCopy } from '../data/site';
import { Icon } from './Icon';
import { Phrased } from './Phrased';

const socialLinks = [
  { label: 'GitHub', href: contacts.github },
  { label: 'X', href: contacts.x },
  { label: 'LinkedIn', href: contacts.linkedin },
] as const;

export const Hero = ({ copy }: { copy: SiteCopy }) => {
  const [statement, lede] = copy.pitch;
  const roles = copy.title.split(' / ');
  return (
    <section id="top" className="hero" aria-label={copy.title}>
      <img className="avatar" src="/profile.jpg" alt="" width="64" height="64" />
      <p className="statement">
        <Phrased text={statement} />
      </p>
      <p className="lede">
        <Phrased text={lede} />
      </p>
      <p className="title">
        {roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && ' '}
            <span>{index < roles.length - 1 ? `${role} /` : role}</span>
          </Fragment>
        ))}
      </p>
      <div className="cta">
        <a className="button" href={`mailto:${contacts.email}`}>
          <Icon name="mail" />
          {copy.ui.emailCta}
        </a>
        <p className="social-links">
          {socialLinks.map((link) => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </p>
      </div>
    </section>
  );
};
