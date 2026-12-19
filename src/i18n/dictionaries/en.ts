import { bijaklokaEnDictionary } from "@/i18n/dictionaries/bijakloka-en";
import type { SiteDictionary } from "@/i18n/types";

export const enDictionary = {
  meta: {
    home: {
      title: "Khai Space — Web Applications, AI Workflows & Prototypes",
      description:
        "Independent digital studio in Malaysia building practical web applications, AI workflows, and digital prototypes.",
    },
    about: {
      title: "About | Khai Space",
      description:
        "How Khai Space works — focused software engineering, structured AI workflows, and practical prototyping from Malaysia.",
    },
    startProject: {
      title: "Start a Project | Khai Space",
      description:
        "Start a conversation with Khai Space via WhatsApp or email about your web app, AI workflow, or prototype.",
    },
    notFound: {
      title: "Page Not Found | Khai Space",
      description:
        "The page you are looking for may have moved or is not part of the current site.",
    },
    bijaklokaPrivacy: {
      title: "BijakLoka Privacy Policy | Khai Space",
      description:
        "PDPA Malaysia and Google Play Families privacy policy for the BijakLoka bilingual educational app operated by MK VENTURE MAKER SOLUTION.",
    },
    bijaklokaDeleteAccount: {
      title: "Delete BijakLoka Account & Data | Khai Space",
      description:
        "Instructions and parent verification request form to permanently delete your BijakLoka account and all associated child learning data.",
    },
  },
  common: {
    skipToContent: "Skip to main content",
    brandName: "Khai Space",
    brandWordmark: "khai space.",
    languageSwitcherLabel: "Switch language",
    switchToLocaleLabel: {
      en: "Switch language to English",
      ms: "Switch language to Bahasa Melayu",
    },
    switchLocaleAnnouncement: "Language changed to English",
    notFound: {
      code: "404",
      title: "Page not found.",
      description:
        "The page you are looking for may have moved or is not part of the current site.",
      backHomeCta: "Back to Home",
    },
    error: {
      eyebrow: "Error",
      title: "Something went wrong.",
      description:
        "An unexpected error occurred while displaying this page. You can try again or return home.",
      retryCta: "Try again",
      backHomeCta: "Back to Home",
    },
  },
  nav: {
    primaryAriaLabel: "Primary navigation",
    links: {
      about: "About",
    },
    ctaLabel: "Start a Project",
    ctaShortLabel: "Start",
  },
  footer: {
    disciplines: "Web · AI · Prototypes",
    domainLabel: "khaispace.com",
  },
  home: {
    eyebrow: "Khai Space · Malaysia",
    headline: "Practical web apps, AI workflows, and digital prototypes.",
    subheadline:
      "An independent digital studio turning real operational problems into clear, reliable software — starting simple and built to last.",
    primaryCta: "Start a Project",
    secondaryCta: "About the Studio",
    whatsappPopup: {
      launcherLabel: "WhatsApp",
      launcherAriaLabel: "WhatsApp — Open quick contact",
      closeAriaLabel: "Close WhatsApp popup",
      title: "Chat on WhatsApp",
      description: "Message us directly or scan the QR code below.",
      qrAlt: "WhatsApp QR code for Khai Space (+60 18-760 4289)",
      openWhatsAppCta: "Open WhatsApp",
      briefLinkLabel: "Or start with a project brief",
    },
  },
  about: {
    eyebrow: "About",
    headline: "Built for clarity, usefulness, and longevity.",
    lead: "Khai Space is an independent digital studio based in Malaysia. We help businesses and builders turn early ideas or messy workflows into focused, maintainable digital tools.",
    capabilitiesTitle: "What We Build",
    capabilities: [
      {
        title: "Web Applications",
        summary:
          "Operational dashboards, internal portals, and fast websites built with modern TypeScript and React.",
      },
      {
        title: "AI & Workflow Automation",
        summary:
          "Structured inquiry triage, document handling, and practical integrations with clear human oversight.",
      },
      {
        title: "Prototypes & Connected Systems",
        summary:
          "Testable MVPs, sensor telemetry interfaces, and physical-digital hardware experiments.",
      },
    ],
    principlesTitle: "How We Work",
    principles: [
      {
        number: "01",
        title: "Direct collaboration",
        description:
          "You speak directly with the engineer designing and building your system — no account layers or lost context.",
      },
      {
        number: "02",
        title: "Right-sized scope",
        description:
          "We recommend the simplest reliable approach for your stage. If a smaller step makes more sense, we say so up front.",
      },
      {
        number: "03",
        title: "Clean handover",
        description:
          "Systems are built to stay readable, fast on mobile and desktop, and straightforward to maintain after launch.",
      },
    ],
    ctaPrompt: "Have a specific workflow or idea in mind?",
    ctaButton: "Start a Project",
  },
  startProject: {
    eyebrow: "Start a Project",
    headline: "Tell us what you need to build.",
    lead: "Choose a category and write a short note to open a pre-filled WhatsApp chat, or reach us directly by email.",
    workTypeLabel: "1. Type of work",
    workTypes: {
      "web-app": { label: "Web Application" },
      "ai-automation": { label: "AI & Automation" },
      website: { label: "Website" },
      "prototype-iot": { label: "Prototype / IoT" },
      "not-sure": { label: "Not Sure Yet" },
    },
    nameLabel: "2. Your name (optional)",
    namePlaceholder: "e.g. Aina, or company name",
    messageLabel: "3. Short note on the problem or goal",
    messagePlaceholder:
      "Briefly describe what you are trying to solve, automate, or build.",
    openWhatsAppCta: "Continue to WhatsApp",
    copyMessageCta: "Copy message",
    copiedFeedback: "Copied",
    privacyNote:
      "Opens WhatsApp with your note pre-filled. Nothing is submitted or stored on this site.",
    directChannelsTitle: "Direct Channels",
    whatsappChannel: {
      label: "WhatsApp",
      ctaLabel: "Open chat",
      qrSummary: "Scan WhatsApp QR",
      qrAlt: "WhatsApp QR code for Khai Space (+60 18-760 4289)",
    },
    emailChannel: {
      label: "Email",
    },
    locationChannel: {
      label: "Based in",
    },
    whatsappTemplate: {
      greeting: "Hi Khai Space,",
      workTypePrefix: "Type of work:",
      namePrefix: "Name:",
      notePrefix: "Note:",
      emptyNoteFallback:
        "I would like to discuss a project with Khai Space.",
    },
  },
  bijakloka: bijaklokaEnDictionary,
} as const satisfies SiteDictionary;
