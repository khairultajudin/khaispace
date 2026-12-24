export type ShopCopy = {
  meta: {
    shop: { title: string; description: string };
    checkout: { title: string; description: string };
    orderStatus: { title: string; description: string };
  };
  nav: { shop: string; cart: string };
  shop: {
    eyebrow: string;
    headline: string;
    lead: string;
    loading: string;
    loadError: string;
    retry: string;
    from: string;
    perGram: string;
    addToCart: string;
    added: string;
    customise: string;
    quantity: string;
    customText: string;
    customTextHint: string;
    charsLeft: string;
    colourClash: string;
    chooseAll: string;
    quoteCta: string;
    quoteNote: string;
    cartBar: string;
    goCheckout: string;
    shippingNote: string;
    stripNote: string;
  };
  checkout: {
    headline: string;
    empty: string;
    backToShop: string;
    yourOrder: string;
    remove: string;
    qty: string;
    unavailableLine: string;
    region: string;
    regions: { peninsular: string; east_malaysia: string };
    details: string;
    name: string;
    email: string;
    phone: string;
    phoneHint: string;
    address: string;
    addressHint: string;
    subtotal: string;
    shipping: string;
    total: string;
    estimateNote: string;
    pay: string;
    paying: string;
    payNote: string;
    testBanner: string;
    errors: {
      required: string;
      email: string;
      phone: string;
      address: string;
      network: string;
      unavailable: string;
      generic: string;
      cartInvalid: string;
    };
  };
  order: {
    headline: string;
    notFound: string;
    loadError: string;
    loading: string;
    refresh: string;
    orderNo: string;
    statusLabel: string;
    status: { pending_payment: string; paid: string; failed: string; cancelled: string; awaiting_quote: string };
    statusNote: { pending_payment: string; paid: string; failed: string; cancelled: string; awaiting_quote: string };
    items: string;
    custom: string;
    subtotal: string;
    shipping: string;
    total: string;
    paidAt: string;
    keepLink: string;
    testBanner: string;
    backToShop: string;
    help: string;
  };
};

