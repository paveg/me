import { contacts, type SiteCopy } from '../data/site';
import { Icon } from './Icon';
import { Phrased } from './Phrased';
import { SocialLinks } from './SocialLinks';

export const Contact = ({ copy }: { copy: SiteCopy }) => {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-heading">
      <h2 id="contact-heading">Contact</h2>
      <p className="contact-lead">
        <Phrased text={copy.contactLead} />
      </p>
      <div className="cta">
        <a className="button" href={`mailto:${contacts.email}`}>
          <Icon name="mail" />
          {copy.ui.emailCta}
        </a>
        <SocialLinks />
      </div>
      <p className="mail-address">{contacts.email}</p>
    </section>
  );
};
