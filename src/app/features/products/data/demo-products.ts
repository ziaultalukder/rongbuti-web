import { Product } from '../../../core/models/product.model';
import {
    DEMO_TSHIRT_VARIANTS
} from './demo-product-variants';


export const DEMO_PRODUCTS: readonly Product[] = [

    {
        id: 1,
        name: 'Premium Cotton T-Shirt',
        slug: 'premium-cotton-t-shirt',
        isTrending: true,
        price: 850,
        styleNo: 'RB-TS-001',
        originalPrice: 1100,
        image: '/images/products/tshirt/front.jpg',
        images: [
            '/images/products/tshirt/back.jpg',
        ],
        stock: DEMO_TSHIRT_VARIANTS.reduce(
            (total, color) =>
                total + color.productVariants.reduce(
                    (sum, variant) => sum + variant.quantity,
                    0
                ),
            0
        ),
        brand: 'Rongbuti',
        categorySlugs: [
            'fashion',
            'men',
            'top-wear',
            't-shirt'
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Green', 'Black', 'White'],
        isNew: true,
        createdAt: '2026-12-25',
        sku: 'RB-TS-001',
        description: 'A comfortable everyday T-shirt designed for casual wear and effortless styling.',
        material: 'Cotton',
        careInstructions: 'Machine wash cold. Do not bleach.',
        specifications: [
            {
                label: 'Material',
                value: 'Cotton'
            },
            {
                label: 'Fit',
                value: 'Regular Fit'
            },
            {
                label: 'Sleeve',
                value: 'Short Sleeve'
            },
            {
                label: 'Neck',
                value: 'Round Neck'
            }
        ],

        sizeGuide: [
            {
                size: 'S',
                chest: '36 inches',
                length: '26 inches'
            },
            {
                size: 'M',
                chest: '38 inches',
                length: '27 inches'
            },
            {
                size: 'L',
                chest: '40 inches',
                length: '28 inches'
            },
            {
                size: 'XL',
                chest: '42 inches',
                length: '29 inches'
            }
        ],
        productDetails: DEMO_TSHIRT_VARIANTS,
    },
    {
        id: 2,
        name: 'Classic Casual Shirt',
        slug: 'classic-casual-shirt',
        price: 1450,
        image: '',
        stock: 15,
        brand: 'Rongbuti',
        categorySlugs: [
            'fashion',
            'men',
            'top-wear',
            'casual-shirt'
        ],
        sizes: ['M', 'L', 'XL'],
        colors: ['White', 'Blue'],
        isNew: true,
        createdAt: '2026-12-24'
    },
    {
        id: 3,
        name: 'Premium Polo Shirt',
        slug: 'premium-polo-shirt',
        isTrending: true,
        price: 1200,
        originalPrice: 1500,
        image: '',
        stock: 10,
        brand: 'Rongbuti',
        categorySlugs: [
            'fashion',
            'men',
            'top-wear',
            'polo'
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Beige', 'Green'],
        createdAt: '2026-12-23'
    },
    {
        id: 4,
        name: 'Comfort Fit Jeans',
        slug: 'comfort-fit-jeans',
        isTrending: true,
        price: 1850,
        image: '',
        stock: 8,
        brand: 'Rongbuti',
        categorySlugs: [
            'fashion',
            'men',
            'bottom-wear',
            'jeans'
        ],
        sizes: ['30', '32', '34', '36'],
        colors: ['Blue', 'Black'],
        createdAt: '2026-12-22'
    },
    {
        id: 5,
        name: 'Classic Panjabi',
        slug: 'classic-panjabi',
        isTrending: true,
        price: 1850,
        originalPrice: 2200,
        image: '',
        stock: 12,
        brand: 'Rongbuti',
        categorySlugs: [
            'fashion',
            'men',
            'top-wear',
            'panjabi'
        ],
        sizes: ['M', 'L', 'XL', 'XXL'],
        colors: ['White', 'Beige'],
        isNew: true,
        createdAt: '2026-12-21'
    },
    {
        id: 6,
        name: 'Everyday Sneakers',
        slug: 'everyday-sneakers',
        price: 2400,
        image: '',
        stock: 0,
        brand: 'Rongbuti',
        categorySlugs: ['footwear'],
        sizes: ['40', '41', '42', '43'],
        colors: ['White', 'Black'],
        createdAt: '2026-12-20'
    }
];

