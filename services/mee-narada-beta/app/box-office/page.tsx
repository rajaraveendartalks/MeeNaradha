import type {Metadata} from 'next';
import Link from 'next/link';
import {db} from '../../lib/db';
import {loadBoxOffice,loadDiscoveryNews} from '../../lib/discovery-data';
import {CollectionsTable,NewsLinks} from '../components/DiscoveryCards';
import {PublicSiteHeader,PublicSiteFooter} from '../components/PublicSiteNavigation';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Box Office Collections & News | Mee Narada',description:'Reported box-office gross and net collections with periods, territories and sources, plus the latest film business news.',alternates:{canonical:'https://www.meenarada.com/box-office'}};
export default async function BoxOffice(){
 const [data,news]=await Promise.all([db?loadBoxOffice(db):{rows:[],error:true},db?loadDiscoveryNews(db,'box-office'):{articles:[],error:true}]);
 return <><PublicSiteHeader/><main className="wrap discovery-page"><nav aria-label="Discovery pages"><Link href="/">హోమ్</Link> · <Link href="/releases">Releases</Link> · <Link href="/movies">Movies</Link></nav><div className="discovery-heading"><span className="eyebrow">MEE NARADA · FILM BUSINESS</span><h1>బాక్సాఫీస్ వసూళ్లు</h1><p>Daily and period-based reported collections. Gross and net figures remain separate. Estimates may change.</p></div><section className="section-block"><div className="section-title"><h2>Collection tracker</h2></div>{data.error?<p className="notice" role="status">Collection data is temporarily unavailable.</p>:data.rows.length?<CollectionsTable rows={data.rows}/>:<div className="discovery-empty"><h2>No published collection records yet</h2><p>Browse the latest editorial coverage below.</p></div>}</section><section className="section-block"><div className="section-title"><h2>తాజా బాక్సాఫీస్ వార్తలు</h2><Link href="/?section=box-office">All Box Office news →</Link></div>{news.articles.length?<NewsLinks articles={news.articles}/>:<p className="muted">No published box-office news available.</p>}</section></main><PublicSiteFooter/></>;
}
