import { contacts } from '../data/site';
import { Icon } from './Icon';

const links = [
  { icon: 'github', label: 'GitHub', href: contacts.github },
  { icon: 'x', label: 'X', href: contacts.x },
  { icon: 'linkedin', label: 'LinkedIn', href: contacts.linkedin },
] as const;

export const SocialLinks = () => (
  <p className="social-links">
    {links.map((link) => (
      <a key={link.label} className="icon-link" href={link.href} aria-label={link.label}>
        <Icon name={link.icon} />
      </a>
    ))}
  </p>
);
