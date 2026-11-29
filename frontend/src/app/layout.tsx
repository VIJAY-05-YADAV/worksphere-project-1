import type { Metadata } from 'next'; import './globals.css';
export const metadata: Metadata={title:'WorkSphere | Project Workspace',description:'Multi-tenant project management and workflow platform'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
