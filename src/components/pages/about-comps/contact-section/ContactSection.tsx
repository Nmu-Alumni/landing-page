import shared from "../aboutShared.module.css";
import styles from "./ContactSection.module.css";

const channels = [
  { label: "Headquarters", value: "Nigeria Maritime University Alumni Association, Delta State, Nigeria" },
  { label: "Email", value: "info@nmuaa.org.ng", href: "mailto:info@nmuaa.org.ng" },
];

const socials = ["X / Twitter", "LinkedIn", "Facebook", "Instagram"];

const ContactSection = () => {
  return (
    <section id="contact" className={shared.section} aria-labelledby="contact-title">
      <div className={shared.inner}>
        <header className={shared.head}>
          <div>
            <h2 id="contact-title" className={shared.title}>Contact us</h2>
            <p className={shared.lede}>
              Have a question, suggestion, or want to learn more about NMUAA? Send us an email.
            </p>
          </div>
        </header>

        <div className={styles.layout}>
          <div>
            <dl className={styles.channels}>
              {channels.map((c) => (
                <div key={c.label}>
                  <dt>{c.label}</dt>
                  <dd>
                    {c.href ? (
                      <a href={c.href}>{c.value}</a>
                    ) : c.value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className={styles.follow}>
              <span>Follow us</span>
              <ul>
                {socials.map((s) => <li key={s}><a href="#">{s}</a></li>)}
              </ul>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;
