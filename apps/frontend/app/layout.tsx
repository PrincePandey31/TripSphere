import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata={title:'TripSphere | Find your next stay',description:'Synthetic travel catalog and reservation platform foundation'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
