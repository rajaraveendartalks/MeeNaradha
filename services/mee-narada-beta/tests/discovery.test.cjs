const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
for(const extension of ['.ts','.tsx'])require.extensions[extension]=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,filename);
const d=require('../lib/discovery.ts'),data=require('../lib/discovery-data.ts'),seo=require('../lib/search-metadata.ts'),videos=require('../lib/public-videos.ts'),home=require('../lib/homepage.ts');
test('calendar uses Indian Monday-Sunday date boundaries, and never invents a date',()=>{
 assert.deepEqual(d.weekRange(0,new Date('2026-12-27T19:00:00Z')),{start:'2026-12-28',end:'2027-01-03',today:'2026-12-28'});
 assert.equal(d.weekRange(1,new Date('2026-12-27T19:00:00Z')).start,'2027-01-04');
 assert.equal(d.parseWeek('900'),12);
 const m={id:'1',slug:'film',title_en:'Film',title_te:'సినిమా',release_date:'2026-12-30',status:'published',language_code:'te',poster_url:null};
 const ott={id:'2',slug:'film-ott',title_en:'Film',title_te:null,release_date:'2027-01-02',status:'published',movie:{slug:'film',status:'published',language_code:'te',poster_url:null}};
 const availability=[{ott_title_id:'2',available_from:'2027-01-02',available_until:null,platform:{name_en:'Netflix'}},{ott_title_id:'2',available_from:'2027-01-05',available_until:null,platform:{name_en:'Future'}}];
 const rows=data.releaseRows([m,{...m,id:'draft',status:'draft'},{...m,id:'undated',release_date:null}], [ott,{...ott,id:'private',status:'draft'}],availability);
 assert.equal(rows.length,2);assert.equal(rows[0].kind,'theatre');assert.equal(rows[1].kind,'ott');assert.deepEqual(rows[1].platforms,['Netflix']);assert.equal(rows[1].href,'/movie/film');
});
test('box office credit and amounts are distinct from general news',()=>{
 const a={category:'movies',headline_en:'Mohanlal Grosses ₹73 Crore',headline_te:null,status:'published',id:'1',slug:'a'};
 assert(d.isBoxOfficeStory(a));assert(d.isBoxOfficeStory({category:'movies',headline_te:'బాక్సాఫీస్ వసూళ్లు',headline_en:null}));
 assert(!d.isBoxOfficeStory({category:'movies',headline_en:'Film first look released'}));
 assert.equal(d.formatMoney(736500000,'INR'),'₹73.65 Cr');assert.equal(d.formatMoney(null,'INR'),'—');assert.equal(d.formatMoney(0,'INR'),'₹0.00');
 const section={id:'box-office',limit:10,enabled:true,preset:'compact',selection:'automatic'};
 assert.equal(home.sectionStories(section,[a]).length,1);
 assert.equal(home.sectionStories({...section,selection:'curated',storyIds:['1']},[a]).length,0);
});
test('legacy video labels inferred only from explicit text; explicit classifications take priority',()=>{
 const v={id:'id',slug:'movie',title_te:null,title_en:'MYSAA Teaser',content_type:null,thumbnail_url:null};
 assert.equal(videos.effectiveVideoType(v),'trailer');
 assert.equal(videos.effectiveVideoType({...v,title_en:'Bhale Koduku',description_en:'The short film Bhale Koduku portrays a family'}),'short_film');
 assert.equal(videos.effectiveVideoType({...v,title_en:'Thulabharam'}),null);
 assert.equal(videos.effectiveVideoType({...v,title_en:'Teaser',content_type:'song'}),'song');
 assert.equal(seo.xmlEscape('A & <B>'),'A &amp; &lt;B&gt;');
 assert(!seo.jsonLd({headline:'</script><script>alert(1)</script>'}).includes('<'));
 assert.equal(d.safeHttps('javascript:alert(1)'),null);
});
test('discovery strip renders honest empty state, links and real release cards',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
 const original=Module._load;Module._load=function(request,parent,isMain){if(request==='next/link')return {__esModule:true,default:({href,children,...props})=>React.createElement('a',{href,...props},children)};return original.call(this,request,parent,isMain)};
 try{const {DiscoveryStrip}=require('../app/components/DiscoveryCards.tsx');
 const empty=renderToStaticMarkup(React.createElement(DiscoveryStrip,{releases:[]}));
 assert(empty.includes('/releases'));assert(empty.includes('/movies'));assert(empty.includes('/box-office'));assert(empty.includes('ఇంకా ప్రచురించిన విడుదల తేదీలు లేవు'));
 const full=renderToStaticMarkup(React.createElement(DiscoveryStrip,{releases:[{id:'1',title:'Film',titleEn:'Film',date:'2026-12-29',kind:'theatre',language:'te',poster:null,href:'/movie/film',platforms:[]}]}));
 assert(full.includes('/movie/film'));assert(full.includes('THEATRES'));
 }finally{Module._load=original}
});
