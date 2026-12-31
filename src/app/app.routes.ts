import { Routes } from '@angular/router';

const productList = () =>
    import('./features/products/pages/product-list/product-list')
        .then(m => m.ProductList);

const accountPage = () =>
    import('./features/account/account')
        .then(m => m.Account);

const authPage = () =>
    import('./features/auth/auth')
        .then(m => m.Auth);

const policyPage = () =>
    import('./features/information/policy/policy').then(m => m.Policy);

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./layouts/main-layout/main-layout')
                .then(m => m.MainLayout),

        children: [

            // Home
            {
                path: '',
                pathMatch: 'full',
                title: 'Rongbuti Store',
                loadComponent: () =>
                    import('./features/home/home')
                        .then(m => m.Home)
            },

            // Products
            {
                path: 'products',
                title: 'All Products | Rongbuti',
                loadComponent: productList,
                data: { title: 'All Products' }
            },
            {
                path: 'product/:slug',
                title: 'Product Details | Rongbuti',
                loadComponent: () =>
                    import('./features/products/pages/product-details/product-details')
                        .then(m => m.ProductDetails)
            },
            {
                path: 'fashion',
                title: 'Fashion | Rongbuti',
                loadComponent: productList,
                data: { categorySlug: 'fashion' }
            },
            {
                path: 'electronics',
                title: 'Electronics | Rongbuti',
                loadComponent: productList,
                data: { categorySlug: 'electronics' }
            },
            {
                path: 'new-arrivals',
                title: 'New Arrivals | Rongbuti',
                loadComponent: productList,
                data: {
                    title: 'New Arrivals',
                    mode: 'new-arrivals'
                }
            },
            {
                path: 'offers',
                title: 'Special Offers | Rongbuti',
                loadComponent: productList,
                data: {
                    title: 'Special Offers',
                    mode: 'offers'
                }
            },
            {
                path: 'trending',
                title: 'Trending | Rongbuti',
                loadComponent: productList,
                data: { title: 'Trending Products', mode: 'trending' }
            },

            // Categories
            {
                path: 'category/:slug',
                title: 'Category | Rongbuti',
                loadComponent: productList,
                data: { title: 'Category' }
            },
            {
                path: 'categories',
                title: 'All Categories | Rongbuti',
                loadComponent: () =>
                    import('./features/categories/categories').then(m => m.Categories)
            },

            // Search & Wishlist
            {
                path: 'search',
                title: 'Search Results | Rongbuti',
                loadComponent: productList,
                data: { title: 'Search Results', mode: 'search' }
            },
            {
                path: 'wishlist',
                title: 'My Wishlist | Rongbuti',
                loadComponent: () =>
                    import('./features/wishlist/wishlist').then(m => m.Wishlist)
            },

            // Authentication
            {
                path: 'login',
                title: 'Sign In | Rongbuti',
                data: { authMode: 'login' },
                loadComponent: authPage
            },
            {
                path: 'register',
                title: 'Create Account | Rongbuti',
                data: { authMode: 'register' },
                loadComponent: authPage
            },
            {
                path: 'forgot-password',
                title: 'Forgot Password | Rongbuti',
                data: { authMode: 'forgot-password' },
                loadComponent: authPage
            },

            // Customer Account
            {
                path: 'account',
                children: [
                    {
                        path: '',
                        pathMatch: 'full',
                        title: 'My Account | Rongbuti',
                        data: { accountView: 'overview' },
                        loadComponent: accountPage
                    },
                    {
                        path: 'orders/:invoice',
                        title: 'Order Details | Rongbuti',
                        data: { accountView: 'order-detail' },
                        loadComponent: accountPage
                    },
                    {
                        path: 'orders',
                        title: 'My Orders | Rongbuti',
                        data: { accountView: 'orders' },
                        loadComponent: accountPage
                    },
                    {
                        path: 'profile',
                        title: 'My Profile | Rongbuti',
                        data: { accountView: 'profile' },
                        loadComponent: accountPage
                    },
                    {
                        path: 'addresses',
                        title: 'Saved Addresses | Rongbuti',
                        data: { accountView: 'addresses' },
                        loadComponent: accountPage
                    },
                    {
                        path: 'change-password',
                        title: 'Change Password | Rongbuti',
                        data: { accountView: 'password' },
                        loadComponent: accountPage
                    }
                ]
            },

            // Order Tracking
            {
                path: 'order-tracking',
                title: 'Track Order | Rongbuti',
                loadComponent: () =>
                    import('./features/account/order-tracking')
                        .then(m => m.OrderTracking)
            },

            // Shopping Cart & Checkout
            {
                path: 'cart',
                title: 'Shopping Cart | Rongbuti',
                loadComponent: () =>
                    import('./features/cart/cart')
                        .then(m => m.Cart)
            },
            {
                path: 'checkout',
                title: 'Checkout | Rongbuti',
                loadComponent: () =>
                    import('./features/checkout/checkout')
                        .then(m => m.Checkout)
            },

            // Information Pages
            {
                path: 'support',
                title: 'Help & Support | Rongbuti',
                loadComponent: () =>
                    import('./features/information/support/support').then(m => m.Support)
            },
            {
                path: 'about',
                title: 'About Us | Rongbuti',
                loadComponent: () =>
                    import('./features/information/about/about').then(m => m.About)
            },
            {
                path: 'contact',
                title: 'Contact Us | Rongbuti',
                loadComponent: () =>
                    import('./features/information/contact/contact').then(m => m.Contact)
            },

            // Policy Pages
            {
                path: 'shipping-policy',
                title: 'Shipping Policy | Rongbuti',
                loadComponent: policyPage,
                data: { policyKey: 'shipping' }
            },
            {
                path: 'return-policy',
                title: 'Return & Refund Policy | Rongbuti',
                loadComponent: policyPage,
                data: { policyKey: 'returns' }
            },
            {
                path: 'terms-and-conditions',
                title: 'Terms & Conditions | Rongbuti',
                loadComponent: policyPage,
                data: { policyKey: 'terms' }
            },
            {
                path: 'privacy-policy',
                title: 'Privacy Policy | Rongbuti',
                loadComponent: policyPage,
                data: { policyKey: 'privacy' }
            },

            // 404 — Always Last
            {
                path: '**',
                title: 'Page Not Found | Rongbuti',
                loadComponent: () =>
                    import('./features/information/not-found/not-found').then(m => m.NotFound)
            }
        ]
    }
];