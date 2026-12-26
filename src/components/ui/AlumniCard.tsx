import React, { useState } from 'react';
import './AlumniCard.css';

interface AlumniCardProps {
  name: string;
  jobTitle: string;
  branch?: string;
  avatarUrl: string;
  coverUrl: string;
  about: string;
  placementJobTitle?: string;
  placementCompany?: string;
  referralInfo?: string;
  skills?: string[];
  contact: {
    address: string;
    phone: string;
    email: string;
  };
  socialLinks: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
}

const AlumniCard: React.FC<AlumniCardProps> = ({
  name,
  jobTitle,
  branch,
  avatarUrl,
  coverUrl,
  about,
  placementJobTitle,
  placementCompany,
  referralInfo,
  skills,
  contact,
  socialLinks
}) => {
  const [activeSection, setActiveSection] = useState('#about');

  const handleButtonClick = (section: string) => {
    setActiveSection(section);
  };

  const isSafeMediaUrl = (raw?: string) =>
    Boolean(raw && (/^(https?:\/\/|\/)/i.test(raw.trim()) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(raw.trim())));
  const safeCoverUrl = isSafeMediaUrl(coverUrl) ? coverUrl!.trim().replace(/['"()]/g, '') : '';
  const safeAvatarUrl = isSafeMediaUrl(avatarUrl) ? avatarUrl!.trim() : '';

  return (
    <div className={`alumni-card ${activeSection !== '#about' ? 'is-active' : ''}`} data-state={activeSection}>
      <div className="card-header">
        <div
          className="card-cover"
          style={safeCoverUrl ? { backgroundImage: `url("${safeCoverUrl}")` } : undefined}
        />
        <img className="card-avatar" src={safeAvatarUrl || '/college_logo.png'} alt="avatar" />
        <h1 className="card-fullname">{name}</h1>
        <div className="card-badge">
          Alumni • {branch || 'Unknown'}
        </div>
      </div>

      <div className="card-main">
        <div className={`card-section ${activeSection === '#about' ? 'is-active' : ''}`} id="about">
          <div className="card-content">
            <div className="card-subtitle">ABOUT</div>
            <p className="card-desc">{about}</p>

            {(placementJobTitle || placementCompany) && (
              <div style={{ marginTop: '16px' }}>
                <div className="card-subtitle" style={{ fontSize: '12px', marginBottom: '8px' }}>WORKING DETAILS</div>
                <p className="card-desc" style={{ fontSize: '14px', margin: '0' }}>
                  {placementJobTitle && placementCompany
                    ? `${placementJobTitle} at ${placementCompany}`
                    : placementJobTitle || placementCompany}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className={`card-section ${activeSection === '#skills' ? 'is-active' : ''}`} id="skills">
          <div className="card-content">
            <div className="card-subtitle">SKILLS</div>
            {skills && skills.length > 0 ? (
              <div className="card-skills">
                {skills.map((skill, index) => (
                  <span key={index} className="card-skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="card-desc" style={{ fontStyle: 'italic', color: '#999' }}>No skills listed</p>
            )}
          </div>
        </div>

        <div className={`card-section ${activeSection === '#contact' ? 'is-active' : ''}`} id="contact">
          <div className="card-content">
            <div className="card-subtitle">CONTACT</div>
            <div className="card-contact-wrapper">
              <div className="card-contact">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {contact.address}
              </div>
              <div className="card-contact">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <path d="M22 6l-10 7L2 6" />
                </svg>
                {contact.email}
              </div>
            </div>

            <div className="card-social" style={{ marginTop: '20px' }}>
              {socialLinks.facebook && /^https?:\/\//i.test(socialLinks.facebook.trim()) && (
                <a href={socialLinks.facebook.trim()} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15.997 3.985h2.191V.169C17.81.117 16.51 0 14.996 0c-3.159 0-5.323 1.987-5.323 5.639V9H6.187v4.266h3.486V24h4.274V13.267h3.345l.531-4.266h-3.877V6.062c.001-1.233.333-2.077 2.051-2.077z" />
                  </svg>
                </a>
              )}
              {socialLinks.twitter && /^https?:\/\//i.test(socialLinks.twitter.trim()) && (
                <a href={socialLinks.twitter.trim()} target="_blank" rel="noopener noreferrer">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                    <path d="M512 97.248c-19.04 8.352-39.328 13.888-60.48 16.576 21.76-12.992 38.368-33.408 46.176-58.016-20.288 12.096-42.688 20.64-66.56 25.408C411.872 60.704 384.416 48 354.464 48c-58.112 0-104.896 47.168-104.896 104.992 0 8.32.704 16.32 2.432 23.936-87.264-4.256-164.48-46.08-216.352-109.792-9.056 15.712-14.368 33.696-14.368 53.056 0 36.352 18.72 68.576 46.624 87.232-16.864-.32-33.408-5.216-47.424-12.928v1.152c0 51.008 36.384 93.376 84.096 103.136-8.544 2.336-17.856 3.456-27.52 3.456-6.72 0-13.504-.384-19.872-1.792 13.6 41.568 52.192 72.128 98.08 73.12-35.712 27.936-81.056 44.768-130.144 44.768-8.608 0-16.864-.384-25.12-1.44C46.496 446.88 101.6 464 161.024 464c193.152 0 298.752-160 298.752-298.688 0-4.64-.16-9.12-.384-13.568 20.832-14.784 38.336-33.248 52.608-54.496z" />
                  </svg>
                </a>
              )}
              {socialLinks.instagram && /^https?:\/\//i.test(socialLinks.instagram.trim()) && (
                <a href={socialLinks.instagram.trim()} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                    <path d="M301 256c0 24.852-20.148 45-45 45s-45-20.148-45-45 20.148-45 45-45 45 20.148 45 45zm0 0" />
                    <path d="M332 120H180c-33.086 0-60 26.914-60 60v152c0 33.086 26.914 60 60 60h152c33.086 0 60-26.914 60-60V180c0-33.086-26.914-60-60-60zm-76 211c-41.355 0-75-33.645-75-75s33.645-75 75-75 75 33.645 75 75-33.645 75-75 75zm86-146c-8.285 0-15-6.715-15-15s6.715-15 15-15 15 6.715 15 15-6.715 15-15 15zm0 0" />
                    <path d="M377 0H135C60.562 0 0 60.563 0 135v242c0 74.438 60.563 135 135 135h242c74.438 0 135-60.563 135-135V135C512 60.562 451.437 0 377 0zm45 332c0 49.625-40.375 90-90 90H180c-49.625 0-90-40.375-90-90V180c0-49.625 40.375-90 90-90h152c49.625 0 90 40.375 90 90zm0 0" />
                  </svg>
                </a>
              )}
              {socialLinks.linkedin && /^https?:\/\//i.test(socialLinks.linkedin.trim()) && (
                <a href={socialLinks.linkedin.trim()} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.994 24v-.001H24v-8.802c0-4.306-.927-7.623-5.961-7.623-2.42 0-4.044 1.328-4.707 2.587h-.07V7.976H8.489v16.023h4.97v-7.934c0-2.089.396-4.109 2.983-4.109 2.549 0 2.587 2.384 2.587 4.243V24zM.396 7.977h4.976V24H.396zM2.882 0C1.291 0 0 1.291 0 2.882s1.291 2.909 2.882 2.909 2.882-1.318 2.882-2.909A2.884 2.884 0 002.882 0z" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="card-buttons">
          <button
            data-section="#about"
            className={activeSection === '#about' ? 'is-active' : ''}
            onClick={() => handleButtonClick('#about')}
          >
            ABOUT
          </button>
          <button
            data-section="#skills"
            className={activeSection === '#skills' ? 'is-active' : ''}
            onClick={() => handleButtonClick('#skills')}
          >
            SKILLS
          </button>
          <button
            data-section="#contact"
            className={activeSection === '#contact' ? 'is-active' : ''}
            onClick={() => handleButtonClick('#contact')}
          >
            CONTACT
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlumniCard;
