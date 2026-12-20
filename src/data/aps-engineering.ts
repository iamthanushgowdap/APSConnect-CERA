export interface EngLink {
  label: string;
  href: string;
}

export interface EngFacultyMember {
  name: string;
  designation?: string;
  photoUrl?: string;
  profileUrl?: string;
}

export interface EngStat {
  value: string;
  label: string;
}

export interface EngDepartment {
  slug: string;
  shortName: string;
  name: string;
  category:
    | "Undergraduate Engineering"
    | "Postgraduate"
    | "Sciences & Humanities"
    | "Centres";
  summary: string;
  description?: string;
  stats: EngStat[];
  vision?: string;
  mission?: string[];
  peos?: string[];
  psos?: string[];
  faculty: EngFacultyMember[];
  facultyNote?: string;
  laboratories?: string[];
  facilitiesText?: string;
  schemeAndSyllabus?: EngLink[];
  courseMaterials?: EngLink[];
  questionPapers?: EngLink[];
  mous?: EngLink[];
  activitiesLinks?: EngLink[];
  researchText?: string[];
  researchLinks?: EngLink[];
}

export const SITE_INFO = {
  collegeName: "APS College of Engineering",
  trustName: "Acharya Patashala Educational Trust",
  accreditationLine: "VTU · AICTE · NAAC · Est. 1997",
  heroEyebrow: "VTU · AICTE · NAAC · Since 1997",
  announcement:
    "Admissions open for 2027-28: B.E. in CSE, AI/ML, Cyber Security, ISE and ECE.",
  logoUrl: "https://eng.apset.co.in/assets/logo.jpg",
  heroImage: {
    src: "https://apset.co.in/assets/eng/classroom.jpg",
    alt: "Classroom lecture at APS College of Engineering",
  },
  heroTitle: "Engineering for the next generation",
  heroSubtext:
    "APS College of Engineering offers B.E. programmes across five branches on the Anantha Gnana Gangothri campus: Computer Science, AI/ML, Cyber Security, Information Science and Electronics & Communication.",
  address:
    "Ananthagnana Gangothri Campus, Somanahalli, Kanakapura Main Road, Bengaluru 560082, Karnataka",
  phone: "+91 85489 36789",
  phoneHref: "tel:+918548936789",
  email: "principal.eng@apset.co.in",
  emailHref: "mailto:principal.eng@apset.co.in",
  directionsHref:
    "https://www.google.com/maps/search/?api=1&query=Ananthagnana%20Gangothri%20Campus%2C%20Somanahalli%2C%20Kanakapura%20Main%20Road%2C%20Bengaluru%20560082%2C%20Karnataka",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Ananthagnana%20Gangothri%20Campus%2C%20Somanahalli%2C%20Kanakapura%20Main%20Road%2C%20Bengaluru%20560082%2C%20Karnataka&output=embed",
  trustUrl: "https://trust.apset.co.in",
  founderUrl: "https://apset.co.in/founder",
  heritageText:
    "APS College of Engineering is part of Acharya Patashala, educating Bengaluru since 1935, when Prof. N. Ananthachar opened a school with three students.",
  copyright:
    "© 2026 Acharya Patashala Educational Trust, Bengaluru. Educating since 1935.",
};

export const AT_A_GLANCE: EngStat[] = [
  { value: "5", label: "B.E. branches" },
  { value: "1997", label: "Established" },
  { value: "VTU", label: "Affiliated" },
  { value: "NAAC", label: "Accredited" },
];

export const HOME_PROGRAMMES = [
  {
    tag: "CSE",
    name: "Computer Science & Engineering",
    description:
      "Programming, data structures, databases, systems and software engineering. Intake of 120.",
    href: "/departments/cse",
  },
  {
    tag: "AI/ML",
    name: "CSE - Artificial Intelligence & ML",
    description:
      "Machine learning, data science, deep learning and intelligent systems.",
    href: "/departments/aiml",
  },
  {
    tag: "Cyber",
    name: "CSE - Cyber Security",
    description:
      "Network & system security, cryptography and ethical hacking.",
    href: "/departments/cyber",
  },
  {
    tag: "ISE",
    name: "Information Science & Engineering",
    description:
      "Software, data and information systems with strong practical, industry-aligned training.",
    href: "/departments/ise",
  },
  {
    tag: "ECE",
    name: "Electronics & Communication",
    description:
      "Circuits, embedded systems, signal processing and communication. Running since 1997.",
    href: "/departments/ece",
  },
];

export const WHY_APS = [
  {
    title: "Future-ready branches",
    description: "AI/ML and Cyber Security alongside core engineering.",
  },
  {
    title: "VTU · AICTE · NAAC",
    description: "Recognised, accredited and industry-aligned.",
  },
  {
    title: "Green campus",
    description: "The sprawling Anantha Gnana Gangothri campus.",
  },
  {
    title: "APS legacy",
    description: "Part of a trust educating since 1935.",
  },
];

export const CAMPUS_GALLERY = [
  {
    src: "https://apset.co.in/assets/eng/classroom.jpg",
    alt: "Classroom lecture",
    caption: "Classroom lecture",
  },
  {
    src: "https://apset.co.in/assets/eng/cse-lab-2.jpg",
    alt: "Hands-on lab session",
    caption: "Hands-on lab session",
  },
  {
    src: "https://apset.co.in/assets/eng/lab-cloud.jpg",
    alt: "Cloud computing session",
    caption: "Cloud computing session",
  },
  {
    src: "https://apset.co.in/assets/eng/lab-programming.jpg",
    alt: "Programming lab",
    caption: "Programming lab",
  },
  {
    src: "https://apset.co.in/assets/eng/lab-computer.jpg",
    alt: "Computer laboratory",
    caption: "Computer laboratory",
  },
  {
    src: "https://apset.co.in/assets/eng/cse-lab-1.jpg",
    alt: "Computer Science laboratory",
    caption: "Computer Science laboratory",
  },
  {
    src: "https://apset.co.in/assets/eng/faculty.jpg",
    alt: "Faculty at APS College of Engineering",
    caption: "Faculty",
  },
];

