import type {MetadataRoute} from 'next';
import {db} from '../lib/db';
import {canonicalBase} from '../lib/search-metadata';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const paths=['/','/releases','/movies','/box-office','/videos','/gallery','/reviews','/publish-with-us','/advertise','/?section=movies','/?section=ott'];
 const fixed=paths.map(path=>({url:canonicalBase+path}));
 if(!db)return fixed;
 const client=db,sets=[['news_articles','article'],['movies','movie'],['people','celebrity'],['companies','studio'],['reviews','review'],['image_galleries','gallery'],['videos','videos']] as const;
 const results=await Promise.all(sets.map(async([table,prefix])=>{
  const items:MetadataRoute.Sitemap=[];for(let offset=0;offset<10000;offset+=1000){
   const result=await client.from(table).select('slug').eq('status','published').order('slug').range(offset,offset+999);
   if(result.error){console.error('Sitemap published content unavailable',table);break}
   for(const row of result.data||[])if(typeof row.slug==='string'&&row.slug.trim())items.push({url:canonicalBase+'/'+prefix+'/'+encodeURIComponent(row.slug)});
   if((result.data||[]).length<1000)break;
  }return items;
 }));
 return [...fixed,...results.flat()].slice(0,50000);
}
