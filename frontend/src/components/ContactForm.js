import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import "./ContactForm.css";
import { baseURL } from "../config";
import { INQUIRY_PAGES, INQUIRY_PATHS, PRINT_RATES, WEBSITE_RATES } from "./inquiryPages";

const EMPTY = { name: "", email: "", message: "", organization: "", interest: "", consent: false };
const dollars = (value) => "$" + value.toLocaleString("en-US");

// Small screens show each format as a labelled price card instead of
// requiring readers to pan across a four-column pricing table.
const RateCard = ({ title, prices, labels, className = "" }) => (
  <section className={`inquiry-rate-card ${className}`}>
    {title && <h3>{title}</h3>}
    <dl>
      {prices.map((price, i) => (
        <div key={i}>
          <dt>{labels[i]}</dt>
          <dd>{dollars(price)}</dd>
        </div>
      ))}
    </dl>
  </section>
);

const PlacementRates = () => {
  const { t } = useTranslation();
  const rate = (key) => t("inquiry_pages.rates." + key);
  const issueLabels = PRINT_RATES[0].map((_, i) => rate("issues." + i));
  const periodLabels = WEBSITE_RATES.map((_, i) => rate("periods." + i));
  return (
    <section className="inquiry-rates">
      <div className="inquiry-rate-tables">
        <div className="inquiry-table-scroll" tabIndex={0} aria-label={rate("print")}>
          <table>
            <caption>{rate("print")}</caption>
            <thead>
              <tr>
                <th scope="col">{rate("size")}</th>
                {issueLabels.map((label, i) => <th scope="col" key={i}>{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {PRINT_RATES.map((prices, i) => (
                <tr key={i}>
                  <th scope="row">{rate("formats." + i)}</th>
                  {prices.map((price, j) => <td key={j}>{dollars(price)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="inquiry-table-scroll" tabIndex={0} aria-label={rate("digital")}>
          <table>
            <caption>{rate("digital")}</caption>
            <thead><tr>{periodLabels.map((label, i) => <th scope="col" key={i}>{label}</th>)}</tr></thead>
            <tbody><tr>{WEBSITE_RATES.map((price) => <td key={price}>{dollars(price)}</td>)}</tr></tbody>
          </table>
        </div>
      </div>
      <div className="inquiry-rate-cards">
        <h2>{rate("print")}</h2>
        <div className="inquiry-rate-card-list">
          {PRINT_RATES.map((prices, i) => (
            <RateCard key={i} title={rate("formats." + i)} prices={prices} labels={issueLabels} />
          ))}
        </div>
        <h2>{rate("digital")}</h2>
        <RateCard className="inquiry-rate-card-digital" prices={WEBSITE_RATES} labels={periodLabels} />
      </div>
      <p>{rate("package")}</p>
      <p><strong>{rate("discount")}</strong></p>
    </section>
  );
};

const InquiryLinks = ({ kind }) => {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const candidate = lang || (i18n.language || "en").slice(0, 2);
  const language = ["en", "es", "zh"].includes(candidate) ? candidate : "en";
  const paths = INQUIRY_PATHS.filter((path) => path !== kind);
  return (
    <nav className="inquiry-links" aria-label={t("inquiry_pages.directory")}>
      <h2>{t("inquiry_pages.directory")}</h2>
      <ul>
        {paths.map((path) => (
          <li key={path}><Link to={`/${language}/${path}/`}>{t(`inquiry_pages.pages.${path}.title`)}</Link></li>
        ))}
        {kind !== "contact" && <li><Link to={`/${language}/contact/`}>{t("contact")}</Link></li>}
      </ul>
    </nav>
  );
};

// One form implementation protects the legacy general-contact flow while
// allowing topic-specific context and only the fields each inquiry needs.
const InquiryForm = ({ kind, page }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(EMPTY);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const scoped = (key) => t(`inquiry_pages.pages.${kind}.${key}`);
  const common = (key) => t(`contact_page.${key}`);

  const handleChange = ({ target }) => {
    const { name, value, checked, type } = target;
    setFormData((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus("sending_status");
    try {
      const { name, email, message, organization, interest, consent } = formData;
      const contact = { name: name.trim(), email: email.trim(), message: message.trim() };
      if (kind !== "contact") contact.inquiry_type = kind;
      if (page?.interests) Object.assign(contact, { organization: organization.trim(), interest });
      if (page?.letter) contact.consent = consent;
      const response = await fetch(`${baseURL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact }),
      });
      if (!response.ok) {
        setStatus("error_status");
        return;
      }
      setFormData(EMPTY);
      setStatus("success_status");
    } catch (_error) {
      setStatus("error_status");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <label htmlFor="name">{common("name_label")}</label>
      <input type="text" name="name" id="name" autoComplete="name" maxLength={160}
        placeholder={common("name_placeholder")} value={formData.name} onChange={handleChange} required />
      <label htmlFor="email">{common("email_label")}</label>
      <input type="email" name="email" id="email" autoComplete="email" maxLength={254}
        placeholder={common("email_placeholder")} value={formData.email} onChange={handleChange} required />
      {page?.interests && (
        <>
          <label htmlFor="organization">{t("inquiry_pages.org")}</label>
          <input type="text" name="organization" id="organization" autoComplete="organization" maxLength={200}
            value={formData.organization} onChange={handleChange} />
          <label htmlFor="interest">{t("inquiry_pages.interest")}</label>
          <select name="interest" id="interest" value={formData.interest} onChange={handleChange} required>
            <option value="">{t("inquiry_pages.choose")}</option>
            {page.interests.map((value) => <option key={value} value={value}>{scoped("options." + value)}</option>)}
          </select>
        </>
      )}
      <label htmlFor="message">{page?.letter ? t("inquiry_pages.letter") : common("message_label")}</label>
      <textarea name="message" id="message" rows={page?.letter ? 10 : 5} maxLength={15000}
        placeholder={page ? scoped("message") : common("message_placeholder")}
        value={formData.message} onChange={handleChange} required />
      {page?.letter && (
        <>
          <label className="inquiry-consent">
            <input type="checkbox" name="consent" checked={formData.consent} onChange={handleChange} required />
            <span>{t("inquiry_pages.consent")}</span>
          </label>
          <p className="inquiry-private">{t("inquiry_pages.private")}</p>
        </>
      )}
      <button type="submit" disabled={sending}>{sending ? common("sending_status") : common("send_button")}</button>
      <p className={`status-message ${status === "error_status" ? "status-error" : ""}`} role="status" aria-live="polite">
        {status ? common(status) : ""}
      </p>
    </form>
  );
};

const ContactForm = ({ kind = "contact" }) => {
  const { t } = useTranslation();
  const page = INQUIRY_PAGES[kind];
  const scoped = (key) => t(`inquiry_pages.pages.${kind}.${key}`);
  return (
    <div className={`contact-form-container ${page ? "inquiry-page" : ""}`}>
      <h1>{page ? scoped("title") : t("contact_page.title")}</h1>
      {page ? (
        <>
          <p className="welcome-text">{scoped("intro")}</p>
          <p className="inquiry-context">{scoped("context")}</p>
          {kind === "advertise" && <PlacementRates />}
          <p className="inquiry-direct">{t("inquiry_pages.direct")}{" "}<a href={`mailto:${page.email}`}>{page.email}</a>.</p>
          {kind === "advertise" && <p>{t("inquiry_pages.rates.phone")}: <a href="tel:+13477952025">347-795-2025</a></p>}
        </>
      ) : (
        <>
          <p className="welcome-text">{t("contact_page.welcome_text")}</p>
          <p className="recruitment-text">{t("contact_page.recruitment_text")}</p>
        </>
      )}
      {!page && <InquiryLinks kind={kind} />}
      <InquiryForm key={kind} kind={kind} page={page} />
      {page && <InquiryLinks kind={kind} />}
    </div>
  );
};

export default ContactForm;