export const NAAC_DATA = {
  eyebrow: "IQAC · NAAC",
  title: "NAAC & IQAC",
  intro:
    "APS College of Engineering is accredited by the National Assessment and Accreditation Council (NAAC). Below are the accreditation certificates, AQAR reports, IQAC documents and AICTE mandatory disclosure.",
  stats: [
    { value: "B", label: "Grade" },
    { value: "2.42", label: "CGPA / 4.0" },
    { value: "1st", label: "Cycle" },
    { value: "Apr 2027", label: "Valid up to" },
  ] as EngStat[],
  sections: [
    {
      title: "NAAC Accreditation",
      documents: [
        {
          label: "NAAC Certificate (1st Cycle, B, CGPA 2.42, valid to Apr 2027)",
          href: "https://docs.apset.co.in/eng/iqac/NAAC_IC_Certificate.pdf",
        },
        {
          label: "NAAC Certificate (2016)",
          href: "https://docs.apset.co.in/eng/iqac/NAAC%20CERTIFICATE%202016.pdf",
        },
      ],
    },
    {
      title: "AQAR Reports",
      documents: [
        {
          label: "AQAR 2021-22",
          href: "https://docs.apset.co.in/eng/iqac/APSCE_AQAR_21-22.pdf",
        },
        {
          label: "AQAR 2023-24",
          href: "https://docs.apset.co.in/eng/iqac/AQAR%202023-2024%20REPORT.pdf",
        },
      ],
    },
    {
      title: "IQAC",
      documents: [
        {
          label: "IQAC Policy",
          href: "https://docs.apset.co.in/eng/iqac/IQAC%20Policy_c.pdf",
        },
        {
          label: "IQAC Committee",
          href: "https://docs.apset.co.in/eng/iqac/IQAC_Committee.pdf",
        },
        {
          label: "IQAC Minutes of Meeting (2024-25)",
          href: "https://docs.apset.co.in/eng/iqac/IQAC%20Minutes%20of%20meeting2024-25.pdf",
        },
        {
          label: "IQAC Minutes of Meeting (2022)",
          href: "https://docs.apset.co.in/eng/iqac/IQAC_MoM_22.pdf",
        },
        {
          label: "Best Practices (2023-25)",
          href: "https://docs.apset.co.in/eng/iqac/IQAC%20best%20practices%202023-25.pdf",
        },
      ],
    },
    {
      title: "AICTE Mandatory Disclosure",
      documents: [
        {
          label: "AICTE Mandatory Disclosure 2023-24",
          href: "https://docs.apset.co.in/eng/iqac/AICTE-Mandatory-23-24%20Final.pdf",
        },
        {
          label: "AICTE Approval Letter",
          href: "https://docs.apset.co.in/eng/NBA_Documents/AICTE%20Approval%20Letter.pdf",
        },
      ],
    },
  ],
};

export const FOOTER_INSTITUTIONS = {
  schools: [
    { label: "APS Public School", href: "https://school.apset.co.in" },
    { label: "APS Kidzee Pre-School", href: "https://kidzee.apset.co.in" },
  ],
  preUniversity: [
    { label: "APS PU College, NR Colony", href: "https://pu.apset.co.in" },
    { label: "APS PU College, Somanahalli", href: "https://pusom.apset.co.in" },
  ],
  colleges: [
    { label: "College of Engineering", href: "https://eng.apset.co.in" },
    { label: "Polytechnic", href: "https://polytechnic.apset.co.in" },
    { label: "College of Commerce", href: "https://commerce.apset.co.in" },
    { label: "College of Arts & Science", href: "https://artsscience.apset.co.in" },
    { label: "Degree College", href: "https://degree.apset.co.in" },
    { label: "Evening College", href: "https://evening.apset.co.in" },
  ],
  trust: [
    { label: "Acharya Patashala home", href: "https://apset.co.in" },
    { label: "APS Educational Trust", href: "https://trust.apset.co.in" },
    { label: "Our founder", href: "https://apset.co.in/founder" },
    { label: "News & stories", href: "https://apset.co.in/blog" },
  ],
  campuses: [
    {
      name: "NR Colony campus",
      address:
        "Mallikarjuna Temple Street, NR Colony, Basavanagudi, Bengaluru 560004",
      href: "https://www.google.com/maps/search/?api=1&query=Acharya%20Patashala%2C%20Mallikarjuna%20Temple%20Street%2C%20NR%20Colony%2C%20Basavanagudi%2C%20Bengaluru%20560004",
    },
    {
      name: "Somanahalli campus",
      address:
        "Anantha Gnana Gangothri Campus, Somanahalli, Kanakapura Main Road, Bengaluru",
      href: "https://www.google.com/maps/search/?api=1&query=APS%20College%20of%20Engineering%2C%20Somanahalli%2C%20Kanakapura%20Main%20Road%2C%20Bengaluru",
    },
  ],
};

