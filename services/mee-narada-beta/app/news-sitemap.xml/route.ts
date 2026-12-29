import {db} from '../../lib/db';
import {canonicalBase,xmlEscape as e} from '../../lib/search-metadata';
export const dynamic='force-dynamic';
export async function GET(){
 const header='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">';
 const now=new Date(),cutoff=new Date(now.getTime()-48*60*60*1000).toISOString();
 if(!db)return new Response(header+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8'}});
 const result=await db.from('news_articles').select('slug,headline_en,headline_te,published_at').eq('status','published').gte('published_at',cutoff).lte('published_at',now.toISOString()).order('published_at',{ascending:false}).limit(1000);
 if(result.error)return new Response('News sitemap temporarily unavailable',{status:503});
 const rows=(result.data||[]).filter(r=>r.published_at&&r.slug&&(r.headline_te||r.headline_en)).map(r=>'<url><loc>'+e(canonicalBase+'/article/'+encodeURIComponent(r.slug))+'</loc><news:news><news:publication><news:name>Mee Narada</news:name><news:language>'+(r.headline_te?'te':'en')+'</news:language></news:publication><news:publication_date>'+e(r.published_at)+'</news:publication_date><news:title>'+e(r.headline_te||r.headline_en)+'</news:title></news:news></url>');
 return new Response(header+rows.join('')+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=300'}});
}
