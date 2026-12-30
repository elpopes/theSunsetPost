import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { baseURL } from "../config";
import content from "../transparency.json";
import "./About.css";

export const policyPaths = ["editorial-standards", "funding"];

function useLanguage() {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || i18n.language || "en").split("-")[0];
  return Object.hasOwn(content, lang) ? lang : "en";
}

export function PolicyLinks({ current }) {
  const lang = useLanguage();
  return (
    <ul className="policy-links">
      {policyPaths.filter(path => path !== current).map(path => (
        <li key={path}><Link to={`/${lang}/${path}/`}>{content[lang][path].title}</Link></li>
      ))}
    </ul>
  );
}

const email = "editor@sunsetpost.org";

function Board({ people }) {
  const [authors, setAuthors] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${baseURL}/api/authors`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(rows => {
        if (!controller.signal.aborted && Array.isArray(rows)) setAuthors(rows);
      })
      .catch(() => {}); // Bios remain available if portraits cannot load.
    return () => controller.abort();
  }, []);

  return people.map(({ name, role, bio }) => {
    const photo = authors.find(author => author.name === name)?.image_url;
    return (
      <article className="board-profile" key={name}>
        {photo && <img src={photo} alt="" loading="lazy" onError={event => { event.currentTarget.hidden = true; }} />}
        <div>
          <h3>{name}</h3>
          <strong>{role}</strong>
          <p>{bio}</p>
        </div>
      </article>
    );
  });
}

export function Sections({ page = "about" }) {
  const lang = useLanguage();
  const copy = content[lang][page];
  const sections = page === "about" ? copy : copy.sections;
  const { hash } = useLocation();

  useEffect(() => {
    if (hash && sections.some(section => section.id === hash.slice(1))) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash, sections]);

  return sections.map(({ id, title, body, people }) => (
    <section key={id} id={id} className="policy-section">
      <h2>{title}</h2>
      {people && <Board people={people} />}
      {body.map(paragraph => {
        const [before, after] = paragraph.split(email);
        return (
          <p key={paragraph}>
            {before}{after !== undefined && <a href={`mailto:${email}`}>{email}</a>}{after}
          </p>
        );
      })}
    </section>
  ));
}

export default function Transparency({ page }) {
  const lang = useLanguage();
  const { t } = useTranslation();
  const { title, sections } = content[lang][page];
  return (
    <article className="about-page">
      <h1>{title}</h1>
      <nav aria-label={title}>
        <ul className="policy-links">
          {sections.map(section => (
            <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
          ))}
        </ul>
      </nav>
      <Sections page={page} />
      <hr />
      <Link to={`/${lang}/about/`}>{t("about")}</Link>
      <PolicyLinks current={page} />
    </article>
  );
}
