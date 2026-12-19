import type { BijaklokaDictionary } from "@/i18n/types";
import { BIJAKLOKA_COMPLIANCE } from "@/lib/bijakloka-compliance";

export const bijaklokaEnDictionary = {
  privacy: {
    eyebrow: "BijakLoka · Compliance",
    headline: "BijakLoka Privacy Policy",
    lead: "How MK VENTURE MAKER SOLUTION collects, uses, stores, transfers, and protects personal data for the BijakLoka mobile application and its companion web pages.",
    metaLabels: {
      effectiveDate: "Effective Date",
      policyVersion: "Policy Version",
      operator: "Data Controller / Operator",
      address: "Mailing Address",
      supportEmail: "Privacy & Support Email",
      dpo: "Data Protection Officer (DPO)",
    },
    metaValues: {
      effectiveDate: BIJAKLOKA_COMPLIANCE.effectiveDate.en,
      policyVersion: BIJAKLOKA_COMPLIANCE.policyVersion,
      operator: `${BIJAKLOKA_COMPLIANCE.operatorName} (SSM Registration No.: ${BIJAKLOKA_COMPLIANCE.ssmNumber}, ${BIJAKLOKA_COMPLIANCE.businessType.en})`,
      address: BIJAKLOKA_COMPLIANCE.address,
      supportEmail: BIJAKLOKA_COMPLIANCE.supportEmail,
      dpo: BIJAKLOKA_COMPLIANCE.dpoContact.en,
    },
    deleteQuickLinkPrompt: "Need to permanently delete an account or child learning data?",
    deleteQuickLinkLabel: "Go to Account & Data Deletion",
    sections: {
      intro: {
        number: "01",
        title: "Introduction",
        paragraphs: [
          `This Privacy Policy explains how ${BIJAKLOKA_COMPLIANCE.operatorName} ("we", "us") collects, uses, stores, transfers, and protects personal data when you and your child use the BijakLoka mobile application (launching first on Android via Google Play Store, with iOS in a subsequent phase) and its companion web pages.`,
          "This policy is designed to comply with Malaysia's Personal Data Protection Act 2010 (Act 709) as amended by the Personal Data Protection (Amendment) Act 2024, the Personal Data Protection Regulations 2013, and the Google Play Families Policy (as well as applicable app store children's guidelines).",
        ],
      },
      childrenConsent: {
        number: "02",
        title: "Children's App & Verifiable Parental Consent (Under 18 Years)",
        lead: "BijakLoka is a bilingual educational app (Bahasa Melayu & English DLP) built for Malaysian primary school students (pilot focus: Year 4, ages ~9–12).",
        items: [
          {
            label: "Regulation 3(3), PDPA Regulations 2013",
            detail:
              "We do not knowingly collect or process personal data of individuals under 18 years of age online without verifiable consent from a parent or legal guardian.",
          },
          {
            label: "Local Guest Trial (No Account)",
            detail:
              "Students can practice core quizzes locally on-device without registering an account and with zero data transmitted to our servers.",
          },
          {
            label: "Parent-Owned Accounts & Parental Gate",
            detail:
              "Cloud account registration, cross-device progress sync, Pro offline pack downloads, and subscription purchases are accessible strictly to parents or guardians behind a randomized cognitive Parental Gate and 6-digit Email OTP sign-in (with no social sign-in providers).",
          },
        ],
      },
      dataCollected: {
        number: "03",
        title: "Minimal Data We Collect vs. Data We NEVER Collect",
        collectedTitle:
          "3.1 Data We Collect (Only After Parental Registration & Consent)",
        collectedItems: [
          {
            label: "Parent Account Information",
            detail:
              "Parent email address (used solely for 6-digit Email OTP login and account management), random UUID user identifier, privacy consent version and timestamp, and preferred language (BM or EN).",
          },
          {
            label: "Child Learning Profile (Non-Identifying)",
            detail:
              "Nickname or alias (max 24 characters), pre-built character avatar selection (Kiko), school year level (e.g., Year 4), quiz attempt history, topic mastery scores mapped to curriculum standards (SK/SP), Loka Bijak mini-world progress, and interactive video cue interactions.",
          },
          {
            label: "Subscription Status (if subscribed to BijakLoka Pro)",
            detail:
              "Anonymous account UUID (appUserID), active subscription tier, renewal status, and expiry timestamps verified through Google Play Billing (or Apple In-App Purchase on iOS) via RevenueCat. Payments are handled entirely by the app store; we never receive or store credit card or banking details.",
          },
        ],
        neverCollectedTitle: "3.2 Data We NEVER Collect",
        neverCollectedLead:
          "We enforce strict data minimization for children's safety:",
        neverCollectedItems: [
          "We DO NOT collect a child's legal full name, MyKid/IC number, child email address, child phone number, school name, face photos, voice recordings, precise GPS location, or device contact lists.",
          "We display NO third-party advertisements and include NO third-party ad SDKs or cross-app behavioral tracking SDKs.",
          "We technically block Android advertising identifiers (AD_ID permission removed) and do not collect device advertising IDs.",
          "There is no user-to-user chat, no public leaderboards, and no user-generated content sharing between children.",
        ],
      },
      purposes: {
        number: "04",
        title: "Purposes of Processing",
        lead: "We process the limited data above solely to:",
        items: [
          "Authenticate parent accounts via 6-digit Email OTP and log verifiable PDPA parental consent;",
          "Store and synchronize learning progress and Loka Bijak mini-world unlocks when cloud backup is enabled by a parent;",
          "Generate curriculum-aligned (SK/SP) mastery reports inside the Parent Zone;",
          "Verify BijakLoka Pro entitlements (including offline learning pack access);",
          "Provide technical and customer support when initiated by a parent.",
        ],
      },
      processors: {
        number: "05",
        title: "Third-Party Data Processors & Cross-Border Transfers",
        lead: "We never sell, rent, or trade your or your child's personal data. To run core app features, we engage strictly scoped data processors bound by data security obligations under the PDPA (Amendment) 2024:",
        tableHeaders: {
          processor: "Data Processor",
          region: "Server / Processing Region",
          purpose: "Strictly Scoped Purpose",
        },
        rows: [
          {
            processor: "Supabase",
            region: "Singapore (ap-southeast-1)",
            purpose:
              "Parent Email OTP authentication, learning & mini-world progress database, and JSON export / account deletion endpoints.",
          },
          {
            processor: "Cloudflare R2 & CDN",
            region: "Global content delivery edge",
            purpose:
              "Static delivery of curriculum packs, audio, .riv animations, and educational videos (zero student personal data).",
          },
          {
            processor:
              "RevenueCat & Google Play Billing (and Apple App Store for future iOS)",
            region: "United States / App Store infrastructure",
            purpose:
              "Subscription entitlement verification using an anonymous UUID only (no parent email or child nickname is sent to RevenueCat).",
          },
        ],
        crossBorderNote:
          "By registering a parent account, you acknowledge and consent to the limited transfer of data to cloud infrastructure outside Malaysia (such as Singapore and the United States for subscription verification) protected by encryption and equivalent contractual safeguards under Section 129 of Act 709.",
      },
      security: {
        number: "06",
        title: "Data Security & Breach Notification",
        items: [
          "All network traffic is encrypted in transit via TLS/HTTPS.",
          "Authentication tokens are stored in hardware-backed encrypted device storage (Android Keystore / iOS Keychain), and server tables are protected by PostgreSQL Row-Level Security (RLS).",
          "In accordance with the PDPA (Amendment) 2024, if a personal data breach occurs that causes or is likely to cause significant harm, we will notify Malaysia's Personal Data Protection Commissioner (JPDP) within 72 hours of becoming aware of the breach and notify affected parents or guardians without undue delay in line with JPDP guidelines.",
        ],
      },
      retentionRights: {
        number: "07",
        title: "Data Retention & Your Rights (Including Data Portability)",
        lead: "Parent account and child learning records are retained only while the account remains active. If you only use the local Guest Trial, uninstalling the app removes local device data.",
        rightsLead:
          "Under Malaysia's PDPA (including the 2024 Amendments), parents or guardians have the right to:",
        rights: [
          {
            label: "Access & Correction",
            detail:
              "Review or update profile details in the app's Parent Zone.",
          },
          {
            label: "Right to Data Portability",
            detail:
              'Download a structured JSON copy of your account and your child\'s learning progress using "Generate JSON Export" inside the Parent Zone.',
          },
          {
            label: "Withdraw Consent & Permanently Delete Account",
            detail:
              "Permanently delete the parent account and all linked learning data at any time using either method below.",
          },
        ],
      },
      deletion: {
        number: "08",
        title: "How to Permanently Delete Your Account & All Child Data",
        inAppLabel: "In-App",
        inAppDetail:
          'Open Parents (solve the Parental Gate) -> scroll to Delete Account & Data -> type PADAM -> tap "Permanently Delete Account".',
        webLabel: "Via Web (Even If the App Is Uninstalled)",
        webDetail:
          "Visit the BijakLoka Account Deletion page and verify your registered parent email via 6-digit OTP to trigger immediate permanent deletion.",
        webCtaLabel: "Open Account & Data Deletion Page",
        erasureSummary:
          "Account deletion permanently erases your parent account, child profiles, consent logs, app subscription status records, quiz history, mini-world progress, and authentication user record from our active databases.",
        statutoryNote:
          "Note: Financial transaction records processed by Google Play Store or statutory tax/invoicing records required under Malaysian law may be retained by the store provider for legally mandated periods. Please cancel any active auto-renewing subscription in Google Play Store to avoid future charges.",
      },
      updates: {
        number: "09",
        title: "Updates to This Policy",
        body: "If we make material updates to our data practices, we will update the effective date on this page and prompt parents for re-acknowledgement inside the app where required.",
      },
      contact: {
        number: "10",
        title: "Contact Us",
        lead: "For privacy questions, data access or correction requests, or child safety inquiries, please contact:",
        operatorLabel: "Operator",
        emailLabel: "Email",
        dpoLabel: "DPO / Privacy Lead",
        addressLabel: "Address",
      },
    },
  },
  deleteAccount: {
    eyebrow: "BijakLoka · Account Deletion",
    headline: "Permanently Delete Your BijakLoka Account & Data",
    lead: "Parents and legal guardians can use this page to permanently delete their BijakLoka account and all associated child learning data, even if the app has already been uninstalled from your device.",
    privacyLinkLabel: "Read BijakLoka Privacy Policy",
    playWarning: {
      title: "Important Note About Google Play Subscriptions",
      body: "Deleting your BijakLoka account does not automatically cancel an active BijakLoka Pro auto-renewing subscription on Google Play.",
      steps:
        "Google Play Store -> Profile icon -> Payments & subscriptions -> Subscriptions -> BijakLoka -> Cancel subscription",
    },
    optionA: {
      eyebrow: "Option A",
      title: "Delete Directly Inside the App (If Still Installed)",
      steps: [
        "Open BijakLoka and tap Parents in the top bar.",
        "Solve the adult verification question (Parental Gate).",
        "Scroll to Delete Account & Data.",
        'Type PADAM and tap "Permanently Delete Account".',
      ],
    },
    optionB: {
      eyebrow: "Option B",
      title: "Web Account Deletion Request Form (Email OTP)",
      lead: "To prevent unauthorized deletion, you must verify ownership of your registered parent email via a 6-digit OTP code before permanent deletion is executed.",
      stepLabels: {
        step1: "01 · Verify Email",
        step2: "02 · Enter 6-Digit OTP",
        step3: "03 · Confirm PADAM",
      },
      guestTrialNote:
        "Guest Trial note: If you never registered an email (you only used the local Guest Trial), zero data is stored on our servers. Uninstalling the app removes all local data.",
      deletionScopeTitle: "What Is Permanently Erased",
      deletionScopeLead:
        "This action CANNOT BE UNDONE. Once confirmed, the following records are immediately and permanently erased from our Supabase database:",
      deletionScopeItems: [
        "Parent account and authentication login record (auth.users & parent_accounts)",
        "All child learning profiles — nickname, avatar choice, year level (child_profiles)",
        "All quiz attempt history, SK/SP mastery metrics, and video cue events (learning_events)",
        "All Loka Bijak mini-world progress (world_state)",
        "Parental consent logs and app-side subscription status rows (consent_logs, subscriptions)",
      ],
      statutoryRetentionNote:
        "Statutory retention exception: Payment receipts and tax records handled by Google Play Store remain subject to Google Play's and Malaysian statutory retention rules.",
      fallback: {
        badge: "Email Request Mode",
        title: "Submit Deletion Request Directly to Our Privacy Team",
        body: "The self-service 6-digit web OTP deletion portal is not enabled on this deployment yet. You can still delete your account immediately inside the BijakLoka app (Option A above), or send a permanent deletion request directly from your registered parent email address below.",
        emailCta: "Send Deletion Request via Email",
        copyCta: "Copy email & subject",
        copiedFeedback: "Copied",
        subjectLabel: "Required Subject",
        subjectValue: BIJAKLOKA_COMPLIANCE.deletionEmailSubject.en,
        toLabel: "Send To",
        instructionNote:
          "Please send the email from the parent email address registered with BijakLoka so our team can verify account ownership and complete permanent deletion.",
      },
      form: {
        emailLabel: "Registered Parent Email Address",
        emailPlaceholder: "parent@example.com",
        emailHelper:
          "Enter the email address you used to sign in to the BijakLoka Parent Zone.",
        sendOtpButton: "Send 6-Digit OTP",
        sendingOtpButton: "Sending OTP...",
        otpSentNotice:
          "If this email is registered with BijakLoka, a 6-digit verification code has been sent to your inbox. Check your Spam folder if it does not arrive within 1 minute.",
        otpLabel: "6-Digit OTP Code",
        otpPlaceholder: "123456",
        verifyOtpButton: "Verify OTP Code",
        verifyingOtpButton: "Verifying...",
        changeEmailButton: "Use a different email",
        resendOtpButton: "Resend OTP",
        verifiedBannerPrefix: "Verified parent email:",
        confirmLabel: "Type PADAM to confirm permanent deletion:",
        confirmPlaceholder: "PADAM",
        deleteButton: "Permanently Delete Account & All Data",
        deletingButton: "Deleting account...",
        cancelButton: "Cancel & Sign Out",
        doneTitle: "Account & Data Permanently Deleted",
        doneBody:
          "Your BijakLoka account and all associated child learning data have been permanently deleted from our servers. If you had an active BijakLoka Pro subscription, remember to cancel renewal in Google Play Store.",
        errors: {
          invalidEmail: "Please enter a valid registered email address.",
          rateLimited:
            "Too many OTP requests. Please wait a minute before trying again, or email support@khaispace.com.",
          invalidOtp:
            "The 6-digit OTP code is invalid or expired. Please check your inbox and try again.",
          deleteFailed:
            "We could not complete automatic deletion right now. Please try again or contact support@khaispace.com for assisted deletion.",
          networkError:
            "Connection error while reaching BijakLoka servers. Please check your internet connection or email support@khaispace.com.",
        },
      },
      alternativeSupport: {
        title: "Need Alternative Support?",
        body: `If you can no longer access your email inbox or encounter a technical issue, contact ${BIJAKLOKA_COMPLIANCE.supportEmail} using the subject "${BIJAKLOKA_COMPLIANCE.deletionEmailSubject.en}".`,
        emailLinkLabel: BIJAKLOKA_COMPLIANCE.supportEmail,
      },
    },
  },
} as const satisfies BijaklokaDictionary;
