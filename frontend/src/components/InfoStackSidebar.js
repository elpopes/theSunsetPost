import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import NewsletterSignup from "./NewsletterSignup";
import bwiLocalreachEn from "../assets/outreach/BWI-Localreach-En.png";
import bkoAdvisoryDesktopEn from "../assets/outreach/BKO-SunsetFund-Advisory-202612-Desktop-En.png";
import bkoAdvisoryDesktopEs from "../assets/outreach/BKO-SunsetFund-Advisory-202612-Desktop-Es.png";
import bkoAdvisoryDesktopZh from "../assets/outreach/BKO-SunsetFund-Advisory-202612-Desktop-Zh.png";
import { BWI_NOV_2026, BKO_SUNSET_PARK_FUND_ADVISORY_202612, useCampaignActive } from "../utils/adCampaigns";

import beyondCareEn from "../assets/outreach/BeyondCare-Localreach-En.png";
import beyondCareEs from "../assets/outreach/BeyondCare-Localreach-Es.png";
import beyondCareZh from "../assets/outreach/BeyondCare-Localreach-Zh.png";

import subEn from "../assets/outreach/Subscription-Localreach-En.png";
import subEs from "../assets/outreach/Subscription-Localreach-Es.png";
import subZh from "../assets/outreach/Subscription-Localreach-Zh.png";

import venmoEn from "../assets/outreach/Venmo-Localreach-En.png";
import venmoEs from "../assets/outreach/Venmo-Localreach-Es.png";
import venmoZh from "../assets/outreach/Venmo-Localreach-Zh.png";


import localReachEN from "../assets/outreach/localreach-en.svg";
import localReachES from "../assets/outreach/localreach-es.svg";
import localReachZH from "../assets/outreach/localreach-zh.svg";

import useInfoView from "../utils/useInfoView";
import { logInfoClick } from "../utils/infoEvents";

const STRIPE_SUBSCRIBE_URL = "https://buy.stripe.com/aFa4gz0G97L0f1Xgs897G00";

const VENMO_URL =
  "https://www.paypal.com/qrcodes/venmocs/27e4b8c5-829d-4347-b684-46e3983b8c4f?created=1765840714&printed=true";

const BEYOND_CARE_URL = "https://beyondcare.coop/";


const placements = [
  {
    id: BKO_SUNSET_PARK_FUND_ADVISORY_202612.id,
    byLang: {
      en: {
        image: bkoAdvisoryDesktopEn,
        alt: "Brooklyn Org Sunset Park Fund advisory council applications, deadline February 1",
        href: BKO_SUNSET_PARK_FUND_ADVISORY_202612.hrefByLang.en,
        external: true,
        width: 300,
        height: 600,
      },
      es: {
        image: bkoAdvisoryDesktopEs,
        alt: "Anuncio de Brooklyn Org para solicitar ingreso al consejo asesor del Fondo de Sunset Park, plazo 1 de febrero",
        href: BKO_SUNSET_PARK_FUND_ADVISORY_202612.hrefByLang.es,
        external: true,
        width: 300,
        height: 600,
      },
      zh: {
        image: bkoAdvisoryDesktopZh,
        alt: "Brooklyn Org 日落公园基金社区咨询委员会申请广告，2月1日截止",
        href: BKO_SUNSET_PARK_FUND_ADVISORY_202612.hrefByLang.zh,
        external: true,
        width: 300,
        height: 600,
      },
    },
  },
  {
    id: BWI_NOV_2026.id,
    // BWI explicitly declined translation: EN artwork is used by all locales
    // through the existing byLang.en fallback.
    byLang: {
      en: {
        image: bwiLocalreachEn,
        alt: "Brooklyn Workforce Innovations deckhand recruitment advertisement",
        href: BWI_NOV_2026.href,
        external: true,
        width: 300,
        height: 600,
      },
    },
  },
  {
    id: "newsletter",
    type: "component",
  },
  {
    id: "subscription",
    byLang: {
      en: {
        image: subEn,
        alt: "Subscribe to the Sunset Post",
        href: STRIPE_SUBSCRIBE_URL,
        external: true,
      },
      es: {
        image: subEs,
        alt: "Suscríbete al Sunset Post",
        href: STRIPE_SUBSCRIBE_URL,
        external: true,
      },
      zh: {
        image: subZh,
        alt: "订阅the Sunset Post",
        href: STRIPE_SUBSCRIBE_URL,
        external: true,
      },
    },
  },
  {
    id: "venmo",
    byLang: {
      en: {
        image: venmoEn,
        alt: "Support local journalism",
        href: VENMO_URL,
        external: true,
      },
      es: {
        image: venmoEs,
        alt: "¡Apoya el periodismo local!",
        href: VENMO_URL,
        external: true,
      },
      zh: {
        image: venmoZh,
        alt: "支持本地新闻！",
        href: VENMO_URL,
        external: true,
      },
    },
  },
  {
    id: "beyondcare",
    byLang: {
      en: {
        image: beyondCareEn,
        alt: "Beyond Care Childcare Cooperative",
        href: BEYOND_CARE_URL,
        external: true,
      },
      es: {
        image: beyondCareEs,
        alt: "Beyond Care Childcare Cooperative",
        href: BEYOND_CARE_URL,
        external: true,
      },
      zh: {
        image: beyondCareZh,
        alt: "Beyond Care Childcare Cooperative",
        href: BEYOND_CARE_URL,
        external: true,
      },
    },
  },
];