export const shopEn: ShopCopy = {
  meta: {
    shop: { title: "Shop | Khai Space", description: "3D printed desk name plates, souvenir plaques, tool holders and phone holders, made in Malaysia by Khai Space." },
    checkout: { title: "Checkout | Khai Space", description: "Review your cart and pay securely online." },
    orderStatus: { title: "Order status | Khai Space", description: "Check the payment status of your order." },
  },
  nav: { shop: "Shop", cart: "Cart" },
  shop: {
    eyebrow: "Shop",
    headline: "3D printed, made to order",
    lead: "Desk name plates, souvenir plaques and handy holders. Pick your options and we print it for you.",
    loading: "Loading products...",
    loadError: "We could not load the products right now.",
    retry: "Try again",
    from: "Price",
    perGram: "per gram, quote on WhatsApp",
    addToCart: "Add to cart",
    added: "Added to cart",
    customise: "Your options",
    quantity: "Quantity",
    customText: "Text to print",
    customTextHint: "Maximum {max} characters",
    charsLeft: "{n} left",
    colourClash: "Base colour and text colour must be different.",
    chooseAll: "Please choose every option first.",
    quoteCta: "Ask for a quote on WhatsApp",
    quoteNote: "Priced by weight, so we quote you first. No online payment for this one.",
    cartBar: "{n} in cart",
    goCheckout: "Go to checkout",
    shippingNote: "Postage is a flat RM8 (Peninsular) or RM15 (Sabah & Sarawak) per order.",
    stripNote: "Prices in Malaysian Ringgit.",
  },
  checkout: {
    headline: "Checkout",
    empty: "Your cart is empty.",
    backToShop: "Back to the shop",
    yourOrder: "Your order",
    remove: "Remove",
    qty: "Qty",
    unavailableLine: "This item is no longer available.",
    region: "Delivery region",
    regions: { peninsular: "Peninsular Malaysia (RM8)", east_malaysia: "Sabah & Sarawak (RM15)" },
    details: "Your details",
    name: "Full name",
    email: "E-mail",
    phone: "Phone number",
    phoneHint: "For example 012-345 6789",
    address: "Delivery address",
    addressHint: "House number, street, area, postcode, city and state",
    subtotal: "Items",
    shipping: "Postage",
    total: "Total",
    estimateNote: "The final amount is confirmed by the server when you pay.",
    pay: "Pay with FPX / card",
    paying: "Creating your payment...",
    payNote: "You will be taken to Billplz to pay. We send the receipt to your e-mail.",
    testBanner: "Test mode: no real payment is taken.",
    errors: {
      required: "This field is required.",
      email: "Enter a valid e-mail address.",
      phone: "Enter a valid phone number.",
      address: "Enter your full delivery address.",
      network: "No connection. Check your internet and try again.",
      unavailable: "Payment is not available right now. Please try again shortly or WhatsApp us.",
      generic: "Something went wrong. Please check your details and try again.",
      cartInvalid: "Some items in your cart need fixing. Please remove them and add them again.",
    },
  },
  order: {
    headline: "Order status",
    notFound: "We could not find this order. Check that you opened the full link.",
    loadError: "We could not load the status. Try again in a moment.",
    loading: "Checking your order...",
    refresh: "Refresh",
    orderNo: "Order number",
    statusLabel: "Status",
    status: { pending_payment: "Waiting for payment", paid: "Paid", failed: "Payment failed", cancelled: "Cancelled", awaiting_quote: "Waiting for quote" },
    statusNote: {
      pending_payment: "We update this page by itself once Billplz confirms your payment.",
      paid: "Thank you! Billplz sends your receipt by e-mail and we will start preparing your order.",
      failed: "The payment did not go through. You can place the order again from the shop.",
      cancelled: "This order was cancelled.",
      awaiting_quote: "We will send you a quote on WhatsApp.",
    },
    items: "Items",
    custom: "Text",
    subtotal: "Items",
    shipping: "Postage",
    total: "Total",
    paidAt: "Paid on",
    keepLink: "Keep this link. It is the only way to see this order again.",
    testBanner: "Test mode: no real payment is taken.",
    backToShop: "Back to the shop",
    help: "Questions? WhatsApp us and quote your order number.",
  },
};

