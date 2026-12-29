import Link from 'next/link';
import type {Metadata} from 'next';
import {cache} from 'react';
import {canonicalBase} from '../../../lib/search-metadata';
import {notFound} from 'next/navigation';
import {db} from '../../../lib/db';
import {videoTitle,videoCategory,effectiveVideoType,videoThumbnail,youtubeId} from '../../../lib/public-videos';
import {PublicSiteHeader as VideoHeader,PublicSiteFooter} from '../../components/PublicSiteNavigation';
export const dynamic='force-dynamic';
const getVideo=cache(async(slug:string)=>{
 if(!db)throw new Error('Video service unavailable');
 // Preserve exact legacy slugs before trying bounded decoding of hosted params.
 const candidates=[slug];
 for(let depth=0;depth<2;depth++){
  try{const decoded=decodeURIComponent(candidates[candidates.length-1]);if(candidates.includes(decoded))break;candidates.push(decoded)}catch{break}
 }
 const legacySpaces=candidates[candidates.length-1].replace(/\+/g,' ');
 if(!candidates.includes(legacySpaces))candidates.push(legacySpaces);
 let video=null;
 for(const candidate of candidates){
  const result=await db.from('videos').select('id,slug,title_te,title_en,thumbnail_url,content_type,external_id,video_url,description_te,description_en,published_at,duration_seconds').eq('status','published').eq('slug',candidate).maybeSingle();
  if(result.error)throw new Error('Unable to load video');
  if(result.data){video=result.data;break}
 }
 return video;
});
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const video=await getVideo((await params).slug);if(!video)return {title:'Video not found | Mee Narada',robots:{index:false,follow:false}};const title=videoTitle(video),description=(video.description_te||video.description_en||title).replace(/\s+/g,' ').slice(0,170),url=canonicalBase+'/videos/'+encodeURIComponent(video.slug),thumbnail=videoThumbnail(video);return {title:title+' | Mee Narada',description,alternates:{canonical:url},openGraph:{title,description,url,siteName:'Mee Narada',...(thumbnail?{images:[thumbnail]}:{})},twitter:{card:thumbnail?'summary_large_image':'summary',title,description}}}
export default async function Video({params}:{params:Promise<{slug:string}>}){
 const video=await getVideo((await params).slug);if(!video)notFound();
 const embedId=youtubeId(video),videoType=effectiveVideoType(video);
 const originalUrl=typeof video.video_url==='string'&&/^https:\/\//i.test(video.video_url)?video.video_url:null;
 return <><VideoHeader/><main className="detail public-video-detail"><nav aria-label="Breadcrumb"><Link href="/videos">← Videos</Link></nav><p className="category-label">{videoCategory(videoType)}</p><h1>{videoTitle(video)}</h1>{embedId?<div className="video-embed"><iframe src={'https://www.youtube-nocookie.com/embed/'+embedId} title={videoTitle(video)} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div>:<p className="notice">Watch this video on the original channel using the link below.</p>}{(video.description_te||video.description_en)&&<p className="public-video-description">{video.description_te||video.description_en}</p>}<div className="actions">{originalUrl&&<a className="btn" href={originalUrl} target="_blank" rel="noopener noreferrer">Watch original video ↗</a>}<Link className="btn secondary" href={'/videos?category='+(videoType||'all')}>More {videoCategory(videoType)} →</Link></div></main><PublicSiteFooter/></>;
}
