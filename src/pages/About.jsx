import React from 'react';
import portrait from '../assets/images/my_pic.jpg';
import elves from '../assets/projectImages/rise_of_elves_2.jpg';
import admin from '../assets/projectImages/rise_of_elves_admin.jpg';
import fishing from '../assets/projectImages/S8.webp';
import commerce from '../assets/projectImages/E_commerce.webp';
import tesla from '../assets/projectImages/tesla_mimic.webp';
import FitTitle from '../lib/FitTitle.jsx';
import { Out } from '../lib/icons.jsx';

const email = 'jackliuwork55@gmail.com';
const github = 'https://github.com/dracarys55';
const linkedin = 'https://www.linkedin.com/in/jack-liu-2b95a0121/';
const earlier = [[elves], [admin], [fishing, '/S8_official_website'], [commerce, '/E-commerce'], [tesla, '/teslamimic']];

export default function About({ copy, resume }) {
  const { about } = copy;
  return <article className="about">
    <section className="about-hero">
      <div>
        <h1 aria-label="Jack Liu"><FitTitle as="span" text="Jack Liu" lang="en" /></h1>
        <p className="lead">{about.intro}</p>
        <p className="lead">{about.availability}</p>
        <ul className="links">
          <li><a href={`mailto:${email}`}>{email}</a></li>
          <li><a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<Out /></a></li>
          <li><a href={github} target="_blank" rel="noopener noreferrer">GitHub<Out /></a></li>
          <li><a href={resume}>{about.resume}</a></li>
        </ul>
      </div>
      <img src={portrait} alt={about.portrait} />
    </section>

    <section className="notes">
      <div className="notes-lead"><h2>{about.timeline}</h2></div>
      <div>{copy.jobs.map((job) => <div className="note" key={job.company}><h3>{job.company}</h3><p><b>{job.title}</b><br />{job.date}<br />{job.summary}</p></div>)}</div>
    </section>

    <section className="notes">
      <div className="notes-lead"><h2>{about.capabilities}</h2></div>
      <ul className="plain">{about.capabilityItems.map((item) => <li key={item}>{item}</li>)}<li>{about.educationText}</li></ul>
    </section>

    <section className="earlier">
      <h2>{copy.projects.title}</h2>
      <ul>{earlier.map(([image, source], i) => {
        const item = copy.projects.items[i];
        return <li key={item.title}><img src={image} alt="" loading="lazy" /><h3>{item.title}</h3><p>{item.description}</p>{source && <a href={github + source} target="_blank" rel="noopener noreferrer">{copy.projects.source}<Out /></a>}</li>;
      })}</ul>
    </section>
  </article>;
}
