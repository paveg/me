import { Fragment } from 'react';
import { contacts, type SiteCopy } from '../data/site';
import { Icon } from './Icon';

const socialLinks = [
  { label: 'GitHub', href: contacts.github },
  { label: 'X', href: contacts.x },
  { label: 'LinkedIn', href: contacts.linkedin },
] as const;

export const Hero = ({ copy }: { copy: SiteCopy }) => {
  const [statement, lede] = copy.pitch;
  return (
    <section id="top" className="hero" aria-label={copy.title}>
      <p className="statement">{statement}</p>
      <p className="lede">{lede}</p>
      <p className="title">
        {copy.title.split(' / ').map((role, index) => (
          <Fragment key={role}>
            {index > 0 && ' / '}
            <span>{role}</span>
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
