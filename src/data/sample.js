// Shown only when the API is unreachable (e.g. plain `vite dev`
// without Pages Functions). Live data always comes from D1.
export const sampleProducts = [
  {
    id: 'sample-1', title: 'Royal Ivory Embroidered Sherwani', type: 'rent', category: 'Sherwani',
    regular_price: 15000, discount_price: 8500, in_stock: true, image_url: '/seed/sherwani-ivory.svg',
    description: 'হাতে করা সোনালি জরির কাজ, প্রিমিয়াম আইভরি কাপড়। পাগড়ি ও মালাসহ সম্পূর্ণ সেট ভাড়া পাওয়া যায়।',
  },
  {
    id: 'sample-2', title: 'Maroon Velvet Prince Coat', type: 'buy', category: 'Prince Coat',
    regular_price: 12500, discount_price: 8990, in_stock: true, image_url: '/seed/prince-coat-maroon.svg',
    description: 'গাঢ় মেরুন ভেলভেট, সোনালি বোতাম ও নিখুঁত ফিটিং। বিয়ে ও রিসেপশনের জন্য রাজকীয় লুক।',
  },
  {
    id: 'sample-3', title: 'Holud Special Yellow Panjabi', type: 'buy', category: 'Holud Panjabi',
    regular_price: 4500, discount_price: 2990, in_stock: true, image_url: '/seed/holud-panjabi.svg',
    description: 'হলুদের জন্য উজ্জ্বল হলুদ পাঞ্জাবি, আরামদায়ক সুতি কাপড় ও সুন্দর গলার কাজ।',
  },
  {
    id: 'sample-4', title: 'Kids Sherwani Set with Pagri', type: 'rent', category: 'Kids',
    regular_price: 6000, discount_price: 3500, in_stock: true, image_url: '/seed/kids-sherwani.svg',
    description: 'ছোটদের জন্য শেরওয়ানি, পাগড়ি ও জুতার সম্পূর্ণ সেট। বাবার সাথে ম্যাচিং লুকের জন্য পারফেক্ট।',
  },
];
