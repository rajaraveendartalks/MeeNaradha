import type {SupabaseClient} from '@supabase/supabase-js';
import {cleanFilter,isBoxOfficeStory,safeHttps,type Release} from './discovery';
import {homeArticleColumns} from './homepage-data';
import type {Article} from './db';
export type PublicMovie={id:string;slug:string;title_en:string;title_te:string|null;poster_url:string|null;release_date:string|null;language_code:string|null;synopsis_te:string|null;synopsis_en:string|null;status:string};
type OttMovie=Pick<PublicMovie,'slug'|'poster_url'|'language_code'|'status'>;
type OttTitle={id:string;slug:string;title_en:string;title_te:string|null;release_date:string|null;status:string;movie:OttMovie|OttMovie[]|null};
type Platform={name_en:string;name_te:string|null};
type Availability={ott_title_id:string;available_from:string|null;available_until:string|null;platform:Platform|Platform[]|null};
const first=<T,>(row:T|T[]|null|undefined):T|null=>Array.isArray(row)?row[0]||null:row||null;
export const movieColumns='id,slug,title_te,title_en,poster_url,release_date,language_code,synopsis_te,synopsis_en,status';
export function releaseRows(movies:PublicMovie[],ott:OttTitle[],availability:Availability[]):Release[]{
 const result:Release[]=[];
 for(const m of movies)if(m.status==='published'&&m.release_date)result.push({id:'movie:'+m.id,title:m.title_te||m.title_en,titleEn:m.title_en,date:m.release_date,kind:'theatre',language:m.language_code,poster:safeHttps(m.poster_url),href:'/movie/'+encodeURIComponent(m.slug),platforms:[]});
 for(const o of ott)if(o.status==='published'&&o.release_date){
  const m=first(o.movie),linked=m?.status==='published'?m:null;
  const platforms=[...new Set(availability.filter(a=>a.ott_title_id===o.id&&(!a.available_from||a.available_from<=o.release_date!)&&(!a.available_until||a.available_until>=o.release_date!)).map(a=>first(a.platform)?.name_en).filter((name):name is string=>Boolean(name)))].sort();
  result.push({id:'ott:'+o.id,title:o.title_te||o.title_en,titleEn:o.title_en,date:o.release_date,kind:'ott',language:linked?.language_code||null,poster:safeHttps(linked?.poster_url),href:linked?'/movie/'+encodeURIComponent(linked.slug):null,platforms});
 }
 return result.sort((a,b)=>a.date.localeCompare(b.date)||a.titleEn.localeCompare(b.titleEn));
}
export async function loadReleases(client:SupabaseClient,start:string,end:string){
 const [m,o]=await Promise.all([
  client.from('movies').select(movieColumns).eq('status','published').gte('release_date',start).lte('release_date',end).order('release_date').limit(150),
  client.from('ott_titles').select('id,slug,title_te,title_en,release_date,status,movie:movies!ott_titles_movie_id_fkey(slug,poster_url,language_code,status)').eq('status','published').gte('release_date',start).lte('release_date',end).order('release_date').limit(150)
 ]);
 const movies=(m.data||[]) as PublicMovie[],ott=(o.data||[]) as unknown as OttTitle[];
 let availability:Availability[]=[],platformError=false;
 if(ott.length){const result=await client.from('ott_availability').select('ott_title_id,available_from,available_until,platform:ott_platforms(name_en,name_te)').eq('region_code','IN').in('ott_title_id',ott.map(a=>a.id));availability=(result.data||[]) as unknown as Availability[];platformError=Boolean(result.error)}
 return {releases:releaseRows(movies,ott,availability),error:Boolean(m.error||o.error),platformError};
}
export async function loadMovies(client:SupabaseClient,search='',language='',page=1){
 const term=cleanFilter(search);
 let q=client.from('movies').select(movieColumns,{count:'exact'}).eq('status','published').order('release_date',{ascending:false,nullsFirst:false}).order('id',{ascending:false}).range((page-1)*24,page*24-1);
 if(term)q=q.or('title_en.ilike.%'+term+'%,title_te.ilike.%'+term+'%');
 if(language)q=q.eq('language_code',language);
 const result=await q;return {movies:(result.data||[]) as PublicMovie[],count:result.count||0,error:Boolean(result.error)};
}
export type Collection={id:string;territory:string;period_type:string;period_start:string;period_end:string|null;gross_amount:number|string|null;net_amount:number|string|null;distributor_share:number|string|null;currency_code:string;source_name:string|null;source_url:string|null;is_estimate:boolean;movie:Pick<PublicMovie,'title_te'|'title_en'|'slug'|'status'>};
export async function loadBoxOffice(client:SupabaseClient,movieId?:string){
 let query=client.from('box_office').select('id,territory,period_type,period_start,period_end,gross_amount,net_amount,distributor_share,currency_code,source_name,source_url,is_estimate,movie:movies!inner(title_te,title_en,slug,status)').eq('movie.status','published').order('period_start',{ascending:false}).order('id',{ascending:false}).limit(100);
 if(movieId)query=query.eq('movie_id',movieId);
 const collections=await query;
 const rows=((collections.data||[]) as unknown as (Omit<Collection,'movie'>&{movie:Collection['movie']|Collection['movie'][]})[]).flatMap(row=>{const movie=first(row.movie); return movie?.status==='published'?[{...row,movie}]:[]});
 return {rows,error:Boolean(collections.error)};
}
export async function loadDiscoveryNews(client:SupabaseClient,kind:'box-office'|'releases'){
 const result=await client.from('news_articles').select(homeArticleColumns).eq('status','published').order('published_at',{ascending:false,nullsFirst:false}).order('id',{ascending:false}).limit(180);
 const articles=(result.data||[]) as Article[];
 return {articles:articles.filter(a=>kind==='box-office'?isBoxOfficeStory(a):/ott/i.test(a.category||'')).slice(0,12),error:Boolean(result.error)};
}
