import assert from "node:assert/strict";
import test from "node:test";
import { normalizeLocaleParam } from "@/i18n";
import { DEFAULT_LOCALE, LOCALE_META } from "@/i18n/config";
import { enDictionary } from "@/i18n/dictionaries/en";
import { msDictionary } from "@/i18n/dictionaries/ms";
import { createLocaleMemoryStore } from "@/i18n/storage";
import { siteConfig } from "@/lib/site";

function assertDictionaryParity(
  enValue: unknown,
  msValue: unknown,
  keyPath = "root",
) {
  if (typeof enValue === "string") {
    assert.equal(
      typeof msValue,
      "string",
      `Expected string in msDictionary at ${keyPath}`,
    );
    const enTrimmed = enValue.trim();
    const msTrimmed = (msValue as string).trim();
    assert.ok(enTrimmed.length > 0, `Empty string in enDictionary at ${keyPath}`);
    assert.ok(msTrimmed.length > 0, `Empty string in msDictionary at ${keyPath}`);
    assert.equal(/\b(TODO|TBD)\b/i.test(enTrimmed), false, `Placeholder at ${keyPath}`);
    assert.equal(/\b(TODO|TBD)\b/i.test(msTrimmed), false, `Placeholder at ${keyPath}`);
    return;
  }

  if (Array.isArray(enValue)) {
    assert.ok(
      Array.isArray(msValue),
      `Expected array in msDictionary at ${keyPath}`,
    );
    assert.equal(
      enValue.length,
      (msValue as unknown[]).length,
      `Array length mismatch at ${keyPath}`,
    );
    for (let i = 0; i < enValue.length; i++) {
      assertDictionaryParity(
        enValue[i],
        (msValue as unknown[])[i],
        `${keyPath}[${i}]`,
      );
    }
    return;
  }

  assert.equal(
    typeof enValue === "object" && enValue !== null,
    true,
    `Unexpected type in enDictionary at ${keyPath}`,
  );
  assert.equal(
    typeof msValue === "object" && msValue !== null,
    true,
    `Expected object in msDictionary at ${keyPath}`,
  );

  const enObj = enValue as Record<string, unknown>;
  const msObj = msValue as Record<string, unknown>;
  assert.deepEqual(
    Object.keys(enObj).sort(),
    Object.keys(msObj).sort(),
    `Object key mismatch at ${keyPath}`,
  );

  for (const key of Object.keys(enObj)) {
    assertDictionaryParity(enObj[key], msObj[key], `${keyPath}.${key}`);
  }
}

test("EN and MS dictionaries have full structural parity and zero empty values", () => {
  assertDictionaryParity(enDictionary, msDictionary);
  assert.deepEqual(
    Object.keys(enDictionary.startProject.workTypes),
    ["web-app", "ai-automation", "website", "prototype-iot", "not-sure"],
  );
});

test("Public dictionaries contain zero fabricated prices and zero banned Hub project fragments", () => {
  const serialized = JSON.stringify([enDictionary, msDictionary, siteConfig]);
  assert.equal(/\bRM\s?\d|\$\d/i.test(serialized), false);

  const lower = serialized.toLowerCase();
  const bannedFragments = [
    "pixelpop",
    "smart-rain-gauge",
    "nano33ble",
    "esp32-s3-casing",
    "tiktok",
    "biztrack",
    "hidroponik",
    "memburu-jejak",
    "air-fryer",
  ];
  for (const fragment of bannedFragments) {
    assert.equal(
      lower.includes(fragment),
      false,
      `Banned fragment "${fragment}" found in public copy`,
    );
  }
});

test("Locale configuration uses EN default and BCP 47 'ms' for BM", () => {
  assert.equal(DEFAULT_LOCALE, "en");
  assert.equal(LOCALE_META.en.htmlLang, "en");
  assert.equal(LOCALE_META.ms.htmlLang, "ms");
  assert.equal(LOCALE_META.ms.uiLabel, "BM");
  assert.equal(normalizeLocaleParam("bm"), "ms");
  assert.equal(normalizeLocaleParam("MS"), "ms");
  assert.equal(normalizeLocaleParam("en"), "en");
  assert.equal(normalizeLocaleParam("fr"), null);
});

test("Locale memory store falls back cleanly when localStorage is blocked", () => {
  const store = createLocaleMemoryStore("en");
  const blockedStorage = {
    getItem() {
      throw new Error("SecurityError: storage blocked");
    },
    setItem() {
      throw new Error("SecurityError: storage blocked");
    },
  };

  assert.equal(store.readLocale(blockedStorage), "en");
  store.writeLocale("ms", blockedStorage);
  assert.equal(store.readLocale(blockedStorage), "ms");
  assert.equal(store.readLocale(null), "ms");
});

test("Home WhatsApp popup copy exists in EN and MS with localized labels", () => {
  assert.equal(enDictionary.home.whatsappPopup.launcherLabel, "WhatsApp");
  assert.equal(msDictionary.home.whatsappPopup.launcherLabel, "WhatsApp");
  assert.equal(enDictionary.home.whatsappPopup.title, "Chat on WhatsApp");
  assert.equal(msDictionary.home.whatsappPopup.title, "Sembang di WhatsApp");
  assert.equal(enDictionary.home.whatsappPopup.openWhatsAppCta, "Open WhatsApp");
  assert.equal(msDictionary.home.whatsappPopup.openWhatsAppCta, "Buka WhatsApp");
  assert.notEqual(
    enDictionary.home.whatsappPopup.briefLinkLabel,
    msDictionary.home.whatsappPopup.briefLinkLabel,
  );
  assert.notEqual(
    enDictionary.home.whatsappPopup.closeAriaLabel,
    msDictionary.home.whatsappPopup.closeAriaLabel,
  );
});
