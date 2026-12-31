/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pink: '#F8DCE8',
        lavender: '#E7DFFC',
        cream: '#FFF5E9',
        peach: '#FFDCCB',
        plum: '#59435F',
        midnight: '#2B1B45',
        caramel: '#B87D58',
      },
      fontFamily: {
        heading: ['Fredoka', 'system-ui', 'sans-serif'],
        body: ['Quicksand', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
