import { useEffect } from 'react';
import { portfolio } from './data/portfolio';
import { mountExperience } from './scripts/experience';

const project = portfolio.projects[0];

export default function App() {
  // Keep animation frames out of React state; the controller restores all DOM
  // ownership before cleanup, including the projected hero surface.
  useEffect(() => mountExperience(), []);
  return <>
    <a className="skip-link" href="#work">Skip to projects</a>
    <header className="nav-wrap">
      <nav className="nav-glass" aria-label="Main navigation">
        <a className="wordmark" href="#top" data-home="" aria-label="Akashjeet Dutta, home">ad<span>.</span></a>
        <div className="nav-links"><a href="#certificates">Journey</a><a href="#work">Work</a><a href="#about">Stack</a></div>
        <button className="effects-toggle" id="effects-toggle" type="button" aria-pressed="true" aria-label="Turn off 3D effects" hidden>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m10 2 2.1 5.9L18 10l-5.9 2.1L10 18l-2.1-5.9L2 10l5.9-2.1L10 2Z" stroke="currentColor" strokeWidth="1.2"/></svg>
          <span>3D on</span>
        </button>
      </nav>
    </header>
    <main>
      <section className="intro" id="top" aria-label="Enter my workspace">
        <div className="intro-stage">
          <div className="stage-atmosphere" aria-hidden="true"></div>
          <div className="hero-copy">
            <p className="eyebrow"><span className="little-star">✳</span> A DEVELOPER’S WORKSPACE</p>
            <p className="desk-heading">Every idea starts <span>somewhere.</span></p>
            <p className="hero-line">This is my little corner of the internet.</p>
            <a className="text-link hero-link" href="#hero">Step inside <span aria-hidden="true">↘</span></a>
          </div>
          <div id="laptop-scene" className="laptop-scene" aria-hidden="true"></div>
          <p className="render-note" id="render-note" hidden>Showing the lightweight view.</p>
        </div>
      </section>
      <section className="profile-hero section-shell" id="hero" aria-labelledby="hero-title">
        <div className="hero-surface">
        <p className="eyebrow"><span className="little-star">✳</span> {portfolio.role}</p>
        <h1 id="hero-title">Akashjeet <span>Dutta.</span></h1>
        <p className="profile-tagline">{portfolio.tagline.split(/(?<=\.) /).map(sentence => <span key={sentence}>{sentence} </span>)}</p>
        <p className="profile-intro">{portfolio.introduction}</p>
        <div className="hero-actions">
          <a href="#work" className="hero-action hero-action-primary">Explore my work <span aria-hidden="true">↘</span></a>
          <a href={portfolio.github} className="hero-action hero-action-secondary" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          <a href={portfolio.linkedin} className="hero-action hero-action-secondary" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
        </div>
      </section>
      <section className="certificates-section section-shell" id="certificates" aria-labelledby="certificates-title">
        <div className="section-heading"><div><p className="eyebrow"><span className="section-number">01</span> MILESTONES</p><h2 id="certificates-title">Proof of the<br /><span>hours put in.</span></h2></div><p className="section-aside">The first of many.<br />A collection that grows with me.</p></div>
        <div className="certificate-grid">
          {portfolio.certificates.map(certificate => <article key={certificate.id} className="certificate-card" data-tilt="">
            <div className="certificate-sheen" aria-hidden="true"></div>
            <div className="certificate-top"><span className="eyebrow">{certificate.status}</span><span className="certificate-icon" aria-hidden="true">↗</span></div>
            <div className="certificate-mark">{certificate.mark}</div>
            <h3>{certificate.title}</h3>
            <p>{certificate.description}</p>
            <div className="certificate-bottom"><span>{portfolio.name}</span>{certificate.file ? <a className="certificate-file" href={certificate.file} target="_blank" rel="noopener noreferrer">View certificate ↗</a> : <span className="pending-label">Certificate file coming soon</span>}{certificate.verifyUrl && <a className="certificate-file" href={certificate.verifyUrl} target="_blank" rel="noopener noreferrer">Verify ↗</a>}</div>
          </article>)}

        </div>
      </section>
      <section className="work-section section-shell" id="work" aria-labelledby="work-title">
        <div className="section-heading"><div><p className="eyebrow"><span className="section-number">02</span> SELECTED WORK</p><h2 id="work-title">Built out of<br /><span>curiosity.</span></h2></div><p className="section-aside">Learning by making.<br />One project at a time.</p></div>
        <article className="project-card" id="blindspot">
          <div className="project-art" aria-label="Original concept illustration for BlindSpot, not an application screenshot" role="img">
            <div className="art-topline"><span>BLINDSPOT</span><span>HUMAN PERSPECTIVES. MACHINE INTELLIGENCE.</span></div>
            <div className="sight-orbit orbit-one"></div><div className="sight-orbit orbit-two"></div><div className="sight-orbit orbit-three"></div>
            <div className="sight-line line-one"></div><div className="sight-line line-two"></div>
            <div className="lens"><div className="lens-inner"><div className="lens-pupil"></div></div></div>
            <span className="lens-node node-one"></span><span className="lens-node node-two"></span><span className="lens-node node-three"></span>
            <div className="art-bottomline"><span className="art-label">A DIFFERENT POINT OF VIEW</span><span className="art-caption">CONCEPT ILLUSTRATION</span></div>
          </div>
          <div className="project-copy"><p className="eyebrow accent">{project.category}</p><div className="project-title-row"><h3>{project.title}</h3><span className="project-number">001</span></div><p className="project-description">{project.description}</p><ul className="tags" aria-label="Project themes">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul><button className="project-open" data-project-open="" type="button">Inside the project <span aria-hidden="true">↗</span></button></div>
        </article>
        <article className="next-project"><span className="plus-symbol" aria-hidden="true">⌘</span><div><h3>CS50P final project</h3><p>My first step from learning Python to building with it.</p></div><span>WALKTHROUGH COMING SOON</span></article>
      </section>
      <section className="about-section section-shell" id="about" aria-labelledby="about-title">
        <div className="about-intro"><p className="eyebrow"><span className="section-number">03</span> THE TOOLKIT</p><h2 id="about-title">Just getting started.<br /><span>Already building.</span></h2><p>I’m Akashjeet, a first-year student exploring software, AI, and accessibility. {portfolio.introduction}</p></div>
        <div className="toolkit"><p className="eyebrow">IN MY TOOLKIT</p><ul>{portfolio.tools.map((tool, i) => <li key={tool}><span className="tool-symbol" aria-hidden="true">{['Py', 'Pg', 'S↗', 'AS'][i]}</span><span>{tool}</span><span className="tool-plus" aria-hidden="true">+</span></li>)}</ul><p className="toolkit-note">Always room for something new.</p></div>
      </section>
      <footer className="footer section-shell"><div><a className="wordmark" href="#top" data-home="" aria-label="Akashjeet Dutta, home">ad<span>.</span></a><p>Built with curiosity. Made to grow.</p></div><a className="contact-email" href={`mailto:${portfolio.email}`}>{portfolio.email}<span aria-hidden="true"> ↗</span></a><span className="local-label">{portfolio.name} <a href="/models/CREDITS.txt" target="_blank" rel="noopener noreferrer" aria-label="Asset attributions" title="Asset attributions" style={{display:'inline-grid',placeItems:'center',minWidth:44,minHeight:44,fontSize:16}}>ⓘ</a></span></footer>
    </main>
    <dialog id="project-dialog" aria-labelledby="dialog-title">
      <div className="dialog-top"><span className="eyebrow">PROJECT / 001</span><button id="dialog-close" type="button" aria-label="Close project details">×</button></div><p className="eyebrow accent">{project.category}</p><h2 id="dialog-title">{project.title}</h2><p className="dialog-description">{project.description}</p><div className="dialog-detail"><h3>The idea</h3><p>{project.details}</p></div><div className="dialog-next"><span className="small-dot"></span><p>{project.next}</p></div><p className="dialog-footnote">This is a local portfolio preview. Project links and the full case study are still to be added.</p>
    </dialog>
    </>;
}
