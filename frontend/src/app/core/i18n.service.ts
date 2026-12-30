import { Injectable, signal } from '@angular/core';

export type Lang = 'en' | 'ta';

const DICT: Record<Lang, Record<string, string>> = {
  en: {
    brandSub: 'VIRUDHUNAGAR • SINCE 1978',
    home: 'Home',
    quickOrder: 'Quick Order',
    shopAll: 'Shop All',
    gheeSweets: 'Ghee Sweets',
    halwa: 'Halwa',
    savouries: 'Savouries',
    giftHampers: 'Gift Hampers',
    stores: 'Stores',
    heroEyebrow: 'VIRUDHUNAGAR • SINCE 1978',
    heroTitle: 'Since 1978 – The Traditional Taste of Sweets & Snacks',
    heroSub: 'Born in Virudhunagar. Loved Everywhere. Freshly prepared daily with pure cow ghee and zero preservatives.',
    shopNow: 'Shop Now',
    quickOrderCta: 'Quick Order Menu',
    checkDelivery: 'Check Tamil Nadu Delivery',
    checkBtn: 'Check',
    addToBag: 'Add to Cart',
    orderWhatsapp: 'Order via WhatsApp',
    bagTitle: 'Your Shopping Bag',
    checkoutBtn: 'Proceed to Checkout',
    bulkEyebrow: 'WEDDINGS • FESTIVALS • TEMPLE & CORPORATE',
    bulkTitle: 'Bulk & Wedding Sweet Boxes from Virudhunagar',
    bulkSub: 'Custom assorted sweet & savoury boxes freshly packed in pure cow ghee for weddings, Deepavali, Pongal, and family functions across Tamil Nadu.',
    bulkCta: 'Enquire on WhatsApp'
  },
  ta: {
    brandSub: 'விருதுநகர் • 1978 முதல்',
    home: 'முகப்பு',
    quickOrder: 'விரைவு ஆர்டர்',
    shopAll: 'அனைத்து இனிப்புகள்',
    gheeSweets: 'நெய் இனிப்புகள்',
    halwa: 'அல்வா',
    savouries: 'காரம் & மிக்சர்',
    giftHampers: 'பரிசுப் பெட்டிகள்',
    stores: 'கிளைகள்',
    heroEyebrow: 'விருதுநகர் • 1978 முதல்',
    heroTitle: '1978 முதல் — விருதுநகரின் பாரம்பரிய இனிப்பு & காரம்',
    heroSub: 'சுத்தமான பசு நெய்யில், செயற்கை நிறமிகள் இன்றி தினமும் புதிதாக தயாரிக்கப்படும் பாரம்பரிய சுவை.',
    shopNow: 'இப்போது வாங்க',
    quickOrderCta: 'விரைவு ஆர்டர் பட்டியல்',
    checkDelivery: 'தமிழ்நாடு டெலிவரி சரிபார்க்க',
    checkBtn: 'சரிபார்',
    addToBag: 'கூடையில் சேர்',
    orderWhatsapp: 'வாட்ஸ்அப் ஆர்டர்',
    bagTitle: 'உங்கள் ஷாப்பிங் கூடை',
    checkoutBtn: 'ஆர்டர் உறுதி செய்க',
    bulkEyebrow: 'திருமணம் • பண்டிகை • கோவில் & மொத்த ஆர்டர்',
    bulkTitle: 'திருமண & பண்டிகை மொத்த இனிப்புப் பெட்டிகள்',
    bulkSub: 'திருமணம், தீபாவளி, பொங்கல் மற்றும் குடும்ப விழாக்களுக்கு சுத்தமான பசு நெய்யில் பிரத்யேக இனிப்பு & காரம் பெட்டிகள்.',
    bulkCta: 'வாட்ஸ்அப்பில் கேளுங்கள்'
  }
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>((localStorage.getItem('gv_lang') as Lang) || 'en');

  toggle(): void {
    const next: Lang = this.lang() === 'en' ? 'ta' : 'en';
    this.lang.set(next);
    localStorage.setItem('gv_lang', next);
  }

  t(key: string): string {
    return DICT[this.lang()]?.[key] ?? DICT.en[key] ?? key;
  }
}
