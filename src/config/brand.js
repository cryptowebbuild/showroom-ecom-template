/**
 * Single-source brand configuration file.
 * Edit this file to customize the entire showroom storefront and WhatsApp integration for a new client in 5 minutes.
 */
export const brand = {
  name: 'Sadia Wedding Shop',
  bengaliName: 'সাদিয়া ওয়েডিং শপ',
  tagline: 'Bridal Sherwani, Panjabi & Groom Attire — Buy & Rent',
  bengaliTagline: 'এক্সক্লুসিভ শেরওয়ানি, পাঞ্জাবি ও বর কালেকশন • কেনা ও ভাড়া',
  badge: 'Elephant Road Flagship',
  proprietor: 'Md. Abdus Salam',

  phone: '01632-167169',
  secondaryPhone: '01766-090496',
  whatsappNumber: '8801632167169',
  email: 'sadiaweddingshop@gmail.com',

  address: 'Shop 6 & 7, Ground Floor, Shahera Tropical Center, New Elephant Road, Dhaka',
  bengaliAddress: 'শপ ৬ ও ৭ (গ্রাউন্ড ফ্লোর), সাহেরা ট্রপিক্যাল সেন্টার, নিউ এলিফ্যান্ট রোড, ঢাকা',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Shahera+Tropical+Center+New+Elephant+Road+Dhaka',
  hours: '10:00 AM – 10:00 PM',

  currency: '৳',

  colors: {
    bgPrimary: '#09090C',
    bgSurface: '#111116',
    bgElevated: '#18181F',
    goldPrimary: '#D4AF37',
    goldLight: '#F3D878',
    goldDark: '#9A7B1C',
  },

  types: [
    { id: 'all', label: 'All', bengali: 'সবগুলো' },
    { id: 'buy', label: 'Buy', bengali: 'কেনা' },
    { id: 'rent', label: 'Rent', bengali: 'ভাড়া' },
  ],

  categories: [
    'Sherwani',
    'Holud Panjabi',
    'Prince Coat',
    'Pagri & Shoes',
    'Kids',
  ],

  sizes: ['38', '40', '42', '44', 'Custom'],
};

export function formatBDT(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${brand.currency}0`;
  return `${brand.currency}${num.toLocaleString('en-IN')}`;
}

export function buildWhatsAppOrderUrl(product, selectedSize = '40') {
  const typeLabel = product.type === 'rent' ? 'ভাড়া (Rent)' : 'কেনা (Buy)';
  const priceText = formatBDT(product.discount_price);
  const message = [
    `আসসালামু আলাইকুম ${brand.name},`,
    '',
    'আমি আপনাদের অনলাইন শোরুম থেকে নিচের প্রোডাক্টটি অর্ডার/বুকিং করতে চাই:',
    `• প্রোডাক্ট: ${product.title}`,
    `• ধরন: ${typeLabel}`,
    `• সাইজ: ${selectedSize}`,
    `• মূল্য: ${priceText}`,
    '',
    'দয়া করে স্টক ও বিস্তারিত জানাবেন।',
  ].join('\n');

  return `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
