import {
  FooterConfig
} from '../../../core/models/footer.model';

export const FOOTER_CONFIG: FooterConfig = {

  brandName: 'Rongbuti Store',

  tagline:
    'Discover something new, every day.',

  description:
    'Your destination for fashion, lifestyle ' +
    'and everyday essentials.',

  linkGroups: [

    {
      title: 'Quick Links',

      links: [
        {
          label: 'Home',
          route: '/'
        },
        {
          label: 'About Us',
          route: '/about'
        },
        {
          label: 'Shop By Category',
          route: '/categories'
        },
        {
          label: 'New Arrivals',
          route: '/new-arrivals'
        },
        {
          label: 'Special Offers',
          route: '/offers'
        },
        {
          label: 'Contact Us',
          route: '/contact'
        }
      ]
    },

    {
      title: 'Customer Care',

      links: [
        {
          label: 'Track Order',
          route: '/order-tracking'
        },
        {
          label: 'My Account',
          route: '/login'
        },
        {
          label: 'My Wishlist',
          route: '/wishlist'
        },
        {
          label: 'Help & Support',
          route: '/support'
        },
        {
          label: 'Shipping Policy',
          route: '/shipping-policy'
        },
        {
          label: 'Return & Refund Policy',
          route: '/return-policy'
        }
      ]
    }

  ],

  socialLinks: [
    {
      name: 'Facebook',
      icon: 'facebook',
      url: ''
    },
    {
      name: 'Instagram',
      icon: 'instagram',
      url: ''
    },
    {
      name: 'YouTube',
      icon: 'youtube',
      url: ''
    }
  ],

  contacts: [
    {
      icon: 'mail',
      label: 'Email Support',
      value: '',
      href: ''
    },
    {
      icon: 'phone',
      label: 'Phone Support',
      value: '',
      href: ''
    },
    {
      icon: 'map-pin',
      label: 'Office Address',
      value: ''
    },
    {
      icon: 'clock',
      label: 'Business Hours',
      value: ''
    }
  ],

  paymentMethods: []

};