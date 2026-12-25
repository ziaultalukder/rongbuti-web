import {
  HeroBanner,
  PromotionalBanner
} from '../../../core/models/banner.model';

export const HERO_BANNERS: readonly HeroBanner[] = [
  {
    id: 1,
    subtitle: 'NEW COLLECTION',
    title: 'Find your next favorite.',
    description:
      'Discover timeless fashion and everyday essentials.',
    buttonText: 'Shop Now',
    route: '/new-arrivals',
    desktopImage: '',
    mobileImage: '',
    backgroundColor: '#DCE9E1',
    textColor: '#132D29'
  },
  {
    id: 2,
    subtitle: 'EXCLUSIVE FASHION',
    title: 'Style for every occasion.',
    description:
      'Explore our latest fashion collection.',
    buttonText: 'Explore Collection',
    route: '/fashion',
    desktopImage: '',
    mobileImage: '',
    backgroundColor: '#F0E4D2',
    textColor: '#59462E'
  },
  {
    id: 3,
    subtitle: 'SMART ESSENTIALS',
    title: 'Upgrade your everyday.',
    description:
      'Discover technology for your modern lifestyle.',
    buttonText: 'Explore Products',
    route: '/electronics',
    desktopImage: '',
    mobileImage: '',
    backgroundColor: '#E4E8EE',
    textColor: '#334155'
  }
];

export const PROMOTIONAL_BANNERS:
  readonly PromotionalBanner[] = [
    {
      id: 1,
      subtitle: 'CURATED FOR YOU',
      title: 'Trending Accessories',
      buttonText: 'Explore Now',
      route: '/category/accessories',
      image: '',
      backgroundColor: '#F0E4D2',
      textColor: '#59462E'
    },
    {
      id: 2,
      subtitle: 'EVERYDAY COMFORT',
      title: 'Explore Footwear',
      buttonText: 'Shop Now',
      route: '/category/footwear',
      image: '',
      backgroundColor: '#E6F1EB',
      textColor: '#176B52'
    }
  ];