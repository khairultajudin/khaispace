export type RouteKey = "home" | "about" | "startProject" | "notFound";

export type WorkTypeId =
  | "web-app"
  | "ai-automation"
  | "website"
  | "prototype-iot"
  | "not-sure";

export type PageMetaCopy = {
  title: string;
  description: string;
};

export type SiteDictionary = {
  meta: Record<RouteKey, PageMetaCopy>;
  common: {
    skipToContent: string;
    brandName: string;
    brandWordmark: string;
    languageSwitcherLabel: string;
    switchToLocaleLabel: Record<"en" | "ms", string>;
    switchLocaleAnnouncement: string;
    notFound: {
      code: string;
      title: string;
      description: string;
      backHomeCta: string;
    };
    error: {
      eyebrow: string;
      title: string;
      description: string;
      retryCta: string;
      backHomeCta: string;
    };
  };
  nav: {
    primaryAriaLabel: string;
    links: {
      about: string;
    };
    ctaLabel: string;
    ctaShortLabel: string;
  };
  footer: {
    disciplines: string;
    domainLabel: string;
  };
  home: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    whatsappPopup: {
      launcherLabel: string;
      launcherAriaLabel: string;
      closeAriaLabel: string;
      title: string;
      description: string;
      qrAlt: string;
      openWhatsAppCta: string;
      briefLinkLabel: string;
    };
  };
  about: {
    eyebrow: string;
    headline: string;
    lead: string;
    capabilitiesTitle: string;
    capabilities: readonly {
      title: string;
      summary: string;
    }[];
    principlesTitle: string;
    principles: readonly {
      number: string;
      title: string;
      description: string;
    }[];
    ctaPrompt: string;
    ctaButton: string;
  };
  startProject: {
    eyebrow: string;
    headline: string;
    lead: string;
    workTypeLabel: string;
    workTypes: Record<
      WorkTypeId,
      {
        label: string;
      }
    >;
    nameLabel: string;
    namePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    openWhatsAppCta: string;
    copyMessageCta: string;
    copiedFeedback: string;
    privacyNote: string;
    directChannelsTitle: string;
    whatsappChannel: {
      label: string;
      ctaLabel: string;
      qrSummary: string;
      qrAlt: string;
    };
    emailChannel: {
      label: string;
    };
    locationChannel: {
      label: string;
    };
    whatsappTemplate: {
      greeting: string;
      workTypePrefix: string;
      namePrefix: string;
      notePrefix: string;
      emptyNoteFallback: string;
    };
  };
};
