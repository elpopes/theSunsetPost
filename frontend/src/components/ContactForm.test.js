import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ContactForm from "./ContactForm";
import { PRINT_RATES, WEBSITE_RATES } from "./inquiryPages";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key, i18n: { language: "en" } }),
}));
jest.mock("../config", () => ({ baseURL: "https://example.invalid" }));

const mount = (kind) => render(
  <MemoryRouter><ContactForm kind={kind} /></MemoryRouter>
);

const fill = () => {
  fireEvent.change(screen.getByLabelText("contact_page.name_label"), { target: { value: "Reader" } });
  fireEvent.change(screen.getByLabelText("contact_page.email_label"), { target: { value: "reader@example.com" } });
  fireEvent.change(screen.getByLabelText(/contact_page.message_label|inquiry_pages.letter/), { target: { value: "Hello" } });
};

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true });
});

afterEach(() => {
  jest.restoreAllMocks();
});

test("the general contact page links to the four inquiry routes", () => {
  mount("contact");
  for (const path of ["advertise", "sponsorship", "partnerships", "letters-to-the-editor"]) {
    expect(screen.getByText(`inquiry_pages.pages.${path}.title`).getAttribute("href")).toBe(`/en/${path}/`);
  }
});

test("advertising uses the standard rate card and dedicated contact address", () => {
  const { container } = mount("advertise");
  const tables = container.querySelector(".inquiry-rate-tables");
  expect(within(tables).getByText("$10,000")).toBeTruthy();
  expect(within(tables).getByText("$1,200")).toBeTruthy();
  expect(screen.getByText("ads@sunsetpost.org").getAttribute("href")).toBe("mailto:ads@sunsetpost.org");
});

test("mobile rate cards label every approved price just as the desktop tables do", () => {
  const { container } = mount("advertise");
  const cards = [...container.querySelectorAll(".inquiry-rate-card-list .inquiry-rate-card")];
  expect(cards).toHaveLength(PRINT_RATES.length);
  cards.forEach((card, i) => {
    expect(within(card).getByText(`inquiry_pages.rates.formats.${i}`)).toBeTruthy();
    expect([...card.querySelectorAll("dt")].map(el => el.textContent))
      .toEqual(PRINT_RATES[i].map((_, j) => `inquiry_pages.rates.issues.${j}`));
    expect([...card.querySelectorAll("dd")].map(el => el.textContent))
      .toEqual(PRINT_RATES[i].map(value => "$" + value.toLocaleString("en-US")));
  });
  const digital = container.querySelector(".inquiry-rate-card-digital");
  expect([...digital.querySelectorAll("dt")].map(el => el.textContent))
    .toEqual(WEBSITE_RATES.map((_, i) => `inquiry_pages.rates.periods.${i}`));
  expect([...digital.querySelectorAll("dd")].map(el => el.textContent))
    .toEqual(WEBSITE_RATES.map(value => "$" + value.toLocaleString("en-US")));
});

test("sponsorship can request recognition in both print and website", async () => {
  mount("sponsorship");
  fill();
  fireEvent.change(screen.getByLabelText("inquiry_pages.interest"), { target: { value: "both" } });
  fireEvent.click(screen.getByRole("button", { name: "contact_page.send_button" }));
  await waitFor(() => expect(screen.getByText("contact_page.success_status")).toBeTruthy());
  const sent = JSON.parse(global.fetch.mock.calls[0][1].body);
  expect(sent.contact).toMatchObject({ inquiry_type: "sponsorship", interest: "both", email: "reader@example.com" });
});

test("letter permission is required and included in the submission", async () => {
  mount("letters-to-the-editor");
  const consent = screen.getByRole("checkbox");
  expect(consent.required).toBe(true);
  fill();
  fireEvent.click(consent);
  fireEvent.click(screen.getByRole("button", { name: "contact_page.send_button" }));
  await waitFor(() => expect(screen.getByText("contact_page.success_status")).toBeTruthy());
  expect(JSON.parse(global.fetch.mock.calls[0][1].body).contact).toMatchObject({
    inquiry_type: "letters-to-the-editor", consent: true
  });
});
