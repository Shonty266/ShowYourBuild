/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#03045e',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                heading: ['DM Sans', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
