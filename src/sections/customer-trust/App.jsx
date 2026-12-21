"use client";

const highlights = [
  "VTU Affiliated",
  "AICTE Approved",
  "NAAC Grade B",
  "CGPA 2.42 / 4.0",
  "Est. 1997",
  "Somanahalli Campus",
  "CSE",
  "AI & ML",
  "Cyber Security",
  "ISE",
  "ECE",
  "Civil Engineering",
  "Mechanical",
  "MBA",
  "MCA",
  "Basic Sciences",
  "Research Centers",
  "APS Trust · Since 1935",
];

export default function App() {
  return (
    <main>
      <section className="customer-trust" aria-labelledby="trust-title">
        <div className="trust-content">
          <h3 id="trust-title">
            Part of Acharya Patashala Educational Trust,{" "}
            <span>educating Bengaluru since 1935</span>
          </h3>
          <div className="logos-wrapper" aria-label="Accreditations and departments">
            {[0, 1].map((copy) => (
              <div
                className="all-logos"
                key={copy}
                aria-hidden={copy === 1 ? true : undefined}
              >
                {highlights.map((label) => (
                  <span
                    key={label}
                    style={{
                      fontSize: "15px",
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                      color: "#525252",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
