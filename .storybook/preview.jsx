import { INITIAL_VIEWPORTS } from 'storybook/viewport';
import '../src/app/globals.css';

const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    },
    viewport: {
      // `desktop` is a laptop screen. Use it instead of a rotated tablet: addon-vitest ignores `isRotated`.
      options: {
        ...INITIAL_VIEWPORTS,
        desktop: { name: 'Desktop', styles: { width: '1366px', height: '768px' }, type: 'desktop' },
      },
    },
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
        query: {},
      },
    },
    layout: 'fullscreen',
  },
  initialGlobals: {
    viewport: { value: 'mobile1', isRotated: false },
  },
  decorators: [
    // The page stories wrap themselves in the app's SidebarProvider and SidebarInset
    // (src/components/ui/sidebar), so this decorator adds only the story's description.
    (Story, context) => {
      const description = context.parameters?.description;

      return (
        <>
          {description && (
            <div className="px-4 py-2 mb-2 bg-sky-50 border-b-1 border-sky-600  text-sm leading-relaxed text-slate-700">
              <span className='font-semibold'>Description: </span>{description}
            </div>
          )}
          <Story />
        </>
      );
    },
  ],
};

export default preview;
