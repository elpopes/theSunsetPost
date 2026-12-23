// Stable route and inquiry type keys, shared by the form, contact links and footer.
export const INQUIRY_PAGES = {
  advertise: { email: "ads@sunsetpost.org", interests: ["print", "website", "both", "discuss"] },
  sponsorship: { email: "sponsors@sunsetpost.org", interests: ["general", "print", "website", "both", "discuss"] },
  partnerships: { email: "partners@sunsetpost.org", interests: ["workshop", "mentorship", "content", "distribution", "other"] },
  "letters-to-the-editor": { email: "editor@sunsetpost.org", letter: true },
};

export const INQUIRY_PATHS = Object.keys(INQUIRY_PAGES);

// Published standard rate card, not the discounted neighborhood rate card.
export const PRINT_RATES = [
  [1000, 2750, 5250, 10000],
  [600, 1650, 3150, 6000],
  [350, 975, 1850, 3500],
  [200, 550, 1050, 2000],
];
export const WEBSITE_RATES = [120, 650, 1200];