const outreachImageByLang = {
  en: localReachEN,
  es: localReachES,
  zh: localReachZH,
};

const shuffle = (arr) => {
  const out = [...arr];

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }

  return out;
};

const TrackedInfoTile = ({ variant, id, idx, lang, path }) => {
  const infoRef = useInfoView({
    slot: "sidebar_info_stack",
    info_id: id,
    lng: lang,
    path,
  });

  const isAboveFold = idx < 2;

  const img = (
    <img
      src={variant.image}
      alt={variant.alt}
      className="sidebar-image"
      width={variant.width || 300}
      height={variant.height || 600}
      loading={isAboveFold ? "eager" : "lazy"}
      decoding="async"
    />
  );

  return (
    <div className="info-space" ref={infoRef}>
      {variant.external ? (
        <a
          href={variant.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            logInfoClick({
              slot: "sidebar_info_stack",
              info_id: id,
              lng: lang,
              path,
              dest: variant.href,
            })
          }
        >
          {img}
        </a>
      ) : (
        <Link
          to={`/${lang}${variant.href}`}
          onClick={() =>
            logInfoClick({
              slot: "sidebar_info_stack",
              info_id: id,
              lng: lang,
              path,
              dest: `/${lang}${variant.href}`,
            })
          }
        >
          {img}
        </Link>
      )}
    </div>
  );
};

const InfoStackSidebar = ({ lang }) => {
  const { t } = useTranslation();
  const location = useLocation();

  const path = location.pathname + location.search;
  const bwiIsActive = useCampaignActive(BWI_NOV_2026);
  const bkoIsActive = useCampaignActive(BKO_SUNSET_PARK_FUND_ADVISORY_202612);

  const stablePath = useMemo(() => {
    return location.pathname.replace(/^\/(en|es|zh)(?=\/|$)/, "") || "/";
  }, [location.pathname]);

  const placementIds = useMemo(
    () =>
      placements
        .filter((p) =>
          (p.id !== BWI_NOV_2026.id || bwiIsActive) &&
          (p.id !== BKO_SUNSET_PARK_FUND_ADVISORY_202612.id || bkoIsActive)
        )
        .map((p) => p.id),
    [bwiIsActive, bkoIsActive]
  );

  const placementById = useMemo(() => {
    return Object.fromEntries(placements.map((p) => [p.id, p]));
  }, []);

  // Pick the randomized order during render so the browser never paints one
  // order and then gets a second post-paint shuffle from an effect.
  const order = useMemo(() => shuffle(placementIds), [stablePath, placementIds]);

  const outreach = outreachImageByLang[lang] || localReachEN;

  const houseRef = useInfoView({
    slot: "sidebar_info_house",
    info_id: "localreach",
    lng: lang,
    path,
  });

  return (
    <aside className="main-layout__sidebar">
      {order.map((id, idx) => {
        const placement = placementById[id];

        if (placement?.type === "component") {
          return (
            <NewsletterSignup
              key={id}
              lang={lang}
              variant="sidebar"
              slot="sidebar_info_stack"
              path={path}
            />
          );
        }

        const variant = placement?.byLang?.[lang] || placement?.byLang?.en;
        if (!variant) return null;

        return (
          <TrackedInfoTile
            key={id}
            id={id}
            idx={idx}
            variant={variant}
            lang={lang}
            path={path}
          />
        );
      })}

      <div className="info-space" ref={houseRef}>
        <Link
          to={`/${lang}/advertise/`}
          onClick={() =>
            logInfoClick({
              slot: "sidebar_info_house",
              info_id: "localreach",
              lng: lang,
              path,
              dest: `/${lang}/advertise/`,
            })
          }
        >
          <img
            src={outreach}
            alt={t("Advertise with us")}
            className="sidebar-image"
            width="300"
            height="600"
            loading="eager"
            decoding="async"
          />
        </Link>
      </div>

      <p className="info-link">
        <Link to={`/${lang}/sponsorship/`}>
          {t("Contact us to feature your message")}
        </Link>
      </p>
    </aside>
  );
};

export default InfoStackSidebar;
