import { extendTheme, type ThemeConfig } from '@chakra-ui/react';

const config: ThemeConfig = {
  initialColorMode: 'dark',
  useSystemColorMode: false,
};

const theme = extendTheme({
  config,
  fonts: {
    heading: 'var(--font-grotesk), system-ui, sans-serif',
    body: 'var(--font-grotesk), system-ui, sans-serif',
    mono: 'var(--font-mono), ui-monospace, monospace',
  },
  colors: {
    ink: {
      950: '#070A0E',
      900: '#0A0F15',
      850: '#0D131B',
      800: '#111923',
      750: '#16202C',
      700: '#1C2836',
      600: '#26333F',
    },
    mist: {
      100: '#E8EFF7',
      200: '#C9D6E4',
      300: '#A3B4C6',
      400: '#7C8CA0',
      500: '#5C6B7D',
    },
    lime: {
      300: '#D6FF8A',
      400: '#BEF264',
      500: '#A3E635',
      600: '#7FB824',
    },
    coral: {
      400: '#FF7A6B',
      500: '#F0553F',
    },
    amber: {
      400: '#FFC24B',
    },
  },
  styles: {
    global: {
      'html, body': {
        bg: 'ink.950',
        color: 'mist.200',
        fontSize: '13px',
        letterSpacing: '0.01em',
      },
      '::selection': { bg: 'lime.400', color: 'ink.950' },
      '*::-webkit-scrollbar': { width: '10px', height: '10px' },
      '*::-webkit-scrollbar-thumb': { background: '#1C2836', borderRadius: '999px' },
      '*::-webkit-scrollbar-track': { background: 'transparent' },
    },
  },
  components: {
    Table: {
      baseStyle: {
        th: {
          borderColor: 'ink.700',
          color: 'mist.400',
          fontSize: '10px',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          fontWeight: 600,
        },
        td: { borderColor: 'ink.750', fontSize: '13px' },
      },
    },
    Button: {
      baseStyle: { borderRadius: '8px', fontWeight: 600, fontSize: '12px' },
      variants: {
        solid: {
          bg: 'lime.400',
          color: 'ink.950',
          _hover: { bg: 'lime.300' },
          _active: { bg: 'lime.500' },
        },
        outline: {
          borderColor: 'ink.600',
          color: 'mist.200',
          _hover: { bg: 'ink.800', borderColor: 'ink.600' },
        },
        ghost: { color: 'mist.300', _hover: { bg: 'ink.800', color: 'mist.100' } },
      },
      defaultProps: { variant: 'outline' },
    },
    Input: {
      variants: {
        outline: {
          field: {
            bg: 'ink.900',
            borderColor: 'ink.700',
            fontSize: '13px',
            _hover: { borderColor: 'ink.600' },
            _focusVisible: { borderColor: 'lime.500', boxShadow: '0 0 0 1px #A3E635' },
          },
        },
      },
      defaultProps: { variant: 'outline' },
    },
    Select: {
      variants: {
        outline: {
          field: {
            bg: 'ink.900',
            borderColor: 'ink.700',
            fontSize: '13px',
            _focusVisible: { borderColor: 'lime.500', boxShadow: '0 0 0 1px #A3E635' },
          },
        },
      },
      defaultProps: { variant: 'outline' },
    },
    Badge: {
      baseStyle: {
        borderRadius: '4px',
        fontSize: '10px',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        fontWeight: 700,
        px: 2,
        py: 0.5,
      },
    },
    Tooltip: {
      baseStyle: {
        bg: 'ink.750',
        color: 'mist.100',
        fontSize: '11px',
        borderRadius: '6px',
        px: 2,
        py: 1,
      },
    },
  },
});

export default theme;
