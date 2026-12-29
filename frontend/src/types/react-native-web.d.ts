import 'react-native';

declare module 'react-native' {
  interface ViewProps {
    'aria-label'?: string;
    'aria-modal'?: boolean;
  }
  interface PressableProps {
    'aria-label'?: string;
    'aria-expanded'?: boolean;
  }
}
