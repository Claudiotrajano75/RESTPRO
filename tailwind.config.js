import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Poppins', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                cobalt: {
                    50: '#ecf6fc',
                    100: '#d5ebf9',
                    200: '#aed9f1',
                    300: '#75c0e7',
                    400: '#35a2da',
                    500: '#1b88c6',
                    600: '#136da8',
                    700: '#003366',
                    800: '#0f4873',
                    900: '#113c5f',
                    950: '#0b2640',
                },
            },
        },
    },

    plugins: [forms],
};