export const DEPARTMENTS: EngDepartment[] = [
  {
    slug: "cse",
    shortName: "CSE",
    name: "Computer Science & Engineering",
    category: "Undergraduate Engineering",
    summary:
      "The Department of Computer Science & Engineering was established in the year 1997 right from the inception of the institution with an objective of imparting quality technical education in IT field.",
    description:
      "The Department of Computer Science & Engineering was established in the year 1997 right from the inception of the institution with an objective of imparting quality technical education in IT field. The department offers B E Degree in CSE with an intake of 120 students. The department houses state of the art laboratories, boasts of well trained, committed and experienced teaching faculty who emphasize the theoretical and practical applications of computation and computer systems to the needs of the society using advanced pedagogic methodologies.",
    stats: [
      { value: "1997", label: "Established" },
      { value: "120", label: "Sanctioned intake" },
      { value: "17", label: "Faculty" },
    ],
    vision:
      "To be in the frontier of Computer Science and Engineering and to produce global engineers with ethical values committed to build vibrant society.",
    mission: [
      "M1: To provide technical education with the aim to develop skilled professional to tackle complex industry challenges in the rapidly changing world.",
      "M2: To foster a culture of innovation and entrepreneurship, empowering students to pursue research and develop solutions that address global challenges.",
      "M3: To instill strong ethical values and a commitment to societal well-being, ensuring engineers contribute positively to communities.",
    ],
    peos: [
      "PEO 1: Impart strong foundation in basic sciences, mathematics and engineering fundamentals, knowledge and capability.",
      "PEO 2: Comprehend and provide in depth knowledge to design and develop novel products and innovative solution for real life problems in Computer Science and Engineering field and related domains.",
      "PEO 3: Inculcate a conviction to believe in self, impart professional and ethical attitude, nurture to be an effective team member, infuse leadership qualities, build proficiency in soft skills and the abilities to relate engineering with the societal issues.",
      "PEO 4: Impart exhaustive knowledge of computer science and engineering to take up key assignments in industry, undertake and excel in higher studies and Research & Development in computer science, related engineering fields and management.",
    ],
    psos: [
      "PSO 1: Understand, analyse develop computer programs in the areas related to algorithms, system software, multimedia, web design, big data analytics, machine learning and networking for efficient design of computer-based systems of varying complexity.",
      "PSO 2: Understand the evolutionary changes in computing, apply standard practices and strategies in software project development using open-ended programming environments to deliver a quality product for business success, real world problems and meet the challenges of the future.",
    ],
    faculty: [
      {
        name: "Dr. Shivamurthaiah M",
        designation: "Professor & HOD",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/Shivamurthaiah.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Shivamurthaiah.pdf",
      },
      {
        name: "Dr. Krishnamurthy H",
        designation: "Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/krishanmurthy.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Dr.KrishnamurthyH_Profile.pdf",
      },
      {
        name: "Prof. Bhagyashree R",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/image003.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/BSR%20Faculty%20_%20Profiles%20_%202023.pdf",
      },
      {
        name: "Dr. Pavankumar Naik",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/Dr.pavankumarnaik.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Faculty_Profile_dr.pavankumarnaik.pdf",
      },
      {
        name: "Prof. Chaithra K R",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/chaitraKR.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Faculty_Profile_chaithraKR.pdf",
      },
      {
        name: "Prof. Sahana A M",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/sahana1.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/faculty_profile_sahana.pdf",
      },
      {
        name: "Prof. Thrupthika S",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/thrupathika2.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/thrupthi.pdf",
      },
      {
        name: "Prof. Parashivamurthy C",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/parashivamurthy.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Faculty_Profiles_parashivamurthy.pdf",
      },
      {
        name: "Prof. S Vaibhava Sindhu",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/Vaibhavasindu.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Faculty_Profile_vaibhavasindu.pdf",
      },
      {
        name: "Prof. Venugopal D",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/VenugopalD.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/FacultyProfile_VenugopalD.pdf",
      },
      {
        name: "Prof. Varsha R Mala",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/varshRmala.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/FacultyProfile_VarshaRM.pdf",
      },
      {
        name: "Prof. Ramanagowda S Patil",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/ramanagoudapatil.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/FacultyProfile_RSPatil.pdf",
      },
      {
        name: "Mr. Mukunda B S",
        designation: "Instructor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/Mukund%20BS.jpg",
      },
      {
        name: "Mrs. Savitha M",
        designation: "Instructor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/savitha.jpeg",
      },
      {
        name: "Mr. Manjunath M",
        designation: "Asst. Instructor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/Manjunath%20B.jpg",
      },
      {
        name: "Mr. Narayan N",
        designation: "Attender",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/narayan.jpeg",
      },
      {
        name: "Mr. Ajjappa N",
        designation: "Attender",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/ajjappa.jpeg",
      },
    ],
    laboratories: [
      "LAB 1 - Dr. V.P. Bhatkar Lab",
      "LAB 2 - Dr. Steve Jobs Lab",
      "LAB 3 - Dr. Dennis Ritchie",
      "LAB 4 - Dr. C.N.R. Rao Lab",
      "LAB 5 - Dr. Raj Reddy Lab",
      "LAB 6 - Dr. APJ Abdul Kalam LAB",
    ],
    schemeAndSyllabus: [
      { label: "2022 Scheme of 1st and 2nd Semester", href: "https://vtu.ac.in/pdf/2022syll/csesch.pdf" },
      { label: "2022 Scheme of 3rd to 8th Semester", href: "https://drive.google.com/file/d/15Wge1P_drLAwf0hDKJ6PLkLVCTGWaQnM/view?usp=sharing" },
      { label: "2022 Syllabus of 3rd to 8th Semester", href: "https://drive.google.com/file/d/1n893HbeeQKTBolx8ISS-m_FydIYOLytV/view?usp=sharing" },
      { label: "2021 Scheme of 3rd to 8th Semester", href: "https://vtu.ac.in/pdf/2021syll/csesch.pdf" },
      { label: "2021 Syllabus of 3rd to 8th Semester", href: "https://vtu.ac.in/pdf/2021syll/cssyll.pdf" },
    ],
    courseMaterials: [
      { label: "Theory of Computation", href: "https://drive.google.com/file/d/11uEWjvS4XJUPKT6H6VhGCmc0X_jPmmeD/view?usp=sharing" },
      { label: "Blockchain Technology (BCS613A)", href: "https://drive.google.com/file/d/1TyYKaRCmNSmN7PL9QBb1hLYdh4K6n67b/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 01", href: "https://drive.google.com/file/d/1ILQcXAW5SuZ5kBf5iMG1dJldSNkEAF6R/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 02", href: "https://drive.google.com/file/d/1N_gA4jI5gvnF9rJKcZ-v58xh2Hs6evoB/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 03", href: "https://drive.google.com/file/d/1rzQ1yGVj0PusbRBt_f-StQy51p09EjYa/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 04", href: "https://drive.google.com/file/d/1Q2FVrL-7HmMnXEeJitn9fYh80wERijmI/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 05", href: "https://drive.google.com/file/d/1pToP1v9RpYhhWcWC78Sr482fTEiD77-7/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 06", href: "https://drive.google.com/file/d/1jIyjkzsUSQCtuGUowKi6qcKAYBtHyJvD/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 07", href: "https://drive.google.com/file/d/1jCeV35gPauSodjYzy2QT7F00ZXq_irIB/view?usp=sharing" },
      { label: "NPTEL Cryptography & Network Security - Lecture 08", href: "https://drive.google.com/file/d/1NzQfG-iFaWb7fvn21wUY3D2z6HmZfDaj/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 01", href: "https://drive.google.com/file/d/1Fh9AxxuWRKcisjpEwjPvdcIoSi7FhIou/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 02", href: "https://drive.google.com/file/d/1hct3926u8dOs3Mtl7D14_Px8w73L060T/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 03", href: "https://drive.google.com/file/d/1QEIlcBZvonzP66gr427KL5AwbACMMR0r/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 04", href: "https://drive.google.com/file/d/1pH1jc25yDWcHP9CjJxzoT9_6e_uYW2Kc/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 05", href: "https://drive.google.com/file/d/1QZXD4byxc69GWSk3c0rha-0f4WMcEZ80/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 06", href: "https://drive.google.com/file/d/1zsNdnApaDLLVI9eq_lueWlVcYcWe-yHH/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 07", href: "https://drive.google.com/file/d/1lF9_C0npMT1sA3gy_Wrny6lXrzfYzvuk/view?usp=sharing" },
      { label: "NPTEL Design & Analysis of Algorithms - Lecture 08", href: "https://drive.google.com/file/d/1ISsfQ0iWzLykAFtkpdby-jtPtGFLdwAE/view?usp=sharing" },
    ],
    questionPapers: [
      { label: "BCS401 Question Paper", href: "https://drive.google.com/file/d/1Kg57TgvUzxDiehFpQJOSm0WHLzI9wJCI/view?usp=sharing" },
      { label: "BCS403 Question Paper", href: "https://drive.google.com/file/d/1e4w-_-j24hIApMubrNDSNe3HmJAM8dpe/view?usp=sharing" },
      { label: "BCS405A Question Paper", href: "https://drive.google.com/file/d/1pQGJylo_6MNhWLqj56EVAFEYbUZIL8AW/view?usp=sharing" },
      { label: "BBOC407 Question Paper", href: "https://drive.google.com/file/d/1lYpr8BO9RATn_jgkutYROxNakQhlJcfu/view?usp=sharing" },
    ],
    mous: [
      {
        label: "MOU with Karnataka State Council for Science & Technology (KSCST)",
        href: "https://docs.apset.co.in/eng/departments/cse/KSCST_MOU.pdf",
      },
    ],
    researchText: [
      "VGST Rs.20 lakhs K-FIST grant awarded to Dr. Anirban Basu.",
      "VTU 11th Rank awarded to Ms. Ashwini P B (1AP14CS011).",
    ],
    researchLinks: [
      { label: "CSE Publication Details", href: "https://docs.apset.co.in/eng/departments/cse/CSE%20Publication%20Details.pdf" },
      { label: "PhD Guidance Details", href: "https://docs.apset.co.in/eng/departments/cse/PhD%20Guidance%20Details.pdf" },
      { label: "Patents", href: "https://docs.apset.co.in/eng/departments/cse/patents.pdf" },
    ],
  },
  {
    slug: "aiml",
    shortName: "CSE (AI & ML)",
    name: "Computer Science & Engineering (AI & ML)",
    category: "Undergraduate Engineering",
    summary:
      "The Department of Computer Science & Engineering offers B.E. in CSE (AI & ML) with an intake of 30 students.",
    description:
      "The Department of Computer Science & Engineering was established in the year 1997 right from the inception of the institution with an objective of imparting quality technical education in IT field. The department offers B E Digree in CSE (AI & ML) with an intake of 30 students. The department houses state of the art laboratories, boasts of well trained, committed and experienced teaching faculty who emphasize the theoretical and practical applications of computation and computer systems to the needs of the society using advanced pedagogic methodologies.",
    stats: [
      { value: "1997", label: "Established" },
      { value: "30", label: "Sanctioned intake" },
      { value: "7", label: "Faculty" },
    ],
    vision:
      "To be in the frontier of Computer Science and Engineering and to produce globally competent graduates with moral values committed to build vibrant nation.",
    mission: [
      "To impart quality technical education with an emphasis on basic principles of computer science and engineering.",
      "To produce successful graduates with personal and professional responsibilities and commitment towards lifelong learning.",
      "To impart moral and ethical values to students and uplift innovative research in Computer Science to serve the needs of Industry and Society.",
    ],
    faculty: [
      {
        name: "Dr. Pushparani M K",
        designation: "Professor & HOD",
        photoUrl: "https://docs.apset.co.in/eng/departments/Aiml/staff_photos/dr.pusaparanimk.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/Aiml/profiles/FacultyProfile_Dr.Pushprani.pdf",
      },
      {
        name: "Prof. Asha N",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/Aiml/staff_photos/Prof.AshaN.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/AN%20Faculty%20_%20Profiles%20_%202023.pdf",
      },
      {
        name: "Prof. Abhishek K H",
        designation: "Assistant Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/Aiml/staff_photos/Prof.AbhishekKH.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Faculty_Profile_abhishekkh.pdf",
      },
      {
        name: "Prof. Vishwas J H",
        designation: "Assistant Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/Aiml/staff_photos/Prof.VishwasJH.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/vishwasJH.pdf",
      },
      {
        name: "Mrs. Shilpa G",
        designation: "Instructor",
        photoUrl: "https://docs.apset.co.in/eng/departments/Aiml/staff_photos/shilpa.jpg",
      },
      {
        name: "Mr. Veerabhadrappa V",
        designation: "Asst. Instructor",
        photoUrl: "https://docs.apset.co.in/eng/departments/Aiml/staff_photos/veerabhadrappaV.jpg",
      },
      {
        name: "Mr. Chandrashekar C",
        designation: "Attender",
        photoUrl: "https://docs.apset.co.in/eng/departments/Aiml/staff_photos/chandrashekar.jpg",
      },
    ],
    laboratories: [
      "LAB 1 - AI & ML/C G LABS",
      "LAB 2 - DBMS/PYTHON LABS",
      "LAB 3 - DAA/WEB LABS",
      "LAB 4 - ADE LAB",
    ],
    schemeAndSyllabus: [
      { label: "Scheme of I & II Semester (2022)", href: "https://vtu.ac.in/pdf/2022syll/csesch.pdf" },
      { label: "Scheme of III & IV Semester (2022)", href: "https://vtu.ac.in/pdf/2022_3to8/cseaimlsch.pdf" },
      { label: "Syllabus of III & IV Semester (2022)", href: "https://vtu.ac.in/pdf/2022_3to8/2cseaimlsyll.pdf" },
    ],
    activitiesLinks: [
      { label: "Departmental Events / Activities", href: "https://docs.apset.co.in/eng/departments/cse/Departmental_Events_cse.pdf" },
    ],
    researchLinks: [
      { label: "Research Publications (2022-23)", href: "https://docs.apset.co.in/eng/departments/cse/22-23%20Publications.pdf" },
    ],
    researchText: [
      "VGST Rs.20 lakhs K-FIST grant awarded to Dr. Anirban Basu.",
      "VTU 11th Rank awarded to Ms. Ashwini P B (1AP14CS011).",
    ],
  },
  {
    slug: "cyber",
    shortName: "CSE (Cyber Security)",
    name: "Computer Science & Engineering (Cyber Security)",
    category: "Undergraduate Engineering",
    summary:
      "The Department of Computer Science & Engineering offers B.E. in CSE (Cyber Security) with an intake of 30 students.",
    description:
      "The Department of Computer Science & Engineering was established in the year 1997 right from the inception of the institution with an objective of imparting quality technical education in IT field. The department offers B E Digree in CSE (Cyber Security) with an intake of 30 students. The department houses state of the art laboratories, boasts of well trained, committed and experienced teaching faculty who emphasize the theoretical and practical applications of computation and computer systems to the needs of the society using advanced pedagogic methodologies.",
    stats: [
      { value: "1997", label: "Established" },
      { value: "30", label: "Sanctioned intake" },
      { value: "4", label: "Faculty" },
    ],
    vision:
      "To be in the frontier of Computer Science and Engineering and to produce globally competent graduates with moral values committed to build vibrant nation.",
    mission: [
      "To impart quality technical education with an emphasis on basic principles of computer science and engineering.",
      "To produce successful graduates with personal and professional responsibilities and commitment towards lifelong learning.",
      "To impart moral and ethical values to students and uplift innovative research in Computer Science to serve the needs of Industry and Society.",
    ],
    faculty: [
      {
        name: "Dr. Gadug Sudhamsu",
        designation: "Assistant Professor & HOD",
        photoUrl: "https://docs.apset.co.in/eng/departments/cy.sec/staff_photos/Dr.GadugSudhamsu.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/Faculty%20_profile_sudhamshu.pdf",
      },
      {
        name: "Prof. Ananya T",
        designation: "Assistant Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cy.sec/staff_photos/Prof.AnanyaT.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/ananya.pdf",
      },
      {
        name: "Prof. Bhargavi V Sangam",
        designation: "Assistant Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cy.sec/staff_photos/Prof.BhargaviVSangam.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Faculty_Profile_Bhargavi.pdf",
      },
      {
        name: "Mr. Shivamad",
        designation: "Attender",
        photoUrl: "https://docs.apset.co.in/eng/departments/cy.sec/staff_photos/Mr.Shivamad.jpg",
      },
    ],
    laboratories: [
      "LAB 1 - AI & ML/C G LABS",
      "LAB 2 - DBMS/PYTHON LABS",
      "LAB 3 - DAA/WEB LABS",
      "LAB 4 - ADE LAB",
    ],
    schemeAndSyllabus: [
      { label: "Scheme of I and II Semester (2022 Scheme)", href: "https://vtu.ac.in/pdf/2022syll/csesch.pdf" },
      { label: "Scheme of III and IV Semester (2022 Scheme)", href: "https://vtu.ac.in/pdf/2022_3to8/cybersch.pdf" },
      { label: "Syllabus of III and IV Semester (2022 Syllabus)", href: "https://vtu.ac.in/pdf/2022_3to8/2cyberssyll.pdf" },
    ],
    activitiesLinks: [
      { label: "Departmental Events / Activities", href: "https://docs.apset.co.in/eng/departments/cse/Departmental_Events_cse.pdf" },
    ],
    researchLinks: [
      { label: "Research Publications Details", href: "https://docs.apset.co.in/eng/departments/cse/22-23%20Publications.pdf" },
    ],
    researchText: [
      "VGST Rs.20 lakhs K-FIST grant awarded to Dr. Anirban Basu.",
      "VTU 11th Rank awarded to Ms. Ashwini P B (1AP14CS011).",
    ],
  },
  {
    slug: "ise",
    shortName: "ISE",
    name: "Information Science & Engineering",
    category: "Undergraduate Engineering",
    summary:
      "The Department of ISE started in the year 2000 with an intake of 60 students, affiliated to VTU.",
    description:
      "The Department of ISE started in the year 2000 with an intake of 60 students. Affiliated to VTU, department aims at improving the quality of education by imparting more practical approach in learning with a perfect blend of managerial skills in students. Department is continuously engaged with conducting seminars and workshops. Department has dedicated and well qualified staff with rich experience in both teaching and industry. Dedicated library facility in the department with more than 350 titles encourages many intellectual's knowledge appetite.",
    stats: [
      { value: "2000", label: "Established" },
      { value: "60", label: "Sanctioned intake" },
      { value: "11", label: "Faculty" },
    ],
    vision:
      "Mould the Young minds into responsible citizens and competent professionals as excellent technocrats with human values.",
    mission: [
      "To impart quality education though excellent infrastructure and with the dedicated staff.",
      "To motivate and inspire young minds through good Teaching-learning environment.",
      "To impart Social responsibility with professional ethics into the young minds.",
    ],
    faculty: [
      {
        name: "Dr. Mithun B N",
        designation: "Professor & HOD",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/Dr.%20Mithun.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/cse/profiles/Faculty_profile_mithun.pdf",
      },
      {
        name: "Dr. Krushitha Shetty",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/krushitha.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/krushitashetty.pdf",
      },
      {
        name: "Prof. Prasad M N S",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/prasadmns.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/Faculty_Profiles_prasadmns.pdf",
      },
      {
        name: "Mr. Vishwas P",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/vishwas.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/Faculty%20_profile_Vishwas.pdf",
      },
      {
        name: "Prof. Priya",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/priya1.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/Faculty_Profiles_priya.pdf",
      },
      {
        name: "Prof. Mayur N Venkat",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/mayur.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/Faculty_Profiles_mayurk.pdf",
      },
      {
        name: "Prof. Lohitkumar J Kondapur",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/lohitkumar1.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/Faculty_Profiles_lohithkumar.pdf",
      },
      {
        name: "Prof. Sanjay Kumar M A",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/sanjaykumar1.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ise/profiles/sanjaykumar.pdf",
      },
      {
        name: "Mr. Anil D N",
        designation: "System Admin",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/anildn1.jpg",
      },
      {
        name: "Mrs. Hemalatha Shetti",
        designation: "Programmer",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/hemalatha.jpg",
      },
      {
        name: "Mr. Sampangi Ram C N",
        designation: "Attender",
        photoUrl: "https://docs.apset.co.in/eng/departments/ise/staff_photos/sampangiram.jpeg",
      },
    ],
    laboratories: [
      "Data Structures / OOPs Lab",
      "EC & LD / Microprocessor Lab",
      "Operating Systems / Computer Networks Lab",
      "Algorithms / DBMS Lab",
      "Systems Programming / Advanced Projects Lab",
      "Internet Lab / Data Center",
    ],
    schemeAndSyllabus: [
      { label: "ISE Under Graduate 1st & 2nd Semester - 2022 Scheme", href: "https://vtu.ac.in/pdf/2022syll/csesch.pdf" },
      { label: "ISE Under Graduate 3rd to 8th Semester - 2021 Scheme", href: "https://vtu.ac.in/pdf/2021syll/issyll.pdf" },
      { label: "ISE Under Graduate 3rd to 8th Semester - 2022 Scheme", href: "https://vtu.ac.in/pdf/2022_3to8/issch.pdf" },
    ],
    researchText: [
      "KSCST 45th series Best Project Award (2022), guided by Prof. Pallavi H B: Video to Text Summarization using Neural Networks.",
      "KSCST 46th series selection (2023), guided by Dr. Nandeeswar S B: Universal Industrial LoadBoat.",
    ],
  },
  {
    slug: "ece",
    shortName: "ECE",
    name: "Electronics & Communication Engineering",
    category: "Undergraduate Engineering",
    summary:
      "Started in 1997 with an intake of 60 for Undergraduate program under Visvesvaraya Technological University (VTU), Belagavi.",
    description:
      "Electronics and Communication Engineering Department at APSCE was started in 1997 with an intake of 60 for Undergraduate program under Visvesvaraya Technological University (VTU), Belagavi. The VTU curriculum adopts National Educational Policy 2020. The Department has state of the art laboratories to support beyond VTU curriculum also. The department is headed by Dr. Prakash Jadhav and encourages the holistic development of the students through well qualified and experienced faculty members along with mentorship.",
    stats: [
      { value: "1997", label: "Established" },
      { value: "60", label: "Sanctioned intake" },
      { value: "15", label: "Faculty" },
    ],
    vision:
      "To impart value-based quality technical education in Electronics and Communication Engineering by empowering the students with research and teamwork capabilities and making them to work for Global needs.",
    mission: [
      "M1: To provide superior learning experience with state of art laboratories, competent staff and industry driven skill development thereby improving employability with agility.",
      "M2: To keep abreast with latest technological advancements through innovations and research work, nurture entrepreneurial and leadership skills.",
      "M3: To inculcate professional ethics and responsible engineering practices to meet societal needs.",
    ],
    faculty: [
      {
        name: "Dr. Prakash Jadhav",
        designation: "Professor & HOD",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/dr.pjadav.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/dr.pjadav.pdf",
      },
      {
        name: "Dr. Dattathreya",
        designation: "Professor & Principal",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/Principal1.jpg",
      },
      {
        name: "Prof. Usha H.N",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/prof.ushahn3.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/prof.usha.pdf",
      },
      {
        name: "Prof. Purva Kamat Mhamai",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/prof.purvakamat3.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/prof.purvakamat.pdf",
      },
      {
        name: "Dr. Aarthi Avanthiga S R",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/Dr.Aarthi.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/Faculty_Profile_Dr.AarthiASR.pdf",
      },
      {
        name: "Dr. S. Chandra Sekhar",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/dr.chandrashekar.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/dr.chandrashekar.pdf",
      },
      {
        name: "Prof. Y. Pavan Kumar",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/prof.pavankumar.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/prof.pavankumar.pdf",
      },
      {
        name: "Prof. Karanam Gururaj",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/prof.gururajk.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/prof.gururaj.pdf",
      },
      {
        name: "Prof. Pavithra G",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/prof.pavitrag.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/prof.pavithra.pdf",
      },
      {
        name: "Prof. Shruthi V",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/prof.shruthi.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/ece/faculty_profile_ece/prof.shruthi.pdf",
      },
      {
        name: "Mr. Vijay Vittala",
        designation: "Foreman",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/vijayvittal3.jpg",
      },
      {
        name: "Mrs. Mamata Dixit",
        designation: "Instructor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/mamatha3.jpg",
      },
      {
        name: "Mr. Sreenath J",
        designation: "Instructor",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/srinathajk3.jpg",
      },
      {
        name: "Mr. Eregowda R",
        designation: "Attender",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/eregowda3.jpg",
      },
      {
        name: "Mr. Jagadish N",
        designation: "Attender",
        photoUrl: "https://docs.apset.co.in/eng/departments/ece/staff_photos/jagadeesh3.jpg",
      },
    ],
    laboratories: [
      "Analog and Digital Electronics Lab",
      "Communication Lab",
      "VLSI Lab / HDL Lab",
      "Digital Signal Processing Lab",
      "Embedded Controller Lab",
      "Communication and Network Lab",
    ],
    schemeAndSyllabus: [
      { label: "2022 Scheme of 1st and 2nd Semester", href: "https://vtu.ac.in/pdf/2022syll/csesch.pdf" },
      { label: "2022 Scheme of 3rd and 4th Semester", href: "https://vtu.ac.in/pdf/2022_3to8/ecesch.pdf" },
      { label: "2022 Syllabus of 3rd and 4th Semester", href: "https://vtu.ac.in/pdf/2022_3to8/2ecesyll.pdf" },
      { label: "2022 Scheme of 5th to 8th Semester", href: "https://vtu.ac.in/pdf/2022_3to8/5ecesch.pdf" },
      { label: "2022 Syllabus of 5th Semester", href: "https://vtu.ac.in/pdf/2022_3to8/3ecesyll.pdf" },
      { label: "2022 Syllabus of 6th Semester", href: "https://vtu.ac.in/pdf/2022_3to8/6ecesyll.pdf" },
      { label: "2022 Syllabus of 7th Semester", href: "https://vtu.ac.in/pdf/2022_3to8/7ecesyll.pdf" },
      { label: "2021 Scheme of 3rd to 8th Semester", href: "https://vtu.ac.in/pdf/2021syll/csesch.pdf" },
      { label: "2021 Syllabus of 3rd to 8th Semester", href: "https://vtu.ac.in/pdf/2021syll/cssyll.pdf" },
    ],
    courseMaterials: [
      { label: "Technological Innovation Management & Entrepreneurship (21EC61)", href: "https://docs.apset.co.in/eng/departments/course_materials/21EC61.pdf" },
      { label: "Computer Communication Networks (21EC73)", href: "https://docs.apset.co.in/eng/departments/course_materials/CCN.pdf" },
      { label: "Introduction to ARM", href: "https://docs.apset.co.in/eng/departments/course_materials/intro_ARM.pdf" },
      { label: "E-waste Management (21EC755)", href: "https://drive.google.com/file/d/100tDcTJww8Vby6OPlLlre3orUofA_jZ0/view?usp=sharing" },
      { label: "Digital Image Processing (21EC732)", href: "https://drive.google.com/file/d/1W-u0zOEvSnV6nuIDfJzrteQ4z-KhJJvd/view?usp=sharing" },
      { label: "Data Security (BEC613B)", href: "https://drive.google.com/file/d/1SOLNEYoTCjK-DfbEWJeAuE3IGOu4NwLT/view?usp=sharing" },
    ],
    mous: [
      { label: "Nextica Technology Private Limited", href: "https://docs.apset.co.in/eng/departments/ece/MOU-Nextica%20Technology.pdf" },
      { label: "Circuit Systems", href: "https://docs.apset.co.in/eng/departments/ece/MOU-Circuit%20Systems.pdf" },
      { label: "Maven Silicon Softech Private Limited", href: "https://docs.apset.co.in/eng/departments/ece/MOU-Maven%20Silocon.pdf" },
      { label: "Addere Creations", href: "https://docs.apset.co.in/eng/departments/ece/MOU-ece.pdf" },
      { label: "ETech Prowess Pvt. Ltd", href: "https://docs.apset.co.in/eng/departments/ece/MOU-VLSI.pdf" },
    ],
    researchText: [
      "The final year students were successful in getting their projects funded by KSCST and VTU under the guidance of the faculties and the HOD.",
    ],
  },
  {
    slug: "civil",
    shortName: "Civil",
    name: "Civil Engineering",
    category: "Undergraduate Engineering",
    summary:
      "Started in 2012 with an intake of 60, headed by Dr. Lakshminarasimhaiah N, with a VTU-recognized Research Center.",
    description:
      "Department of Civil Engineering was started in the year 2012 with an intake of 60. The Department is headed by Dr. Lakshminarasimhaiah N and supported by Associate Professor, Assistant Professors and non-teaching staff. Department has spacious classrooms, well-equipped laboratories. Department was started with the aim of disseminating knowledge and arranging a technical visit to construction sites, to bring out hidden talents in the students, to bring industry-institute interaction for the benefit of students and staff. The Department also has a Research Center recognized by VTU.",
    stats: [
      { value: "2012", label: "Established" },
      { value: "60", label: "Sanctioned intake" },
      { value: "2", label: "Faculty" },
    ],
    vision:
      "To evolve into a distinct unit of International standing, for imparting quality technical education in the field of Civil Engineering.",
    mission: [
      "Civil Engineering Department, APSCE shall accomplish excellence in the field of Technical Education through Innovation, Research and Services of the society.",
    ],
    facultyNote: "Headed by Dr. Lakshminarasimhaiah N.",
    faculty: [
      {
        name: "Prof. A Muralidhar",
        designation: "Associate Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/civil/staff_photos/MuralidharaA.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/civil/profiles/AM%20Faculty_Profile_2023.pdf",
      },
      {
        name: "Prof. Paramesh G A",
        designation: "Asst. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/civil/staff_photos/ParameshGA.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/civil/profiles/Faculty%20Profile-2023_Pparamesh.pdf",
      },
    ],
    laboratories: [
      "Well Furnished, spacious Class Rooms",
      "Seminar Hall",
      "Computer Aided Design Laboratory",
      "Geotechnical Engineering Laboratory",
      "Concrete and Highway Material Laboratory",
      "Survey Laboratory",
      "Environmental Engineering Laboratory",
      "Building Material Testing Laboratory",
      "Geology Laboratory",
      "Fluid Mechanics Laboratory",
      "Software Application Laboratory",
      "Departmental Library",
      "Department Seminar Hall",
      "Faculty Rooms & HOD's cabin",
      "CCTV System for Centralized monitoring & UPS Backup",
      "R & D Centre",
    ],
    schemeAndSyllabus: [
      { label: "Syllabus Link (VTU)", href: "https://vtu.ac.in/en/b-e-scheme-syllabus/" },
    ],
    mous: [
      { label: "ELEATION & Civil Department (APSCE)", href: "https://docs.apset.co.in/eng/departments/civil/mou_elenation.pdf" },
      { label: "Indian Concrete Institute Membership (March 2020)", href: "https://docs.apset.co.in/eng/departments/civil/indian_concrete_institute.pdf" },
    ],
  },
  {
    slug: "mech",
    shortName: "Mechanical",
    name: "Mechanical Engineering",
    category: "Undergraduate Engineering",
    summary:
      "Started in 2010 with an intake of 60 (30 students in 2023-24), with a VTU-recognized Research Center.",
    description:
      "The Department of Mechanical Engineering started in the year 2010 with an intake of 60 students. Department has an intake of 30 students (2023-24). The discipline constitutes both a theoretical and practical approach with perfect management skills. The department has well-qualified faculties having vast experience in both teaching and industry. The department has library facilities with more number of journals. Many of the staff members have represented conferences, seminars & workshops at various colleges. Many of the guest lectures are held in the department to improve the methods of teaching for both students & staff. The Department also has a Research Center recognized by VTU.",
    stats: [
      { value: "2010", label: "Established" },
      { value: "30", label: "Sanctioned intake" },
      { value: "3", label: "Faculty" },
    ],
    vision:
      "To be recognized internationally for quality and research in mechanical engineering with excellence in the field of design, manufacturing, thermal science and industrial management.",
    mission: [
      "To prepare professionally competent mechanical engineers by developing analytical and research abilities, encouraging culture of continuous learning and by adopting new technologies to solve complex problems.",
    ],
    faculty: [
      {
        name: "Dr. A Hareesh",
        designation: "Head of the Department",
        photoUrl: "https://docs.apset.co.in/eng/departments/mechanical/staff_photos/dr.harish1.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/mechanical/profiles/Faculty_Profile_2022-2023(AH).pdf",
      },
      {
        name: "Dr. Sathyabodh M Raichur",
        designation: "Assistant Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/mechanical/staff_photos/sathyabodha.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/mechanical/profiles/Faculty_Profile_2022-2023(SMR).pdf",
      },
      {
        name: "Dr. Ravi Kumar R",
        designation: "Assistant Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/mechanical/staff_photos/Prof.Ravikumar-300x300.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/mechanical/profiles/Faculty_Profile_2022-2023_Ravi%20Kumar.pdf",
      },
    ],
    laboratories: [
      "CAED Lab",
      "WORK SHOP Lab",
      "WELDING MACHINE",
      "Metrology and Measurement Lab",
      "Machine Shop",
      "Computer Aided Machine Drawing Lab",
      "Metallography And Material Testing Lab",
      "Foundry And Forging Lab",
      "Fluid Mechanics & Turbo Machines Laboratory",
      "Heat & Mass Transfer Laboratory",
      "Computer Aided Modeling & Analysis Laboratory",
      "Design Laboratory",
      "CIM & Automation Laboratory",
    ],
    schemeAndSyllabus: [
      { label: "VTU B.E. Scheme & Syllabus", href: "https://vtu.ac.in/b-e-scheme-syllabus/" },
      { label: "Mechanical Syllabus PDF", href: "https://docs.apset.co.in/eng/departments/mechanical/mechanical_syllabus.pdf" },
    ],
    mous: [
      { label: "ARMATIC MOU", href: "https://docs.apset.co.in/eng/departments/mechanical/mech_mou/ARMATIC%20MOU.pdf" },
      { label: "ADDERE CREATION", href: "https://docs.apset.co.in/eng/departments/mechanical/mech_mou/ADDERE%20CREATION.pdf" },
      { label: "GTTC MOU", href: "https://docs.apset.co.in/eng/departments/mechanical/mech_mou/GTTC%20MOU.pdf" },
      { label: "TURN IP MOU", href: "https://docs.apset.co.in/eng/departments/mechanical/mech_mou/TURN%20IP%20MOU.pdf" },
      { label: "BOSCH", href: "https://docs.apset.co.in/eng/departments/mechanical/mech_mou/BOSCH.pdf" },
      { label: "EXCELR MOU", href: "https://docs.apset.co.in/eng/departments/mechanical/mech_mou/EXCELR%20MOU.pdf" },
      { label: "CAD MAXX MOU", href: "https://docs.apset.co.in/eng/departments/mechanical/mech_mou/CAD%20MAXX%20MOU.pdf" },
    ],
    researchLinks: [
      { label: "Research Paper, Seminar & Workshop Details (2022-23)", href: "https://docs.apset.co.in/eng/departments/mechanical/Reserach_Paper_Seminar_workshop_deatils_2022-23.pdf" },
      { label: "Sponsored KSCST Projects", href: "https://docs.apset.co.in/eng/departments/mechanical/sponsored%20kscst%20projects.pdf" },
    ],
  },
  {
    slug: "mba",
    shortName: "MBA",
    name: "Master of Business Administration (MBA)",
    category: "Postgraduate",
    summary:
      "Postgraduate management programme affiliated to VTU and approved by AICTE, dedicated to cultivating visionary leaders.",
    description:
      "Welcome to the heart of business excellence at APS College of Engineering. The Department of Management Studies is dedicated to cultivating visionary leaders, innovative entrepreneurs, and agile managers equipped for the modern global economy. The Master of Business Administration (MBA) programme at APS College of Engineering, under the esteemed Acharya Pathasala Educational Trust, is a premier postgraduate programme designed to develop dynamic and future-ready business leaders. Affiliated to Visvesvaraya Technological University and approved by All India Council for Technical Education, the programme ensures high academic standards and industry relevance. It integrates strong theoretical foundations with practical applications, enabling students to build strategic thinking, analytical skills, and effective decision-making abilities. The department offers a holistic learning environment with modern infrastructure, experienced faculty, and experiential learning through case studies, internships, and industry interactions. Beyond academics, the programme nurtures entrepreneurship, ethical values, and a global outlook, preparing graduates for successful careers and leadership roles in the evolving business landscape.",
    stats: [
      { value: "2024-25", label: "Established" },
      { value: "6", label: "Faculty" },
    ],
    vision:
      "To develop agile and ethical leaders equipped with creativity and excellence to navigate a dynamic world.",
    mission: [
      "To deliver industry-relevant management education through experiential and technology-enabled learning.",
      "To nurture creativity, critical thinking, and innovation for effective decision-making.",
      "To instil ethical values, leadership excellence, and social responsibility.",
      "To build agility and adaptability to thrive in a rapidly evolving business landscape.",
      "To promote research, entrepreneurship, and lifelong learning.",
    ],
    faculty: [
      {
        name: "Prof. Srilakshmi V Kittur",
        designation: "Coordinator",
        photoUrl: "https://docs.apset.co.in/eng/departments/MBA/staff_photos/SVK1.jpg",
      },
      {
        name: "Dr. Guruprasad B J",
        designation: "Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/cse/staff_photos/Guruprasad1.jpg",
      },
      {
        name: "Prof. Prasad M N S",
        designation: "Assoc. Professor",
        photoUrl: "https://docs.apset.co.in/eng/departments/MBA/staff_photos/prasadmns.jpg",
      },
      {
        name: "Prof. Shankar K",
        photoUrl: "https://docs.apset.co.in/eng/departments/MBA/staff_photos/ShankarK.jpg",
      },
      {
        name: "Prof. Darshini V",
        photoUrl: "https://docs.apset.co.in/eng/departments/MBA/staff_photos/DarshiniV.jpg",
      },
      {
        name: "Prof. Deepak",
        photoUrl: "https://docs.apset.co.in/eng/departments/MBA/staff_photos/deepak.jpg",
      },
    ],
    schemeAndSyllabus: [
      { label: "MBA Scheme", href: "https://vtu.ac.in/pdf/cbcs/pg/2024/mbascheme.pdf" },
      { label: "MBA Syllabus", href: "https://vtu.ac.in/pdf/cbcs/pg/2024/mba1syll.pdf" },
      { label: "Calendar of Events 2026-27", href: "https://docs.apset.co.in/eng/departments/MBA/Calendar_2026_27.pdf" },
    ],
  },
  {
    slug: "mca",
    shortName: "MCA",
    name: "Master of Computer Applications (MCA)",
    category: "Postgraduate",
    summary:
      "Post-graduate two-year program spread over four semesters with an intake of 60.",
    description:
      "Master of Computer Applications is a post-graduate course with an intake of 60. It is a two-year program spread over four semesters.",
    stats: [{ value: "60", label: "Sanctioned intake" }],
    faculty: [],
    facilitiesText:
      "The department has aesthetically designed, practically architectured airy classrooms and laboratories for students and staff rooms for faculty and administration efficiency with internet enabled systems. Laboratories are equipped with more than 120 computers. Faculty uses state of the art audio and visual aids to ensure better content delivery and facilitates greater student interaction. The department has a collection of around 216 titles and 05 volumes. The department has a collection of around 650 books. The department has its own library aiming to support the students and faculty by providing most relevant and required books. Our department has full potential to conduct and organize International conferences. So far department conducted International conferences such as ICIOT-2016 and CONSEG-2018, for these technical experts and well-known speakers were invited from abroad and multinational companies.",
    schemeAndSyllabus: [
      { label: "MCA Scheme", href: "https://vtu.ac.in/pdf/cbcs/pg/2024/mcascheme.pdf" },
      { label: "MCA Syllabus", href: "https://vtu.ac.in/pdf/cbcs/pg/2024/mca1syll.pdf" },
    ],
  },
  {
    slug: "basic-science",
    shortName: "Basic Science",
    name: "Basic Science & Humanities",
    category: "Sciences & Humanities",
    summary:
      "Established in 1997, delivering courses in Engineering Physics, Engineering Chemistry, and Engineering Mathematics.",
    description:
      "The Department was established in the year 1997. Department has well qualified and experienced faculty headed by Prof. D R Bharathadevi as coordinator. Department aims at providing outstanding teaching and quality training in Science and has four Ph.D. holders. Department conducts courses in Engineering Physics, Engineering Chemistry and Engineering Mathematics. Department also identifies students who need extra mentoring in the subjects and conducts remedial classes in order to help students. The department of Physics is a recognized Research Center under VTU.",
    stats: [
      { value: "1997", label: "Established" },
      { value: "12", label: "Faculty" },
    ],
    vision:
      "Department strives to be recognized for laying a strong foundation in basic sciences and prepare students to learn engineering better.",
    mission: [
      "To provide a platform to keep abreast with current development in science.",
      "Acquire abilities to evaluate problems using Mathematics.",
      "To create human resources with strong foundation in Physics, which can be applied to wide areas in Science and Technology.",
      "To awaken the young minds and discover their talents both in theory and practical Chemistry.",
    ],
    peos: [
      "To provide value based Education to the budding engineers.",
      "To encourage the students of all discipline in the academic pursuit.",
      "To provide students best human and professional values.",
    ],
    faculty: [
      {
        name: "Dr. N C Shobha",
        designation: "Associate Professor & HOD, Dept. of Physics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Dr.NCShobha.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Dr_Shobha_N_C.pdf",
      },
      {
        name: "Dr. K S Anand",
        designation: "Professor & Vice-Principal, Dept. of Mathematics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Dr.KSAnand.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Dr_ks_anand.pdf",
      },
      {
        name: "Prof. D R Bharathadevi",
        designation: "Assoc. Professor & 1st Year Coordinator, Dept. of Chemistry",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Prof.DRBharathadevi.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/DR_Bharathadevi.pdf",
      },
      {
        name: "Dr. Kumar S T",
        designation: "Professor, Dept. of Physics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Dr.KumarST.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Dr_Kumara_S_T.pdf",
      },
      {
        name: "Dr. Narsimha R Parvatikar",
        designation: "Associate Professor & TPO, Dept. of Physics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Dr.NarsimhaRParvatikar.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Faculty_profile_NRP.pdf",
      },
      {
        name: "Prof. Deepika S B",
        designation: "Assistant Professor, Dept. of Mathematics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Prof.DeepikaSB.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Faculty_Profiles_deepika.pdf",
      },
      {
        name: "Prof. Apoorva K",
        designation: "Assistant Professor, Dept. of Chemistry",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Prof.ApoorvaK.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Faculty_Profiles_apporva.pdf",
      },
      {
        name: "Prof. Sneha S A",
        designation: "Assistant Professor, Dept. of Mathematics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Prof.SnehaSA.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Faculty_Profiles%20SnehaSA.pdf",
      },
      {
        name: "Prof. Divyashree",
        designation: "Asst. Professor, Dept. of Mathematics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/Prof.Divyashree.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Faculty_Profiles_divyashree.pdf",
      },
      {
        name: "Prof. Sreedhara B D",
        designation: "Physical Education Director, Dept. of Physical Education",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/SredharaBD.jpg",
        profileUrl: "https://docs.apset.co.in/eng/departments/basic_science/profiles/Faculty%20Profile%20PED.pdf",
      },
      {
        name: "Mr. Prakash K",
        designation: "Attender, Dept. of Chemistry",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/prakash.jpg",
      },
      {
        name: "Mr. Narasimhaiah M",
        designation: "Attender, Dept. of Physics",
        photoUrl: "https://docs.apset.co.in/eng/departments/basic_science/staff_photos/narashimaiah.jpg",
      },
    ],
    schemeAndSyllabus: [
      { label: "Scheme and Syllabus (VTU)", href: "https://vtu.ac.in/b-e-scheme-syllabus/#menu07" },
    ],
    courseMaterials: [
      { label: "Applied Chemistry", href: "https://drive.google.com/file/d/1RCKyf1F2-iuQR4mZSnGl25VbL12ZEGr_/view?usp=sharing" },
      { label: "Mathematics-II", href: "https://drive.google.com/file/d/1szQ6GH_z1zo_QPBlg_AuxICFRQ1_epa6/view?usp=sharing" },
      { label: "Basic Electrical Engineering (BEEE103/203) Lectures", href: "https://youtube.com/@abrahamgeorge4615?si=0CBRuCfnN5Ik4IZH&cxqr=trKqIkYrRh0rsDCSCrul8A" },
    ],
    researchText: [
      "What is Science & Engineering? Science is the study of the physical world, while Engineering applies scientific knowledge to design processes, structures or equipment. The motive of the course is to provide students sufficient knowledge and skills that would be required to channelize their learning in a practical sense when they enter the job market.",
      "Job opportunities in Engineering: Graduates have options across engineering roles, supply chain, finance and IT, building skills in planning, analytical thinking, presentation, numeracy, computing, data analysis, logical thinking, problem solving, project management, research, teamwork and resilience.",
    ],
    researchLinks: [
      { label: "Dr. Shobha N.C. - Optical, Thermal & Statistical Parameter Study (MATLAB)", href: "http://doi.org/10.1007/s13538-019-00670-9" },
      { label: "Dr. Shobha N.C. - Orientational Order Parameter of Liquid Crystalline Nano Composites", href: "http://doi.org/10.17586/2220-8054-2019-10-3-243-254" },
      { label: "Dr. K.S. Anand - Finite-time Synchronization of Markovian Jumping Networks", href: "https://doi.org/10.1016/j.cjph.2019.09.018" },
      { label: "Dr. K.S. Anand - Synchronization of Singular Markovian Jumping Networks", href: "https://doi.org/10.1007/s10473-020-0319-y" },
      { label: "Dr. K.S. Anand - LMI Approach to Asymptotic Stability of Linear Systems", href: "https://www.eurchembull.com/uploads/paper/5a24fbd52f34239bace52a51a6946e4a.pdf" },
      { label: "K R Sridhar - Transitive Domination Polynomial of Graphs", href: "https://archives.tpnsindia.org/index.php/sipn/article/download/6849/6592" },
      { label: "K R Sridhar - Accurate Domination Polynomials of Graphs", href: "https://www.proquest.com/docview/2816739900?pq-igsite=gscholar&fromopenview=true" },
    ],
  },
  {
    slug: "coe",
    shortName: "Centre of Excellence",
    name: "Centre of Excellence",
    category: "Centres",
    summary: "Specialized laboratories including 3D Printing and VLSI.",
    stats: [{ value: "2", label: "Laboratories" }],
    faculty: [],
    laboratories: ["3D Printing Lab", "VLSI Lab"],
  },
];

export const DEPARTMENT_CATEGORIES = [
  "All",
  "Undergraduate Engineering",
  "Postgraduate",
  "Sciences & Humanities",
  "Centres",
] as const;

export function getDepartmentBySlug(slug: string): EngDepartment | undefined {
  return DEPARTMENTS.find((dept) => dept.slug === slug);
}
