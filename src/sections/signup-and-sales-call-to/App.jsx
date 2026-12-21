"use client";

export default function App() {
  return (
    <main>
      <section className="signup-cta" aria-labelledby="cta-title">
        <div className="cta-content">
          <h1 id="cta-title">
            Admissions open for 2027-28.
            <br />
            <span>B.E. in CSE, AI/ML, Cyber, ISE &amp; ECE.</span>
          </h1>
          <div className="cta-actions">
            <a className="button" href="/departments">
              Explore departments
            </a>
            <a
              className="button secondary"
              href="https://www.google.com/maps/search/?api=1&query=Ananthagnana%20Gangothri%20Campus%2C%20Somanahalli%2C%20Kanakapura%20Main%20Road%2C%20Bengaluru%20560082%2C%20Karnataka"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
