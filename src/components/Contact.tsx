import { BLOG_URL, contacts, type SiteCopy } from '../data/site';
import { Icon } from './Icon';
import { Phrased } from './Phrased';

const links = [
  { label: 'GitHub', href: contacts.github },
  { label: 'X', href: contacts.x },
  { label: 'LinkedIn', href: contacts.linkedin },
  { label: 'funailog', href: BLOG_URL },
] as const;

export const Contact = ({ copy }: { copy: SiteCopy }) => {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-heading">
      <h2 id="contact-heading">Contact</h2>
      <p className="contact-lead">
        <Phrased text={copy.contactLead} />
      </p>
      <a className="button" href={`mailto:${contacts.email}`}>
        <Icon name="mail" />
        {copy.ui.emailCta}
      </a>
      <p className="mail-address">{contacts.email}</p>
      <p className="social-links">
        {links.map((link) => (
          <a key={link.label} href={link.href}>
            {link.label}
          </a>
        ))}
      </p>
    </section>
  );
};
