import {PublicSiteHeader,PublicSiteFooter} from "../../components/PublicSiteNavigation";
import type {Metadata} from "next";
import ArticleShare from "../../components/ArticleShare";
import ArticleAnalytics from "../../components/ArticleAnalytics";
import ArticleReactions from "../../components/ArticleReactions";
import {cache} from "react";
import {notFound} from "next/navigation";
import {ArticleContent} from "../../components/ArticleContent";
import {db,titleOf} from "../../../lib/db";
import {loadPublishedArticle,type ArticleRecord} from '../../../lib/article-routing';
import {articleText,preferredArticleBody} from "../../../lib/rich-content";
import {loadArticleSidebar} from '../../../lib/article-layout';
import {emptyAdInventory,loadAdInventory} from '../../../lib/advertising';
import {categorySlug,findCategory,loadCategories} from '../../../lib/site-management';
import AdSlot from '../../components/AdSlot';
import ArticleSidebar from '../../components/ArticleSidebar';
import {loadArticleEntities,entityCandidateText} from '../../../lib/article-entities';
import {safeHttps} from '../../../lib/discovery';
import {jsonLd} from '../../../lib/search-metadata';
export const dynamic="force-dynamic";
const getArticle=cache(async(slug:string):Promise<ArticleRecord|null>=>{
  if(!db)throw new Error('The article service is temporarily unavailable.');
  return loadPublishedArticle(db,slug);
});
const siteUrl="https://www.meenarada.com";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const article=await getArticle((await params).slug);
  if(!article)return {title:"Article not found | Mee Narada",robots:{index:false,follow:false}};
  const title=titleOf(article),description=(article.dek_te||article.dek_en||articleText(preferredArticleBody(article.body_te,article.body_en))).replace(/\s+/g," ").slice(0,160),url=siteUrl+"/article/"+encodeURIComponent(article.slug);
  return {title:title+" | Mee Narada",description,alternates:{canonical:url},openGraph:{type:"article",title,description,url,siteName:"Mee Narada",...(article.hero_image_url?{images:[article.hero_image_url]}:{})},twitter:{card:article.hero_image_url?"summary_large_image":"summary",title,description}};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const article=await getArticle((await params).slug);if(!article)notFound();
  const title=titleOf(article),url=siteUrl+"/article/"+encodeURIComponent(article.slug);
  const body=preferredArticleBody(article.body_te,article.body_en,article.dek_te);
  const source=safeHttps(article.source_url);
  const schema={"@context":"https://schema.org","@type":"NewsArticle",mainEntityOfPage:url,headline:title,inLanguage:article.headline_te?"te-IN":"en-IN",publisher:{"@type":"Organization",name:"Mee Narada",url:siteUrl},...(article.published_at?{datePublished:article.published_at}:{}),...(article.updated_at&&article.published_at&&article.updated_at>=article.published_at?{dateModified:article.updated_at}:{}),...(article.hero_image_url?{image:[article.hero_image_url]}:{})};
  const [sections,inventory,categories,entities]=await Promise.all([db?loadArticleSidebar(db,article.id).catch(()=>[]):[],db?loadAdInventory(db).catch(()=>emptyAdInventory()):emptyAdInventory(),db?loadCategories(db).catch(()=>[]):[],db&&article.auto_link_entities!==false?loadArticleEntities(db,entityCandidateText(title,body)).catch(()=>[]):[]]);
  const category=findCategory(categories,article.category)?.slug||categorySlug(article.category||'');
  return <><PublicSiteHeader/><ArticleAnalytics articleId={article.id}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/><main className="article-page"><AdSlot inventory={inventory} placement="article_header" articleId={article.id} category={category}/><div className="article-columns"><article className="detail"><span className="pill">{article.category||"NEWS"}</span><h1>{title}</h1><div className="article-byline">{article.published_at&&<time dateTime={article.published_at}>Published {new Date(article.published_at).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"})}</time>}{(article.source_name||source)&&<> · Source: {source?<a href={source} rel="noopener noreferrer" target="_blank">{article.source_name||"Original source"}</a>:article.source_name}</>}</div>{article.hero_image_url&&<img className="hero" src={article.hero_image_url} alt={title}/>}<ArticleContent value={body} entities={entities} autoLinkEntities={article.auto_link_entities!==false} inlineAd={<AdSlot inventory={inventory} placement="article_inline" articleId={article.id} category={category}/>}/><ArticleReactions key={"reactions-"+article.id} articleId={article.id}/><ArticleShare key={article.id} articleId={article.id} title={title} url={url} image={article.hero_image_url}/></article><aside className="article-sidebar"><AdSlot inventory={inventory} placement="article_sidebar" articleId={article.id} category={category}/><ArticleSidebar sections={sections}/></aside></div></main><PublicSiteFooter/></>;
}
