import type {MetadataRoute} from 'next';
import {canonicalBase} from '../lib/search-metadata';
export default function robots():MetadataRoute.Robots{
 if(process.env.VERCEL_ENV==='preview')return {rules:{userAgent:'*',disallow:'/'}};
 return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/admin/','/design/','/api/']},sitemap:[canonicalBase+'/sitemap.xml',canonicalBase+'/news-sitemap.xml']};
}
