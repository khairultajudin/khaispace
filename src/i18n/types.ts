export type RouteKey =
  | "home"
  | "about"
  | "startProject"
  | "notFound"
  | "bijaklokaPrivacy"
  | "bijaklokaDeleteAccount";

export type BijaklokaDictionary = {
  privacy: {
    eyebrow: string;
    headline: string;
    lead: string;
    metaLabels: {
      effectiveDate: string;
      policyVersion: string;
      operator: string;
      address: string;
      supportEmail: string;
      dpo: string;
    };
    metaValues: {
      effectiveDate: string;
      policyVersion: string;
      operator: string;
      address: string;
      supportEmail: string;
      dpo: string;
    };
    deleteQuickLinkPrompt: string;
    deleteQuickLinkLabel: string;
    sections: {
      intro: {
        number: string;
        title: string;
        paragraphs: readonly string[];
      };
      childrenConsent: {
        number: string;
        title: string;
        lead: string;
        items: readonly {
          label: string;
          detail: string;
        }[];
      };
      dataCollected: {
        number: string;
        title: string;
        collectedTitle: string;
        collectedItems: readonly {
          label: string;
          detail: string;
        }[];
        neverCollectedTitle: string;
        neverCollectedLead: string;
        neverCollectedItems: readonly string[];
      };
      purposes: {
        number: string;
        title: string;
        lead: string;
        items: readonly string[];
      };
      processors: {
        number: string;
        title: string;
        lead: string;
        tableHeaders: {
          processor: string;
          region: string;
          purpose: string;
        };
        rows: readonly {
          processor: string;
          region: string;
          purpose: string;
        }[];
        crossBorderNote: string;
      };
      security: {
        number: string;
        title: string;
        items: readonly string[];
      };
      retentionRights: {
        number: string;
        title: string;
        lead: string;
        rightsLead: string;
        rights: readonly {
          label: string;
          detail: string;
        }[];
      };
      deletion: {
        number: string;
        title: string;
        inAppLabel: string;
        inAppDetail: string;
        webLabel: string;
        webDetail: string;
        webCtaLabel: string;
        erasureSummary: string;
        statutoryNote: string;
      };
      updates: {
        number: string;
        title: string;
        body: string;
      };
      contact: {
        number: string;
        title: string;
        lead: string;
        operatorLabel: string;
        emailLabel: string;
        dpoLabel: string;
        addressLabel: string;
      };
    };
  };
  deleteAccount: {
    eyebrow: string;
    headline: string;
    lead: string;
    privacyLinkLabel: string;
    playWarning: {
      title: string;
      body: string;
      steps: string;
    };
    optionA: {
      eyebrow: string;
      title: string;
      steps: readonly string[];
    };
    optionB: {
      eyebrow: string;
      title: string;
      lead: string;
      stepLabels: {
        step1: string;
        step2: string;
        step3: string;
      };
      guestTrialNote: string;
      deletionScopeTitle: string;
      deletionScopeLead: string;
      deletionScopeItems: readonly string[];
      statutoryRetentionNote: string;
      fallback: {
        badge: string;
        title: string;
        body: string;
        emailCta: string;
        copyCta: string;
        copiedFeedback: string;
        subjectLabel: string;
        subjectValue: string;
        toLabel: string;
        instructionNote: string;
      };
      form: {
        emailLabel: string;
        emailPlaceholder: string;
        emailHelper: string;
        sendOtpButton: string;
        sendingOtpButton: string;
        otpSentNotice: string;
        otpLabel: string;
        otpPlaceholder: string;
        verifyOtpButton: string;
        verifyingOtpButton: string;
        changeEmailButton: string;
        resendOtpButton: string;
        verifiedBannerPrefix: string;
        confirmLabel: string;
        confirmPlaceholder: string;
        deleteButton: string;
        deletingButton: string;
        cancelButton: string;
        doneTitle: string;
        doneBody: string;
        errors: {
          invalidEmail: string;
          rateLimited: string;
          invalidOtp: string;
          deleteFailed: string;
          networkError: string;
        };
      };
      alternativeSupport: {
        title: string;
        body: string;
        emailLinkLabel: string;
      };
    };
  };
};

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
  bijakloka: BijaklokaDictionary;
};
