import type { BijaklokaDictionary } from "@/i18n/types";
import { BIJAKLOKA_COMPLIANCE } from "@/lib/bijakloka-compliance";

export const bijaklokaMsDictionary = {
  privacy: {
    eyebrow: "BijakLoka · Pematuhan",
    headline: "Dasar Privasi BijakLoka",
    lead: "Bagaimana MK VENTURE MAKER SOLUTION mengumpul, menggunakan, menyimpan, memindahkan, dan melindungi data peribadi bagi aplikasi mudah alih BijakLoka serta halaman web sokongannya.",
    metaLabels: {
      effectiveDate: "Tarikh Berkuat Kuasa",
      policyVersion: "Versi Dasar",
      operator: "Pengendali / Pengawal Data",
      address: "Alamat Surat-Menyurat",
      supportEmail: "E-mel Privasi & Sokongan",
      dpo: "Pegawai Perlindungan Data (DPO)",
    },
    metaValues: {
      effectiveDate: BIJAKLOKA_COMPLIANCE.effectiveDate.ms,
      policyVersion: BIJAKLOKA_COMPLIANCE.policyVersion,
      operator: `${BIJAKLOKA_COMPLIANCE.operatorName} (No. Pendaftaran SSM: ${BIJAKLOKA_COMPLIANCE.ssmNumber}, ${BIJAKLOKA_COMPLIANCE.businessType.ms})`,
      address: BIJAKLOKA_COMPLIANCE.address,
      supportEmail: BIJAKLOKA_COMPLIANCE.supportEmail,
      dpo: BIJAKLOKA_COMPLIANCE.dpoContact.ms,
    },
    deleteQuickLinkPrompt:
      "Perlu memadam akaun atau semua data pembelajaran anak secara kekal?",
    deleteQuickLinkLabel: "Ke Halaman Padam Akaun & Data",
    sections: {
      intro: {
        number: "01",
        title: "Pengenalan",
        paragraphs: [
          `Dasar Privasi ini menerangkan bagaimana ${BIJAKLOKA_COMPLIANCE.operatorName} ("kami") mengumpul, menggunakan, menyimpan, memindahkan, dan melindungi data peribadi apabila anda dan anak anda menggunakan aplikasi mudah alih BijakLoka (tersedia untuk Android di Google Play Store dan fasa susulan untuk iOS) serta halaman web sokongannya.`,
          "Dasar ini digubal untuk mematuhi Akta Perlindungan Data Peribadi 2010 (Akta 709) Malaysia termasuk Akta Perlindungan Data Peribadi (Pindaan) 2024, Peraturan-Peraturan Perlindungan Data Peribadi 2013, serta Google Play Families Policy (dan garis panduan kanak-kanak kedai aplikasi yang berkenaan).",
        ],
      },
      childrenConsent: {
        number: "02",
        title: "Aplikasi Kanak-Kanak & Persetujuan Ibu Bapa (Di Bawah 18 Tahun)",
        lead: "BijakLoka ialah aplikasi pendidikan dwibahasa (Bahasa Melayu & English DLP) untuk murid sekolah rendah (sasaran rintis Tahun 4, berumur sekitar 9–12 tahun).",
        items: [
          {
            label: "Peraturan 3(3) Peraturan-Peraturan PDPA 2013",
            detail:
              "Kami tidak mengumpul atau memproses data peribadi individu berumur di bawah 18 tahun secara dalam talian tanpa persetujuan yang sah daripada ibu bapa atau penjaga yang sah.",
          },
          {
            label: "Mod Cuba Tanpa Akaun (Guest Trial)",
            detail:
              "Pelajar boleh menggunakan latihan teras secara setempat pada peranti tanpa mendaftarkan akaun dan tanpa sebarang data dihantar ke pelayan kami.",
          },
          {
            label: "Akaun Milik Ibu Bapa Sahaja & Parental Gate",
            detail:
              "Pendaftaran akaun awan, penyegerakan kemajuan merentas peranti, muat turun pek offline Pro, dan pembelian langganan hanya boleh diakses oleh ibu bapa atau penjaga melalui Pengesahan Ibu Bapa (Parental Gate) dan log masuk E-mel OTP 6-digit (tanpa log masuk media sosial).",
          },
        ],
      },
      dataCollected: {
        number: "03",
        title:
          "Data Minimum Yang Kami Kumpul vs. Data Yang TIDAK PERNAH Kami Kumpul",
        collectedTitle:
          "3.1 Data Yang Kami Kumpul (Hanya Selepas Pendaftaran & Persetujuan Ibu Bapa)",
        collectedItems: [
          {
            label: "Maklumat Akaun Ibu Bapa",
            detail:
              "Alamat e-mel ibu bapa (digunakan semata-mata untuk menghantar kod pengesahan OTP 6-digit dan pengurusan akaun), ID pengguna UUID rawak, rekod versi serta tarikh persetujuan privasi, dan pilihan bahasa (BM atau EN).",
          },
          {
            label: "Profil Pembelajaran Anak (Tanpa Identiti Sebenar)",
            detail:
              "Nama panggilan atau samaran (nickname, maksimum 24 aksara), pilihan watak avatar prabina (Kiko), tahap tahun sekolah (cth. Tahun 4), sejarah jawapan kuiz, skor penguasaan topik mengikut Standard Kandungan/Pembelajaran (SK/SP), kemajuan dunia mini Loka Bijak, dan interaksi video pembelajaran.",
          },
          {
            label: "Status Langganan (jika melanggan BijakLoka Pro)",
            detail:
              "Pengecam akaun tanpa nama (UUID), pelan langganan aktif, status pembaharuan, dan tarikh luput yang disahkan melalui Google Play Billing (atau Apple In-App Purchase pada iOS) menerusi pemproses langganan RevenueCat. Pembayaran diproses sepenuhnya oleh gedung aplikasi; kami tidak menyimpan nombor kad kredit atau maklumat perbankan anda.",
          },
        ],
        neverCollectedTitle: "3.2 Data Yang TIDAK PERNAH Kami Kumpul",
        neverCollectedLead:
          "Kami komited terhadap prinsip pengumpulan data minimum untuk keselamatan kanak-kanak:",
        neverCollectedItems: [
          "Kami TIDAK mengumpul nama penuh rasmi kanak-kanak, nombor MyKid / kad pengenalan, alamat e-mel atau nombor telefon kanak-kanak, nama sekolah, gambar wajah, rakaman suara, lokasi GPS tepat, atau senarai kenalan peranti.",
          "Kami TIDAK memaparkan iklan pihak ketiga dan TIDAK menggunakan SDK iklan atau penjejakan tingkah laku rentas aplikasi.",
          "Kami menyekat secara teknikal pengumpulan pengecam pengiklanan Android (AD_ID dibuang) dan tidak menjejak pengecam pengiklanan peranti.",
          "Tiada ciri sembang terbuka (chat), tiada papan pendahulu awam (public leaderboard), dan tiada kandungan muat naik pengguna antara pelajar.",
        ],
      },
      purposes: {
        number: "04",
        title: "Tujuan Pemprosesan Data",
        lead: "Data yang terhad di atas diproses semata-mata untuk:",
        items: [
          "Mengesahkan identiti ibu bapa melalui E-mel OTP 6-digit dan merekodkan persetujuan PDPA ibu bapa;",
          "Menyimpan dan menyegerakkan kemajuan latihan serta dunia mini Loka Bijak apabila ibu bapa mengaktifkan sandaran awan;",
          "Menjana laporan analisis kekuatan dan kelemahan topik (SK/SP) dalam Zon Ibu Bapa;",
          "Mengesahkan kelayakan langganan BijakLoka Pro (termasuk muat turun pek pembelajaran offline);",
          "Memberikan sokongan teknikal apabila ibu bapa menghubungi kami secara langsung.",
        ],
      },
      processors: {
        number: "05",
        title: "Pemproses Data Pihak Ketiga & Pemindahan Rentas Sempadan",
        lead: "Kami tidak menjual, menyewa, atau memperdagangkan data peribadi anda atau data pembelajaran anak anda kepada mana-mana pihak ketiga. Bagi mengendalikan fungsi teras aplikasi, kami melantik pemproses data terhad yang terikat dengan kewajipan keselamatan di bawah PDPA (Pindaan) 2024:",
        tableHeaders: {
          processor: "Pemproses Data",
          region: "Lokasi Pelayan / Pemprosesan",
          purpose: "Tujuan Terhad",
        },
        rows: [
          {
            processor: "Supabase",
            region: "Singapura (ap-southeast-1)",
            purpose:
              "Pengesahan E-mel OTP ibu bapa, pangkalan data kemajuan kuiz & dunia mini, serta fungsi eksport/pemadaman akaun.",
          },
          {
            processor: "Cloudflare R2 & CDN",
            region: "Rangkaian penghantaran kandungan global",
            purpose:
              "Penghantaran pek soalan, audio, animasi .riv, dan video pembelajaran statik (sifar data peribadi pelajar).",
          },
          {
            processor:
              "RevenueCat & Google Play Billing (serta Apple App Store bagi iOS susulan)",
            region: "Amerika Syarikat / Infrastruktur gedung aplikasi",
            purpose:
              "Pengesahan kelayakan langganan menggunakan UUID rawak tanpa nama (tiada e-mel ibu bapa atau nama panggilan anak dihantar kepada RevenueCat).",
          },
        ],
        crossBorderNote:
          "Dengan mendaftarkan akaun ibu bapa, anda bersetuju dengan pemindahan data terhad ke infrastruktur pelayan di luar Malaysia (seperti Singapura dan Amerika Syarikat bagi pengesahan langganan) yang tertakluk kepada perlindungan keselamatan penyulitan setara di bawah Seksyen 129 Akta 709.",
      },
      security: {
        number: "06",
        title: "Keselamatan Data & Pemberitahuan Pelanggaran Data",
        items: [
          "Semua komunikasi rangkaian dilindungi melalui penyulitan TLS/HTTPS.",
          "Token sesi disimpan dalam storan perkakasan terenkripsi peranti (Android Keystore / iOS Keychain), dan pangkalan data awan dilindungi dengan kawalan akses peringkat baris (Row-Level Security).",
          "Selaras dengan PDPA (Pindaan) 2024, sekiranya berlaku pelanggaran data peribadi yang menyebabkan atau berkemungkinan menyebabkan kemudaratan ketara (significant harm), kami akan memaklumkan kepada Pesuruhjaya Perlindungan Data Peribadi (JPDP) dalam tempoh tidak melebihi 72 jam daripada masa insiden disedari, serta memaklumkan kepada ibu bapa atau penjaga yang terjejas tanpa kelewatan yang tidak wajar mengikut garis panduan semasa JPDP.",
        ],
      },
      retentionRights: {
        number: "07",
        title: "Tempoh Penyimpanan & Hak Anda (Termasuk Kemudahalihan Data)",
        lead: "Data akaun ibu bapa dan profil pembelajaran anak disimpan selagi akaun kekal aktif. Sekiranya anda hanya menggunakan Mod Guest Trial secara tempatan, anda boleh memadam aplikasi pada bila-bila masa untuk membuang data setempat.",
        rightsLead:
          "Di bawah PDPA Malaysia (termasuk Pindaan 2024), ibu bapa atau penjaga berhak untuk:",
        rights: [
          {
            label: "Akses & Pembetulan",
            detail:
              "Menyemak atau mengemas kini maklumat profil dalam Zon Ibu Bapa di aplikasi.",
          },
          {
            label: "Hak Kemudahalihan Data (Data Portability)",
            detail:
              'Memuat turun salinan berstruktur data akaun dan kemajuan anak anda dalam format JSON melalui butang "Jana Eksport JSON" di dalam Zon Ibu Bapa aplikasi.',
          },
          {
            label: "Menarik Balik Persetujuan & Memadam Akaun Secara Kekal",
            detail:
              "Memadam akaun ibu bapa dan semua data pembelajaran berkaitan secara kekal pada bila-bila masa melalui dua saluran di bawah.",
          },
        ],
      },
      deletion: {
        number: "08",
        title: "Cara Memadam Akaun & Semua Data Anak Secara Kekal",
        inAppLabel: "Dalam Aplikasi",
        inAppDetail:
          'Buka Ibu Bapa (selesaikan Parental Gate) -> tatal ke Padam Akaun & Data -> taip PADAM -> tekan "Padam Akaun Secara Kekal".',
        webLabel: "Melalui Laman Web (Walaupun Aplikasi Telah Dinyahpasang)",
        webDetail:
          "Layari halaman Padam Akaun & Data BijakLoka dan sahkan alamat e-mel berdaftar anda melalui kod OTP 6-digit untuk melaksanakan pemadaman kekal serta-merta.",
        webCtaLabel: "Buka Halaman Padam Akaun & Data",
        erasureSummary:
          "Pemadaman akaun akan membuang rekod akaun ibu bapa, profil anak, log persetujuan, rekod langganan aplikasi, sejarah kuiz, kemajuan dunia mini, serta rekod pengesahan log masuk daripada pangkalan data aktif kami secara kekal.",
        statutoryNote:
          "Nota: Rekod transaksi kewangan yang diproses oleh Google Play Store atau rekod invois yang wajib disimpan di bawah undang-undang percukaian Malaysia mungkin dikekalkan oleh penyedia gedung aplikasi mengikut tempoh berkanun. Sila batalkan langganan aktif anda di Google Play Store sebelum atau selepas memadam akaun untuk mengelakkan pembaharuan automatik.",
      },
      updates: {
        number: "09",
        title: "Perubahan Kepada Dasar Privasi Ini",
        body: "Sekiranya terdapat kemas kini material pada amalan data kami, kami akan memaparkan tarikh kuat kuasa baharu di halaman ini serta meminta pengesahan semula ibu bapa di dalam aplikasi apabila diperlukan.",
      },
      contact: {
        number: "10",
        title: "Hubungi Kami",
        lead: "Untuk sebarang pertanyaan privasi, permintaan akses atau pembetulan data, atau laporan berkaitan keselamatan kanak-kanak, sila hubungi:",
        operatorLabel: "Pengendali",
        emailLabel: "E-mel",
        dpoLabel: "DPO / Pegawai Privasi",
        addressLabel: "Alamat",
      },
    },
  },
  deleteAccount: {
    eyebrow: "BijakLoka · Pemadaman Akaun",
    headline: "Padam Akaun & Data BijakLoka Secara Kekal",
    lead: "Halaman ini disediakan untuk ibu bapa atau penjaga memohon pemadaman kekal akaun BijakLoka serta semua data profil pembelajaran anak yang berkaitan, walaupun aplikasi telah dinyahpasang daripada peranti Android atau iOS anda.",
    privacyLinkLabel: "Baca Dasar Privasi BijakLoka",
    playWarning: {
      title: "Penting Tentang Langganan Google Play Store",
      body: "Memadam akaun BijakLoka tidak membatalkan langganan berulang BijakLoka Pro di Google Play secara automatik.",
      steps:
        "Google Play Store -> Ikon Profil -> Pembayaran & langganan -> Langganan -> BijakLoka -> Batalkan langganan",
    },
    optionA: {
      eyebrow: "Pilihan A",
      title: "Padam Terus Dalam Aplikasi (Jika Masih Terpasang)",
      steps: [
        "Buka aplikasi BijakLoka dan ketik butang Ibu Bapa di penjuru atas.",
        "Selesaikan soalan pengesahan dewasa (Parental Gate).",
        "Tatal ke kad Padam Akaun & Data.",
        'Taip perkataan PADAM dan ketik "Padam Akaun Secara Kekal".',
      ],
    },
    optionB: {
      eyebrow: "Pilihan B",
      title: "Borang Permintaan Pemadaman Akaun Melalui Web (E-mel OTP)",
      lead: "Untuk melindungi keselamatan akaun keluarga anda, kami memerlukan pengesahan kod OTP 6-digit ke alamat e-mel ibu bapa yang berdaftar sebelum data dipadamkan.",
      stepLabels: {
        step1: "01 · Sahkan E-mel",
        step2: "02 · Kod OTP 6-Digit",
        step3: "03 · Taip PADAM",
      },
      guestTrialNote:
        "Nota Mod Cuba (Guest Trial): Jika anda tidak pernah mendaftar menggunakan e-mel (hanya menggunakan Mod Cuba Tanpa Akaun), tiada data disimpan di pelayan kami. Nyahpasang aplikasi daripada peranti anda sudah memadamkan semua data tempatan.",
      deletionScopeTitle: "Rekod Yang Akan Dipadam Secara Kekal",
      deletionScopeLead:
        "Tindakan ini TIDAK BOLEH DIUNDUR. Setelah disahkan, rekod berikut akan dipadam serta-merta dan secara kekal daripada pangkalan data Supabase kami:",
      deletionScopeItems: [
        "Akaun ibu bapa dan rekod pengesahan e-mel (auth.users & parent_accounts)",
        "Semua profil pembelajaran anak — nama panggilan, avatar, tahap tahun (child_profiles)",
        "Semua sejarah jawapan kuiz, penguasaan topik SK/SP, dan log interaksi video (learning_events)",
        "Semua kemajuan dunia mini Loka Bijak (world_state)",
        "Log persetujuan privasi & rekod status langganan dalam pangkalan data aplikasi (consent_logs, subscriptions)",
      ],
      statutoryRetentionNote:
        "Pengecualian pengekalan berkanun: Rekod transaksi pembayaran atau invois yang diproses oleh Google Play Store atau wajib disimpan oleh undang-undang percukaian dikekalkan oleh penyedia gedung aplikasi mengikut tempoh sah berkanun.",
      fallback: {
        badge: "Mod Permohonan E-mel",
        title: "Hantar Permohonan Pemadaman Terus Ke Pasukan Privasi Kami",
        body: "Borang pemadaman layan diri melalui OTP web belum diaktifkan pada penempatan laman ini. Anda masih boleh memadam akaun serta-merta di dalam aplikasi BijakLoka (Pilihan A di atas), atau menghantar permohonan pemadaman kekal terus daripada alamat e-mel ibu bapa berdaftar anda di bawah.",
        emailCta: "Hantar Permohonan Padam via E-mel",
        copyCta: "Salin e-mel & subjek",
        copiedFeedback: "Disalin",
        subjectLabel: "Subjek Wajib",
        subjectValue: BIJAKLOKA_COMPLIANCE.deletionEmailSubject.ms,
        toLabel: "Hantar Ke",
        instructionNote:
          "Sila hantar e-mel daripada alamat e-mel ibu bapa yang berdaftar dengan BijakLoka supaya pasukan kami dapat mengesahkan pemilikan akaun dan melengkapkan pemadaman kekal.",
      },
      form: {
        emailLabel: "Alamat E-mel Ibu Bapa Berdaftar",
        emailPlaceholder: "ibubapa@contoh.com",
        emailHelper:
          "Masukkan e-mel yang anda gunakan untuk log masuk ke Zon Ibu Bapa BijakLoka.",
        sendOtpButton: "Hantar Kod OTP 6-Digit",
        sendingOtpButton: "Menghantar OTP...",
        otpSentNotice:
          "Jika e-mel ini berdaftar dengan BijakLoka, kod OTP 6-digit telah dihantar ke peti masuk anda. Sila semak folder Spam jika tiada dalam 1 minit.",
        otpLabel: "Kod OTP (6 digit)",
        otpPlaceholder: "123456",
        verifyOtpButton: "Sahkan Kod OTP",
        verifyingOtpButton: "Mengesahkan...",
        changeEmailButton: "Guna e-mel lain",
        resendOtpButton: "Hantar semula OTP",
        verifiedBannerPrefix: "E-mel ibu bapa disahkan:",
        confirmLabel:
          "Taip perkataan PADAM untuk mengesahkan pemadaman kekal:",
        confirmPlaceholder: "PADAM",
        deleteButton: "Padam Akaun & Semua Data Secara Kekal",
        deletingButton: "Memadam akaun...",
        cancelButton: "Batal & Log Keluar",
        doneTitle: "Akaun & Semua Data Telah Dipadam Secara Kekal",
        doneBody:
          "Akaun BijakLoka anda dan semua data profil anak berkaitan telah dipadamkan secara kekal daripada pelayan kami. Jika anda melanggan BijakLoka Pro, jangan lupa batalkan pembaharuan automatik di Google Play Store.",
        errors: {
          invalidEmail: "Sila masukkan alamat e-mel berdaftar yang sah.",
          rateLimited:
            "Terlalu banyak permintaan OTP. Sila tunggu seminit sebelum mencuba semula, atau e-mel ke support@khaispace.com.",
          invalidOtp:
            "Kod OTP 6-digit tidak sah atau telah luput. Sila semak peti masuk anda dan cuba semula.",
          deleteFailed:
            "Pemadaman automatik tidak dapat diselesaikan buat masa ini. Sila cuba semula atau hubungi support@khaispace.com untuk bantuan pemadaman.",
          networkError:
            "Ralat sambungan semasa menghubungi pelayan BijakLoka. Sila semak sambungan internet anda atau e-mel ke support@khaispace.com.",
        },
      },
      alternativeSupport: {
        title: "Perlukan Sokongan Alternatif?",
        body: `Hubungi ${BIJAKLOKA_COMPLIANCE.supportEmail} menggunakan subjek "${BIJAKLOKA_COMPLIANCE.deletionEmailSubject.ms}" sekiranya anda tidak lagi dapat mengakses peti masuk e-mel atau mengalami masalah teknikal semasa pengesahan OTP.`,
        emailLinkLabel: BIJAKLOKA_COMPLIANCE.supportEmail,
      },
    },
  },
} as const satisfies BijaklokaDictionary;
