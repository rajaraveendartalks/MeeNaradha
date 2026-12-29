import {db} from '../lib/db';
import type {Metadata} from 'next';
import {weekRange} from '../lib/discovery';
import {loadReleases} from '../lib/discovery-data';
import {defaultHomeSettings} from '../lib/homepage';
import {emptyHomeContent,loadHomeContent,loadPinnedStories,loadPinnedReviews,loadPublishedHomepage} from '../lib/homepage-data';
import {HomePageView} from './components/HomePageView';
import {emptyAdInventory,loadAdInventory} from '../lib/advertising';
export const dynamic='force-dynamic';
export async function generateMetadata({searchParams}:{searchParams:Promise<{section?:string}>}):Promise<Metadata>{const {section}=await searchParams;const titles:Record<string,string>={movies:'సినిమా వార్తలు',ott:'OTT అప్‌డేట్స్',celebrities:'సెలబ్రిటీ వార్తలు','box-office':'బాక్సాఫీస్',technology:'టెక్నాలజీ',politics:'రాజకీయాలు'};const valid=section&&titles[section];return {title:(valid||'తెలుగు సినిమా వార్తలు')+' | Mee Narada',description:valid?valid+' — Mee Narada తెలుగు వినోద వార్తలు':'Telugu cinema news, movie profiles, OTT updates and box-office reports.',alternates:{canonical:'https://www.meenarada.com/'+(valid?'?section='+encodeURIComponent(section!):'')},...(section&&!valid&&section!=='latest'?{robots:{index:false,follow:true}}:{})};}
export default async function Home({searchParams}:{searchParams:Promise<{section?:string}>}){
  const [{section='latest'},settings,content,adInventory]=await Promise.all([searchParams,db?loadPublishedHomepage(db):defaultHomeSettings(),db?loadHomeContent(db):emptyHomeContent(),db?loadAdInventory(db).catch(()=>emptyAdInventory()):emptyAdInventory()]);
  if(db)try{[content.pinned,content.reviewPins]=await Promise.all([loadPinnedStories(db,settings,content.news),loadPinnedReviews(db,settings,content.reviews)])}catch(error){content.contentError=true;console.error('Homepage pinned stories query failed',error)}
  const range=weekRange();const discovery=section==='latest'&&db?await loadReleases(db,range.start,range.end).catch(()=>({releases:[],error:true,platformError:false})):undefined;
  return <HomePageView settings={settings} content={content} section={section} adInventory={adInventory} discovery={discovery}/>;
}
