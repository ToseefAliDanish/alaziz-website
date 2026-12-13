import {useEffect} from 'react';import {SITE,SERVICES} from '../shared/content.js';
export const headStore={v:null};
export const abs=p=>SITE.url+p;
export const cld=(u,w=800)=>u&&u.includes('res.cloudinary.com')?u.replace('/upload/',`/upload/f_auto,q_auto,w_${w}/`):u;
export const orgLd={'@context':'https://schema.org','@type':'Organization',name:SITE.name,url:SITE.url,logo:abs('/img/logo.png'),email:SITE.email,telephone:SITE.phone,sameAs:SITE.social};
export const bizLd={'@context':'https://schema.org','@type':'ProfessionalService',name:SITE.name,url:SITE.url,image:abs('/img/hero.webp'),telephone:SITE.phone,email:SITE.email,priceRange:'$$',
 areaServed:['GB','DE','NL','SE','NO','DK','FI','IE'],address:SITE.offices.map(o=>({'@type':'PostalAddress',addressLocality:o.city,addressCountry:o.country,...(o.street?{streetAddress:o.street}:{})}))};
export const siteLd={'@context':'https://schema.org','@type':'WebSite',name:SITE.name,url:SITE.url,inLanguage:'en-GB'};
export const crumbs=items=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([n,p],i)=>({'@type':'ListItem',position:i+1,name:n,item:abs(p)}))});
export const faqLd=f=>({'@context':'https://schema.org','@type':'FAQPage',mainEntity:f.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
export function Seo({title,desc,path,type='website',image='/img/hero.webp',ld=[],noindex=false,published,modified}){
 const m={title,desc,path,type,image,ld,noindex,published,modified};
 if(typeof window==='undefined')headStore.v=m;
 useEffect(()=>{document.title=title;const set=(sel,attr,val)=>{let e=document.head.querySelector(sel);if(!e){e=document.createElement(sel.startsWith('link')?'link':'meta');attr.forEach(([k,v])=>e.setAttribute(k,v));document.head.appendChild(e)}e.setAttribute(sel.startsWith('link')?'href':'content',val)};
  set('meta[name="description"]',[['name','description']],desc);set('link[rel="canonical"]',[['rel','canonical']],abs(path));set('meta[property="og:title"]',[['property','og:title']],title);set('meta[property="og:url"]',[['property','og:url']],abs(path))},[title,desc,path]);
 return null;}
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
export function headHtml(m){const url=abs(m.path),img=m.image.startsWith('http')?m.image:abs(m.image);
 const t=(k,v,attr='name')=>`<meta ${attr}="${k}" content="${esc(v)}">`;
 return [`<title>${esc(m.title)}</title>`,t('description',m.desc),m.noindex?t('robots','noindex,nofollow'):t('robots','index,follow,max-image-preview:large'),`<link rel="canonical" href="${url}">`,
 ...['en-GB','en-US','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${url}">`),
 `<link rel="alternate" type="application/rss+xml" title="${SITE.name} Blog" href="${abs('/rss.xml')}">`,
 t('og:type',m.type,'property'),t('og:site_name',SITE.name,'property'),t('og:title',m.title,'property'),t('og:description',m.desc,'property'),t('og:url',url,'property'),t('og:image',img,'property'),t('og:locale','en_GB','property'),
 t('twitter:card','summary_large_image'),t('twitter:title',m.title),t('twitter:description',m.desc),t('twitter:image',img),
 ...(m.published?[t('article:published_time',m.published,'property'),t('article:modified_time',m.modified||m.published,'property')]:[]),
 ...m.ld.map(o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`)].join('\n');}
export const serviceLd=s=>({'@context':'https://schema.org','@type':'Service',name:s.name,description:s.desc,serviceType:s.catName,provider:{'@type':'Organization',name:SITE.name,url:SITE.url},areaServed:['GB','DE','NL','SE','NO','DK','FI','IE'],url:abs('/services/'+s.slug)});
