// ============================================================
//  BRAND CONFIG — reuse this template for a new client by
//  editing ONLY this file (name, phone, address, colors).
// ============================================================

export const brand = {
  name: 'Sadia Wedding Shop',
  nameBn: 'সাদিয়া ওয়েডিং শপ',
  tagline: 'Bridal Sherwani, Panjabi & Groom Attire',
  taglineBn: 'বর ও বরযাত্রীর সেরা পোশাক — কেনা ও ভাড়া',
  locationShort: 'Elephant Road, Dhaka',

  // WhatsApp order number (country code + number, digits only)
  whatsapp: '8801632167169',
  phoneDisplay: '+880 1632-167169',

  address: 'Shop 6 & 7, Ground Floor, Shahera Tropical Center, New Elephant Road, Dhaka',
  addressBn: 'দোকান ৬ ও ৭, নিচতলা, শাহেরা ট্রপিক্যাল সেন্টার, নিউ এলিফ্যান্ট রোড, ঢাকা',
  mapsQuery: 'Shahera Tropical Center, New Elephant Road, Dhaka',

  hours: 'প্রতিদিন সকাল ১০টা — রাত ৯টা',

  colors: {
    bg: '#0c0a09',        // deep charcoal / obsidian
    surface: '#1c1917',   // card surface
    surface2: '#292524',  // raised surface
    gold: '#c9a227',      // royal gold accent
    goldSoft: '#e7c65a',
    text: '#faf7f0',
    muted: '#a8a29e',
    border: '#3a352f',
  },

  categories: ['Sherwani', 'Holud Panjabi', 'Prince Coat', 'Pagri & Shoes', 'Kids'],
  sizes: ['38', '40', '42', '44', 'Custom'],
};

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brand.mapsQuery)}`;
