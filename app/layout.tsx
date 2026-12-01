import type { Metadata } from 'next';
import './styles.css';
export const metadata: Metadata = {title: 'Another — your next place to think',description: 'Download Another for desktop and mobile.',alternates:{languages:{en:'/en',fr:'/fr'}}};
export default function Layout({children}:{children:React.ReactNode}) { return children; }
