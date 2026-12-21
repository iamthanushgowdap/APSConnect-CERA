"use client";

const items = [
  {
    name: "CSE · Intake 120",
    image: "https://apset.co.in/assets/eng/cse-lab-2.jpg",
    title: "Computer Science & Engineering",
    description:
      "Programming, data structures, databases, systems and software engineering. Established in 1997 with dedicated computing laboratories.",
    action: "Explore CSE",
    href: "/departments/cse",
  },
  {
    name: "AI/ML & Cyber Security",
    image: "https://apset.co.in/assets/eng/lab-cloud.jpg",
    title: "Emerging computing branches",
    description:
      "Machine learning, data science, deep learning, network security, cryptography and ethical hacking alongside core engineering.",
    action: "Explore AI/ML",
    href: "/departments/aiml",
  },
  {
    name: "All 11 Departments",
    title: "UG, PG, Basic Sciences and VTU Research Centers",
    description:
      "Browse faculty profiles, laboratories, VTU schemes and syllabus, course materials, MOUs, and research publications across every department.",
    action: "Explore Departments",
    href: "/departments",
  },
];

function ItemName({ item }) {
  return (
    <div className="product-name">
      <img
        src="/college_logo.png"
        alt=""
        width="28"
        height="28"
        style={{ objectFit: "contain", filter: "brightness(0)" }}
      />
      <span>{item.name}</span>
    </div>
  );
}

function ItemCopy({ item }) {
  return (
    <div className="product-copy">
      <h3>{item.title}</h3>
      <p>{item.description}</p>
    </div>
  );
}

function ItemLink({ item }) {
  return (
    <a className="button" href={item.href}>
      {item.action}
    </a>
  );
}

export default function App() {
  return (
    <main className="content-wrapper">
      <section className="options-section" aria-labelledby="section-title">
        <h2 id="section-title">
          APS College,
          <br />
          every programme
        </h2>
        <div className="options-grid">
          {items.map((item) => (
            <article
              className={`product-card${item.image ? "" : " apps-card"}`}
              key={item.name}
            >
              {item.image && (
                <img className="product-image" src={item.image} alt={item.title} />
              )}
              <div className="card-content">
                {item.image ? (
                  <>
                    <ItemName item={item} />
                    <ItemCopy item={item} />
                    <ItemLink item={item} />
                  </>
                ) : (
                  <>
                    <div className="apps-copy">
                      <ItemName item={item} />
                      <ItemCopy item={item} />
                    </div>
                    <div className="apps-action">
                      <ItemLink item={item} />
                    </div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
