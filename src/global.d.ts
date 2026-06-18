import React from 'react';

declare global {
    namespace JSX {
        interface IntrinsicElements {
            'iconify-icon': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
                icon?: string;
                class?: string;
                className?: string;
                width?: string | number;
                height?: string | number;
            }, HTMLElement>;
        }
    }
}

declare global {
    namespace React {
        namespace JSX {
            interface IntrinsicElements {
                'iconify-icon': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
                    icon?: string;
                    class?: string;
                    className?: string;
                    width?: string | number;
                    height?: string | number;
                }, HTMLElement>;
            }
        }
    }
}

// Vite `?raw` imports — returns the file content as a plain string
declare module '*.css?raw' {
    const content: string;
    export default content;
}
