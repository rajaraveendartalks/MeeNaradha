import type {Metadata} from 'next';
import Link from 'next/link';
import {db} from '../../lib/db';
import {cleanFilter,languageNames} from '../../lib/discovery';
import {loadMovies} from '../../lib/discovery-data';
import {MovieCard} from '../components/DiscoveryCards';
import {PublicSiteHeader,PublicSiteFooter} from '../components/PublicSiteNavigation';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Movie Directory | Mee Narada',description:'Discover published movie profiles, release dates, posters and related news.',alternates:{canonical:'https://www.meenarada.com/movies'}};
export default async function Movies({searchParams}:{searchParams:Promise<{q?:string;language?:string;page?:string}>}){
 const p=await searchParams,q=cleanFilter(p.q),language=p.language&&/^[a-z]{2,3}$/.test(p.language)?p.language:'',page=Math.max(1,Math.min(500,Math.trunc(Number(p.page)||1)));
 const data=db?await loadMovies(db,q,language,page):{movies:[],count:0,error:true};
 const href=(n:number)=>'/movies?'+new URLSearchParams({q,language,page:String(n)}).toString();
 return <><PublicSiteHeader/><main className="wrap discovery-page"><nav aria-label="Discovery pages"><Link href="/">హోమ్</Link> · <Link href="/releases">Releases</Link> · <Link href="/box-office">Box Office</Link></nav><div className="discovery-heading"><span className="eyebrow">MEE NARADA · MOVIE DIRECTORY</span><h1>సినిమాలు</h1><p>సినిమా ప్రొఫైల్స్, విడుదల తేదీలు, పోస్టర్లు మరియు సంబంధిత వార్తలు.</p></div><form className="discovery-form" action="/movies"><label>Search movies<input type="search" name="q" defaultValue={q} placeholder="సినిమా పేరు / Movie name"/></label><label>Language<select name="language" defaultValue={language}><option value="">All languages</option>{Object.entries(languageNames).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><button className="btn">Search</button></form>{data.error?<p className="notice" role="status">Movie profiles temporarily unavailable.</p>:<><p className="muted">{data.count} published movie profiles</p>{data.movies.length?<div className="discovery-movie-grid">{data.movies.map(m=><MovieCard key={m.id} movie={m}/>)}</div>:<div className="discovery-empty"><h2>సినిమాలు లేవు</h2><p>No published movies match your search.</p></div>}<nav className="discovery-pagination" aria-label="Movie pages">{page>1&&<Link className="btn secondary" href={href(page-1)}>← Previous</Link>}{page*24<data.count&&<Link className="btn secondary" href={href(page+1)}>Next →</Link>}</nav></>}<Link href="/?section=movies">Latest cinema news →</Link></main><PublicSiteFooter/></>;
}