export const shopMs: ShopCopy = {
  meta: {
    shop: { title: "Kedai | Khai Space", description: "Papan tanda nama meja, plak cenderahati, pemegang alatan dan pemegang telefon 3D cetak, dibuat di Malaysia oleh Khai Space." },
    checkout: { title: "Pembayaran | Khai Space", description: "Semak troli anda dan bayar dengan selamat dalam talian." },
    orderStatus: { title: "Status pesanan | Khai Space", description: "Semak status pembayaran pesanan anda." },
  },
  nav: { shop: "Kedai", cart: "Troli" },
  shop: {
    eyebrow: "Kedai",
    headline: "Cetakan 3D, dibuat atas tempahan",
    lead: "Papan tanda nama meja, plak cenderahati dan pemegang berguna. Pilih pilihan anda dan kami cetakkan.",
    loading: "Memuatkan produk...",
    loadError: "Produk tidak dapat dimuatkan sekarang.",
    retry: "Cuba lagi",
    from: "Harga",
    perGram: "setiap gram, sebut harga melalui WhatsApp",
    addToCart: "Tambah ke troli",
    added: "Ditambah ke troli",
    customise: "Pilihan anda",
    quantity: "Kuantiti",
    customText: "Teks untuk dicetak",
    customTextHint: "Maksimum {max} aksara",
    charsLeft: "{n} lagi",
    colourClash: "Warna tapak dan warna teks mesti berbeza.",
    chooseAll: "Sila pilih semua pilihan dahulu.",
    quoteCta: "Minta sebut harga di WhatsApp",
    quoteNote: "Harga ikut berat, jadi kami sebut harga dahulu. Tiada bayaran dalam talian untuk produk ini.",
    cartBar: "{n} dalam troli",
    goCheckout: "Ke pembayaran",
    shippingNote: "Pos ialah kadar tetap RM8 (Semenanjung) atau RM15 (Sabah & Sarawak) setiap pesanan.",
    stripNote: "Harga dalam Ringgit Malaysia.",
  },
  checkout: {
    headline: "Pembayaran",
    empty: "Troli anda kosong.",
    backToShop: "Kembali ke kedai",
    yourOrder: "Pesanan anda",
    remove: "Buang",
    qty: "Kuantiti",
    unavailableLine: "Item ini tidak lagi tersedia.",
    region: "Kawasan penghantaran",
    regions: { peninsular: "Semenanjung Malaysia (RM8)", east_malaysia: "Sabah & Sarawak (RM15)" },
    details: "Maklumat anda",
    name: "Nama penuh",
    email: "E-mel",
    phone: "Nombor telefon",
    phoneHint: "Contoh 012-345 6789",
    address: "Alamat penghantaran",
    addressHint: "No. rumah, jalan, kawasan, poskod, bandar dan negeri",
    subtotal: "Barang",
    shipping: "Pos",
    total: "Jumlah",
    estimateNote: "Jumlah akhir disahkan oleh pelayan semasa anda membayar.",
    pay: "Bayar dengan FPX / kad",
    paying: "Menyediakan pembayaran...",
    payNote: "Anda akan dibawa ke Billplz untuk membayar. Resit dihantar ke e-mel anda.",
    testBanner: "Mod ujian: tiada bayaran sebenar diambil.",
    errors: {
      required: "Ruang ini wajib diisi.",
      email: "Masukkan alamat e-mel yang sah.",
      phone: "Masukkan nombor telefon yang sah.",
      address: "Masukkan alamat penghantaran penuh.",
      network: "Tiada sambungan. Semak internet anda dan cuba lagi.",
      unavailable: "Pembayaran tidak tersedia sekarang. Cuba sebentar lagi atau WhatsApp kami.",
      generic: "Sesuatu tidak kena. Semak maklumat anda dan cuba lagi.",
      cartInvalid: "Sesetengah item dalam troli perlu dibetulkan. Sila buang dan tambah semula.",
    },
  },
  order: {
    headline: "Status pesanan",
    notFound: "Pesanan ini tidak ditemui. Pastikan anda membuka pautan penuh.",
    loadError: "Status tidak dapat dimuatkan. Cuba lagi sebentar.",
    loading: "Menyemak pesanan anda...",
    refresh: "Muat semula",
    orderNo: "Nombor pesanan",
    statusLabel: "Status",
    status: { pending_payment: "Menunggu pembayaran", paid: "Telah dibayar", failed: "Pembayaran gagal", cancelled: "Dibatalkan", awaiting_quote: "Menunggu sebut harga" },
    statusNote: {
      pending_payment: "Halaman ini dikemas kini sendiri selepas Billplz mengesahkan pembayaran anda.",
      paid: "Terima kasih! Billplz menghantar resit ke e-mel anda dan kami akan mula menyediakan pesanan anda.",
      failed: "Pembayaran tidak berjaya. Anda boleh membuat pesanan semula dari kedai.",
      cancelled: "Pesanan ini telah dibatalkan.",
      awaiting_quote: "Kami akan hantar sebut harga melalui WhatsApp.",
    },
    items: "Barang",
    custom: "Teks",
    subtotal: "Barang",
    shipping: "Pos",
    total: "Jumlah",
    paidAt: "Dibayar pada",
    keepLink: "Simpan pautan ini. Ia satu-satunya cara untuk melihat pesanan ini semula.",
    testBanner: "Mod ujian: tiada bayaran sebenar diambil.",
    backToShop: "Kembali ke kedai",
    help: "Ada soalan? WhatsApp kami dan nyatakan nombor pesanan anda.",
  },
};
