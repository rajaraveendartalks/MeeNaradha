import "./style.css";
import './fonts.css';
import './advertising.css';
import './reactions.css';
import './home-presets.css';
import './discovery.css';
import type {Metadata} from 'next';
import {db} from '../lib/db';
import {defaultTypography,loadTypography,typographyVariables} from '../lib/typography';
import AuthLinkRedirect from './components/AuthLinkRedirect';
export const metadata:Metadata={metadataBase:new URL("https://www.meenarada.com"),title:"Mee Narada | తెలుగు సినిమా వార్తలు",description:"తెలుగు సినిమా వార్తలు, ఫోటో గ్యాలరీలు మరియు OTT అప్‌డేట్స్",robots:process.env.VERCEL_ENV==="preview"?{index:false,follow:false}:{index:true,follow:true,googleBot:{"max-image-preview":"large"}},openGraph:{siteName:"Mee Narada",locale:"te_IN",type:"website",title:"Mee Narada | తెలుగు సినిమా వార్తలు",description:"తెలుగు సినిమా వార్తలు, ఫోటో గ్యాలరీలు మరియు OTT అప్‌డేట్స్",images:["/meenarada-logo.webp"]}};
export default async function Layout({children}:{children:React.ReactNode}){
  let fonts=defaultTypography;
  try{fonts=(await loadTypography(db)).config}catch{console.error('Website typography unavailable; using original settings')}
  return <html lang="te"><body style={typographyVariables(fonts) as React.CSSProperties}><AuthLinkRedirect/>{children}</body></html>
}
