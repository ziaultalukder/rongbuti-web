import {
    ProductColorVariant
} from '../../../core/models/product-variant.model';

export const DEMO_TSHIRT_VARIANTS:
    readonly ProductColorVariant[] = [

        // Black Color
        {
            id: 1001,
            productId: 1,
            colorId: 1,
            name: 'Black',
            code: '#000000',

            productImages: [
                {
                    id: 2001,
                    image: '/images/products/tshirt/black/front.jpeg',
                    productDetailsId: 1001
                },
                {
                    id: 2002,
                    image: '/images/products/tshirt/black/back.jpeg',
                    productDetailsId: 1001
                },
                {
                    id: 2003,
                    image: '/images/products/tshirt/black/side.jpeg',
                    productDetailsId: 1001
                }
            ],

            productVariants: [
                {
                    id: 3001,
                    sizeId: 1,
                    size: 'S',
                    productDetailsId: 1001,
                    quantity: 10,
                    sku: 'RB-TS-BLK-S',
                    regularPrice: 850,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                },
                {
                    id: 3002,
                    sizeId: 2,
                    size: 'M',
                    productDetailsId: 1001,
                    quantity: 15,
                    sku: 'RB-TS-BLK-M',
                    regularPrice: 850,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                },
                {
                    id: 3003,
                    sizeId: 3,
                    size: 'L',
                    productDetailsId: 1001,
                    quantity: 0,
                    sku: 'RB-TS-BLK-L',
                    regularPrice: 900,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                }
            ]
        },

        // Green Color
        {
            id: 1002,
            productId: 1,
            colorId: 2,
            name: 'Green',
            code: '#176B52',

            productImages: [
                {
                    id: 2004,
                    image: '/images/products/tshirt/green/back.jpeg',
                    productDetailsId: 1002
                },
                {
                    id: 2005,
                    image: '/images/products/tshirt/green/detail.jpeg',
                    productDetailsId: 1002
                },
                {
                    id: 2006,
                    image: '/images/products/tshirt/green/front.jpeg',
                    productDetailsId: 1002
                },
                {
                    id: 2007,
                    image: '/images/products/tshirt/green/side.jpeg',
                    productDetailsId: 1002
                }
            ],

            productVariants: [
                {
                    id: 3004,
                    sizeId: 2,
                    size: 'M',
                    productDetailsId: 1002,
                    quantity: 20,
                    sku: 'RB-TS-GRN-M',
                    regularPrice: 850,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                },
                {
                    id: 3005,
                    sizeId: 3,
                    size: 'L',
                    productDetailsId: 1002,
                    quantity: 8,
                    sku: 'RB-TS-GRN-L',
                    regularPrice: 900,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                },
                {
                    id: 3006,
                    sizeId: 4,
                    size: 'XL',
                    productDetailsId: 1002,
                    quantity: 5,
                    sku: 'RB-TS-GRN-XL',
                    regularPrice: 950,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                }
            ]
        },

        // White Color
        {
            id: 1003,
            productId: 1,
            colorId: 3,
            name: 'White',
            code: '#FFFFFF',

            productImages: [
                {
                    id: 2008,
                    image: '/images/products/tshirt/white/front.jpeg',
                    productDetailsId: 1003
                },
                {
                    id: 2009,
                    image: '/images/products/tshirt/white/back.jpeg',
                    productDetailsId: 1003
                }
            ],

            productVariants: [
                {
                    id: 3007,
                    sizeId: 1,
                    size: 'S',
                    productDetailsId: 1003,
                    quantity: 0,
                    sku: 'RB-TS-WHT-S',
                    regularPrice: 850,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                },
                {
                    id: 3008,
                    sizeId: 2,
                    size: 'M',
                    productDetailsId: 1003,
                    quantity: 12,
                    sku: 'RB-TS-WHT-M',
                    regularPrice: 850,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                },
                {
                    id: 3009,
                    sizeId: 4,
                    size: 'XL',
                    productDetailsId: 1003,
                    quantity: 7,
                    sku: 'RB-TS-WHT-XL',
                    regularPrice: 1000,
                    discountPrice: null,
                    discountStartDate: null,
                    discountEndDate: null
                }
            ]
        }
    ];