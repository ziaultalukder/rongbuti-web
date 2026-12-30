export interface CategoryBanner {
    readonly image: string;
    readonly background: string;
}

export const DEFAULT_CATEGORY_BANNER: CategoryBanner = {
    image: '',
    background: '#E6F1EB'
};

export const CATEGORY_BANNERS:
    Readonly<Record<string, CategoryBanner>> = {

    'new-arrivals': {
        image: '/images/category-banners/new-arrivals.webp',
        background: '#E6F1EB'
    },

    'fashion': {
        image: '/images/category-banners/fashion.webp',
        background: '#F0E4D2'
    },

    'electronics': {
        image: '/images/category-banners/electronics.webp',
        background: '#E4E8EE'
    },

    'footwear': {
        image: '/images/category-banners/footwear.webp',
        background: '#E6F1EB'
    },

    'accessories': {
        image: '/images/category-banners/accessories.webp',
        background: '#F0E4D2'
    },

    'beauty': {
        image: '/images/category-banners/beauty.webp',
        background: '#F8E8E8'
    },

    'home-living': {
        image: '/images/category-banners/home-living.webp',
        background: '#F0E4D2'
    },

    'phones': {
        image: '/images/category-banners/phones.webp',
        background: '#E4E8EE'
    },

    'sports': {
        image: '/images/category-banners/sports.webp',
        background: '#E6F1EB'
    },

    'offers': {
        image: '/images/category-banners/offers.webp',
        background: '#FFF1E6'
    }

};