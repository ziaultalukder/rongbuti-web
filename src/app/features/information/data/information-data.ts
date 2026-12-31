import type { IconName } from '../../../shared/components/icon/icon';

export interface InformationLink {
  readonly label: string;
  readonly route: string;
}

export interface SupportTopic extends InformationLink {
  readonly description: string;
  readonly icon: IconName;
}

export const SUPPORT_TOPICS: readonly SupportTopic[] = [
  { label: 'Track Your Order', route: '/order-tracking', description: 'Look up an order reference.', icon: 'truck' },
  { label: 'Delivery & Shipping', route: '/shipping-policy', description: 'See delivery information.', icon: 'bag' },
  { label: 'Returns & Refunds', route: '/return-policy', description: 'Find return and refund information.', icon: 'refresh' },
  { label: 'My Account', route: '/account', description: 'View your account and demo orders.', icon: 'user' }
];

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
  readonly keywords: string;
  readonly link?: InformationLink;
}

export const SUPPORT_FAQS: readonly FaqItem[] = [
  {
    id: 'place-order', question: 'How do I place an order?',
    answer: 'Choose a product, select the available color and size, add it to your cart, and proceed to checkout. The current checkout is a demo and does not create a real order or collect payment.',
    keywords: 'buy cart purchase size color checkout', link: { label: 'Browse products', route: '/products' }
  },
  {
    id: 'track-order', question: 'How can I track my order?',
    answer: 'Open Track Order and enter the invoice or order reference. The current tracking page uses demo orders only; no live courier status is connected.',
    keywords: 'invoice reference delivery tracking status', link: { label: 'Track order', route: '/order-tracking' }
  },
  {
    id: 'shipping', question: 'What are the delivery charges and delivery times?',
    answer: 'The final delivery areas, charges and estimated times have not been configured. Checkout currently uses sample delivery charges for testing.',
    keywords: 'shipping cost delivery charge time area district', link: { label: 'Shipping policy', route: '/shipping-policy' }
  },
  {
    id: 'returns', question: 'How do I return or exchange a product?',
    answer: 'The final return eligibility, time limits, exchange rules and refund process will be published in the store policy. No return or refund request can be processed by this demo.',
    keywords: 'return refund exchange replacement damaged wrong product', link: { label: 'Return & refund policy', route: '/return-policy' }
  },
  {
    id: 'payment', question: 'Which payment methods are available?',
    answer: 'Any payment choices shown at checkout are for demonstration. No live payment gateway or payment collection is connected.',
    keywords: 'cod cash card mobile banking payment bdt'
  },
  {
    id: 'wishlist', question: 'Can I save products for later?',
    answer: 'Yes. Select the heart on a product to save it in your wishlist. Saved items are kept in this browser; they are not yet synchronized with a customer account.',
    keywords: 'heart favorite saved local storage', link: { label: 'My wishlist', route: '/wishlist' }
  },
  {
    id: 'account', question: 'How do I sign in or reset my password?',
    answer: 'Open the sign-in page or Forgot Password form. The forms currently validate input only; no real session, account registration or reset message is created.',
    keywords: 'login register password email account customer', link: { label: 'Sign in', route: '/login' }
  }
];

