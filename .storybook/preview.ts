import type { Preview } from '@storybook/react-vite';
import '../src/index.css';

const preview: Preview = {
  parameters: {
    backgrounds: { disable: true },
    layout: 'fullscreen',
    viewport: {
      viewports: {
        iphoneSE: { name: 'iPhone SE', styles: { width: '375px', height: '667px' } },
        iphone14: { name: 'iPhone 14', styles: { width: '390px', height: '844px' } },
        iphone14ProMax: { name: 'iPhone 14 Pro Max', styles: { width: '430px', height: '932px' } },
        pixel7: { name: 'Pixel 7', styles: { width: '412px', height: '915px' } },
        galaxyS23: { name: 'Galaxy S23', styles: { width: '360px', height: '780px' } },
        ipadMini: { name: 'iPad Mini', styles: { width: '768px', height: '1024px' } },
        ipadPro: { name: 'iPad Pro 12.9"', styles: { width: '1024px', height: '1366px' } },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: { test: 'todo' },
  },
  decorators: [
    (Story) => {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#060608';
      return Story();
    },
  ],
};

export default preview;