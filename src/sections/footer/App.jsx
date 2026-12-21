"use client";

const columns = [
  {
    title: "B.E. Programmes",
    links: [
      ["Computer Science (CSE)", "/departments/cse"],
      ["AI & Machine Learning", "/departments/aiml"],
      ["Cyber Security", "/departments/cyber"],
      ["Information Science (ISE)", "/departments/ise"],
      ["Electronics & Comm. (ECE)", "/departments/ece"],
    ],
  },
  {
    title: "Departments",
    links: [
      ["All 11 departments", "/departments"],
      ["Civil Engineering", "/departments/civil"],
      ["Mechanical Engineering", "/departments/mech"],
      ["MBA", "/departments/mba"],
      ["MCA", "/departments/mca"],
    ],
  },
  {
    title: "College & Trust",
    links: [
      ["NAAC & IQAC", "/naac"],
      ["Basic Sciences", "/departments/basic-science"],
      ["APS Educational Trust", "https://trust.apset.co.in"],
      ["Our Founder", "https://apset.co.in/founder"],
      ["News & stories", "https://apset.co.in/blog"],
    ],
  },
];

export default function App() {
  return (
    <footer className="footer-section" aria-label="APS College of Engineering footer">
      <div className="separator" />
      <div className="footer-content">
        <div className="footer-grid">
          <div className="brand-column">
            <a className="footer-brand" href="/" aria-label="APS College of Engineering home">
              <img
                src="/college_logo.png"
                alt="APS College of Engineering"
                width="36"
                height="44"
              />
              <span className="footer-brand-name">APS College of Engineering</span>
            </a>
            <p className="footer-brand-desc">
              Part of Acharya Patashala Educational Trust, educating Bengaluru since 1935.
            </p>
            <div className="footer-contact">
              <a className="footer-link" href="tel:+918548936789">
                +91 85489 36789
              </a>
              <a className="footer-link" href="mailto:principal.eng@apset.co.in">
                principal.eng@apset.co.in
              </a>
            </div>
          </div>

          {columns.map(({ title, links }) => (
            <nav className="footer-column" aria-label={title} key={title}>
              <div className="column-title">{title}</div>
              {links.map(([label, url]) => (
                <a
                  key={label}
                  className="footer-link"
                  href={url}
                  {...(url.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {label}
                </a>
              ))}
            </nav>
          ))}
        </div>

        <div className="footer-bottom-group">
          <div className="separator" />
          <div className="footer-bottom">
            <div className="footer-address">
              Anantha Gnana Gangothri Campus, Somanahalli, Kanakapura Main Road, Bengaluru 560082
            </div>
            <div className="copyright">
              &copy; 2026 &middot; Acharya Patashala Educational Trust
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