export function filterFaqs(query: string): readonly FaqItem[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return SUPPORT_FAQS;
  return SUPPORT_FAQS.filter(item => {
    const text = [item.question, item.answer, item.keywords].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export type PolicyKey = 'shipping' | 'returns' | 'privacy' | 'terms';

export interface PolicySection {
  readonly heading: string;
  readonly text: string;
  readonly points?: readonly string[];
  readonly link?: InformationLink;
}

export interface PolicyDocument {
  readonly title: string;
  readonly route: string;
  readonly description: string;
  readonly icon: IconName;
  readonly sections: readonly PolicySection[];
}

// Draft content only. Replace it with the store owner's approved terms,
// actual support contacts, delivery rates and return/refund rules.
export const POLICIES: Readonly<Record<PolicyKey, PolicyDocument>> = {
  shipping: {
    title: 'Shipping Policy', route: '/shipping-policy', icon: 'truck',
    description: 'Delivery coverage, charges and order tracking.',
    sections: [
      { heading: 'Delivery coverage', text: 'The store’s actual delivery areas and any location restrictions have not been configured. Confirm available destinations before enabling live orders.' },
      { heading: 'Delivery charges', text: 'The current checkout displays sample delivery charges based on the selected location. These are not confirmed shipping rates.' },
      { heading: 'Processing and delivery time', text: 'Order processing times, courier schedules and estimated delivery windows will be provided in the approved shipping policy.' },
      { heading: 'Order tracking', text: 'A tracking interface is available for demo invoices. Live courier integration and shipment updates are not yet connected.', link: { label: 'Track your order', route: '/order-tracking' } },
      { heading: 'Delivery issues', text: 'The final support process for incomplete, delayed or damaged deliveries will be added once the shipping arrangements and support contact details are confirmed.', link: { label: 'Contact support', route: '/contact' } }
    ]
  },
  returns: {
    title: 'Return & Refund Policy', route: '/return-policy', icon: 'refresh',
    description: 'Return eligibility, exchanges and refund information.',
    sections: [
      { heading: 'Return eligibility', text: 'The product conditions, eligible categories and any exclusions have not been approved. This preview does not establish a return entitlement or deadline.' },
      { heading: 'Return or exchange requests', text: 'The final request procedure will explain how to provide an order reference and product information. The current site cannot submit or process return requests.' },
      { heading: 'Delivery and handling costs', text: 'Who is responsible for return shipping costs, pickup arrangements or replacement delivery charges will be specified in the final policy.' },
      { heading: 'Refunds', text: 'Refund methods, processing times and eligibility will be confirmed after the payment and order systems are configured. This demo cannot issue a refund.' },
      { heading: 'Questions about a product', text: 'Use the support page for preview information or the order interface to find a demo reference.', link: { label: 'Help & Support', route: '/support' } }
    ]
  },
  privacy: {
    title: 'Privacy Policy', route: '/privacy-policy', icon: 'shield-check',
    description: 'Information about data handling in the current storefront preview.',
    sections: [
      { heading: 'Scope of this preview', text: 'This is a development storefront, not the final privacy notice. Production data collection, retention, sharing and rights information must be supplied before launch.' },
      { heading: 'Browser storage', text: 'The demo keeps cart and wishlist selections in local browser storage so they can survive a page refresh. They are not synchronized with a live customer account.' },
      { heading: 'Customer and contact forms', text: 'The demo forms validate information on the client. The contact page does not send a message to a server. Account and order features use sample data and do not authenticate or place a live order. Use test information only.' },
      { heading: 'Payments and third parties', text: 'No live payment processing, courier tracking or customer API has been connected. Actual payment providers, third-party services and data handling will be described in the approved notice.' },
      { heading: 'Privacy questions', text: 'The store’s official privacy contact and the process for privacy requests will be provided before production use.' }
    ]
  },
  terms: {
    title: 'Terms & Conditions', route: '/terms-and-conditions', icon: 'bag',
    description: 'Storefront use, product information and order-related terms.',
    sections: [
      { heading: 'Development preview', text: 'This storefront is currently a design and functionality demonstration. These draft sections are not final purchase terms.' },
      { heading: 'Product information', text: 'Product images, details, stock and prices shown in the demo catalog are test information and should not be treated as confirmed commercial offers.' },
      { heading: 'Orders and payment', text: 'Checkout currently validates and simulates an order. It does not submit a live order, charge a payment or guarantee fulfillment.' },
      { heading: 'Shipping and returns', text: 'Actual delivery conditions, return eligibility and refund rules must be confirmed in the approved store policies.', link: { label: 'Shipping policy', route: '/shipping-policy' } },
      { heading: 'Account and support', text: 'Customer authentication, account management and support processing will be connected during API integration. Final store terms and contact details will be supplied before launch.' }
    ]
  }
};

export const POLICY_LINKS: readonly PolicyDocument[] = [
  POLICIES.shipping, POLICIES.returns, POLICIES.privacy, POLICIES.terms
];

export function resolvePolicy(value: unknown): PolicyDocument {
  switch (value) {
    case 'shipping': return POLICIES.shipping;
    case 'returns': return POLICIES.returns;
    case 'privacy': return POLICIES.privacy;
    case 'terms': return POLICIES.terms;
    default: return POLICIES.shipping;
  }
}

export const CONTACT_TOPICS = [
  'Product inquiry', 'Order & delivery', 'Return & refund', 'Account support', 'Other'
] as const;
