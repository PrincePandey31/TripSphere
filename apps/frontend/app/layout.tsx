import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'TripSphere | Find your next stay',description:'Discover and reserve synthetic hotel stays with TripSphere.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
