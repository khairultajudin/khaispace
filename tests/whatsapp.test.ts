import assert from "node:assert/strict";
import test from "node:test";
import type { WorkTypeId } from "@/i18n/types";
import { enDictionary } from "@/i18n/dictionaries/en";
import { msDictionary } from "@/i18n/dictionaries/ms";
import { siteConfig } from "@/lib/site";
import { buildQuickProjectMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

test("siteConfig keeps verified public Khai Space contact channels", () => {
  assert.equal(siteConfig.contactEmail, "hello@khaispace.com");
  assert.equal(siteConfig.whatsappNumber, "+60 18-760 4289");
  assert.equal(siteConfig.whatsappE164, "60187604289");
  assert.equal(siteConfig.whatsappUrl, "https://wa.me/message/5T5FYRRLKN57O1");
});

test("buildWhatsAppUrl uses verified short link or encodes custom message safely", () => {
  assert.equal(buildWhatsAppUrl(), siteConfig.whatsappUrl);
  assert.equal(buildWhatsAppUrl("   "), siteConfig.whatsappUrl);

  const encoded = buildWhatsAppUrl("Web App & AI Workflow — 100%");
  assert.ok(encoded.startsWith("https://wa.me/60187604289?text="));
  assert.equal(
    decodeURIComponent(encoded.split("?text=")[1]),
    "Web App & AI Workflow — 100%",
  );
});

test("buildQuickProjectMessage supports all 5 WorkTypeIds in EN and MS without fabricated prices", () => {
  const workTypeIds: readonly WorkTypeId[] = [
    "web-app",
    "ai-automation",
    "website",
    "prototype-iot",
    "not-sure",
  ];

  for (const id of workTypeIds) {
    const enMsg = buildQuickProjectMessage(
      {
        workType: id,
        name: "Aina",
        note: "Need a dashboard for daily operations.",
      },
      "en",
    );
    assert.ok(enMsg.includes(enDictionary.startProject.workTypes[id].label));
    assert.ok(enMsg.includes("Name: Aina"));
    assert.ok(enMsg.includes("Need a dashboard for daily operations."));
    assert.equal(/\bRM\s?\d|\$\d/i.test(enMsg), false);

    const msMsg = buildQuickProjectMessage(
      {
        workType: id,
        name: "   ",
        note: "",
      },
      "ms",
    );
    assert.ok(msMsg.includes(msDictionary.startProject.workTypes[id].label));
    assert.equal(msMsg.includes("Nama:"), false);
    assert.equal(msMsg.includes("()"), false);
    assert.ok(
      msMsg.includes(msDictionary.startProject.whatsappTemplate.emptyNoteFallback),
    );
    assert.equal(/\bRM\s?\d|\$\d/i.test(msMsg), false);
  }
});
