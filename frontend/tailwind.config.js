/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'befa-teal': '#e6f3f3', // Light teal background
                'befa-dark': '#0f4c5c', // Darker teal for text/buttons
            }
        },
    },
    plugins: [],
}
