import { Routes } from '@angular/router';

const placeholder = () =>
    import(
        './shared/components/placeholder-page/placeholder-page'
    ).then(m => m.PlaceholderPage);

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./layouts/main-layout/main-layout')
                .then(m => m.MainLayout),

        children: [
            {
                path: '',
                pathMatch: 'full',
                title: 'Rongbuti Store',
                loadComponent: () =>
                    import('./features/home/home')
                        .then(m => m.Home)
            },
            {
                path: 'new-arrivals',
                title: 'New Arrivals | Rongbuti',
                loadComponent: placeholder,
                data: { title: 'New Arrivals' }
            },
            {
                path: 'trending',
                title: 'Trending | Rongbuti',
                loadComponent: placeholder,
                data: { title: 'Trending Products' }
            },
            {
                path: 'fashion',
                loadComponent: placeholder,
                data: { title: 'Fashion' }
            },
            {
                path: 'electronics',
                loadComponent: placeholder,
                data: { title: 'Electronics' }
            },
            {
                path: 'offers',
                loadComponent: placeholder,
                data: { title: 'Special Offers' }
            },
            {
                path: 'category/:slug',
                loadComponent: placeholder,
                data: { title: 'Category' }
            },
            {
                path: 'search',
                loadComponent: placeholder,
                data: { title: 'Search Results' }
            },
            {
                path: 'wishlist',
                loadComponent: placeholder,
                data: { title: 'My Wishlist' }
            },
            {
                path: 'login',
                loadComponent: placeholder,
                data: { title: 'Login' }
            },
            {
                path: 'register',
                loadComponent: placeholder,
                data: { title: 'Create Account' }
            },
            {
                path: 'order-tracking',
                loadComponent: placeholder,
                data: { title: 'Track Your Order' }
            },
            {
                path: 'support',
                loadComponent: placeholder,
                data: { title: 'Help & Support' }
            },
            {
                path: '**',
                loadComponent: placeholder,
                data: { title: 'Page Not Found' }
            },
            {
                path: 'about',
                title: 'About Us | Rongbuti',
                loadComponent: placeholder,
                data: {
                    title: 'About Us'
                }
            },
            {
                path: 'contact',
                title: 'Contact Us | Rongbuti',
                loadComponent: placeholder,
                data: {
                    title: 'Contact Us'
                }
            },
            {
                path: 'shipping-policy',
                title: 'Shipping Policy | Rongbuti',
                loadComponent: placeholder,
                data: {
                    title: 'Shipping Policy'
                }
            },
            {
                path: 'return-policy',
                title: 'Return & Refund Policy | Rongbuti',
                loadComponent: placeholder,
                data: {
                    title: 'Return & Refund Policy'
                }
            },
            {
                path: 'terms-and-conditions',
                title: 'Terms & Conditions | Rongbuti',
                loadComponent: placeholder,
                data: {
                    title: 'Terms & Conditions'
                }
            },
            {
                path: 'cart',
                title: 'Shopping Cart | Rongbuti',
                loadComponent: () =>
                    import('./features/cart/cart').then(m => m.Cart)
            },
            {
                path: 'checkout',
                title: 'Checkout | Rongbuti',
                loadComponent: placeholder,
                data: { title: 'Checkout' }
            },
            {
                path: 'categories',
                title: 'All Categories | Rongbuti',
                loadComponent: placeholder,
                data: {
                    title: 'Shop By Category'
                }
            },
            {
                path: 'privacy-policy',
                title: 'Privacy Policy | Rongbuti',
                loadComponent: placeholder,
                data: {
                    title: 'Privacy Policy'
                }
            }
        ]
    }
];