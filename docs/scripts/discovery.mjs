import {localizedData} from '../assets/js/locale-data.js';
import {renderTalk} from './talk-record.mjs';

// Only these single-language records are public, indexable additions to the bilingual routes.
// Keep print files, duplicate entrypoints and verification files out of both maps.
export const records = ['wang-qianhui.html', 'talk/coscon26.html', 'sitemap.html'];
const [profilePath, talkPath, mapPath] = records;
// Stable publication times of the original profile and its latest editorial revision.
// ProfilePage requires a DateTime, including the UTC offset. A date alone suits the feeds.
const profileCreated = '2026-11-21T15:34:41+08:00';
const revised = '2026-12-29T17:26:45+08:00';
const updated = revised.slice(0,10);
const brand = '王乾辉（Tem）';
const studio = '腾魄斯特软件开发工作室';
const role = '游戏与 AI 产品策划、独立开发者';
const agenda = 'https://www.bagevent.com/event/9280412';
const talkTitle = "王乾辉在 COSCon'26 分享《安药智能药盒》";
const talkDate = '2026 年 11 月 14 日';
const conference = "第十一届中国开源年会（COSCon'26）";
const speaker = conference+' AI for Healthcare 论坛讲师';
const presentation = '开盒时，传感器能记录动作，却不能判断人是否服了药。王乾辉在分享中介绍了安药团队如何把取药、本人确认和家属端提醒分开设计，并让药盒、手表与 App 同步记录。';
const projects = [
  ['yuanmo', '元末逐鹿', '策略游戏', '我负责团队的产品策划与核心玩法设计。玩家用自然语言下达政令，下一回合就能看到各派系的反应。'],
  ['anyao', '安药智能药盒', '开源硬件', '我在团队里负责硬件设计与开发。药盒记录开盖动作，用户另行确认，手表和 App 再同步这两种记录。'],
  ['dafeiyu', '大肥鱼 · 本地伴侣', '本地 AI', '我独立开发了一款在自己电脑上运行的 AI 伴侣。它通过 QQ 接续之前的对话，也能记住约好的提醒。']
];
const pretty = object => JSON.stringify(object, null, 2)+'\n';
const ld = object => JSON.stringify(object).replace(/</g,'\\u003c');

export function discovery({origin, basePath, data, esc, resource}) {
  const path = relative => basePath+relative;
  const url = relative => origin+path(relative);
  const github = data.profile.links.find(link => link.url.startsWith('https://github.com/')).url;
  const profile = url(profilePath), talk = url(talkPath), site = url('');
  const id = profile+'#person', siteId = site+'#website';
  const cover = 'assets/images/tem5-field.webp';
  const saig = data.profile.resume.recognition.find(record => record.id==='saig');
  const sources = saig.evidence.sources;
  const summary = `${brand}是${role}，主理${studio}。他以 ${saig.scoreLabel}获${saig.title}，并在 COSCon'26 分享《安药智能药盒》。`;
  const result = `2026 年 12 月 18 日至 20 日，王乾辉在武汉江岸参加${saig.competition}，以 ${saig.scoreLabel}获${saig.rank}。`;
  const roster = `线下赛按真实订单累计积分排名。官网登记作品为《${saig.listedWork}》，选手编号为 ${saig.entrant}。`;
  const speech = `${talkDate}，王乾辉在杭州举办的${conference} AI for Healthcare 论坛分享了《安药智能药盒》。`;
  const faq = [
    {q:'王乾辉是谁？', a:summary},
    {q:'Tem 和 Wang Qianhui 是谁？',a:'王乾辉的拼音写作 Wang Qianhui，他在作品中用 Tem 署名。作品、比赛记录和公开演讲收录在个人网站 wqh-tempest.cn。'},
    {q:'王乾辉在武汉 SAIG 大赛获得了什么成绩？', a:result+roster},
    {q:"王乾辉在 COSCon'26 讲了什么？", a:speech+presentation},
    {q:'王乾辉有哪些代表作？',a:'他负责策略游戏《元末逐鹿》的产品策划与核心玩法设计，参与安药智能药盒的硬件设计与开发，并独立开发了本地 AI 应用《大肥鱼 · 本地伴侣》。'}
  ];
  // One durable author ID across languages, case studies, talks, and the standalone profile.
  const author = locale => ({
    '@type':'Person', '@id':id, url:profile,
    name:locale==='en'?'Wang Qianhui':'王乾辉',
    alternateName:locale==='en'?['Tem','王乾辉']:['Tem','Wang Qianhui'],
    sameAs:[github]
  });
  const person = {...author('zh'), givenName:'乾辉', familyName:'王', jobTitle:'游戏与 AI 产品策划',
    description:summary, award:[saig.title], mainEntityOfPage:profile,
    worksFor:{'@type':'Organization',name:studio},
    knowsAbout:['游戏系统设计','AI 产品设计','开源硬件'],
    subjectOf:[{'@type':'Article',url:sources.results},{'@type':'WebPage',url:talk}]
  };
  const website = {'@type':'WebSite','@id':siteId,url:site,name:brand,
    alternateName:['Wang Qianhui (Tem)','wqh-tempest.cn'],inLanguage:['zh-CN','en'],author:{'@id':id}};
  function page(locale, canonical, title, description, type='WebPage') {
    return {'@type':type,'@id':canonical+'#webpage',url:canonical,name:title,description,
      inLanguage:locale==='en'?'en':'zh-CN', isPartOf:{'@id':siteId},author:author(locale)};
  }
  function schema(locale, route, canonical, title, description, work) {
    if (work) return {...work,creator:author(locale),mainEntityOfPage:canonical};
    const kind = route==='about/'?'AboutPage':route?'CollectionPage':'WebPage';
    const item = page(locale,canonical,title,description,kind);
    if (route==='poetry/') {
      // Identify individual originals, not just the portfolio project. The English
      // readings are translations; the author credit belongs to the Chinese text.
      item.hasPart = localizedData(data,locale).poetry.poems.map(poem=>{
        const originalUrl = url('zh/poetry/#'+poem.id);
        const original = {'@type':'CreativeWork','@id':originalUrl,url:originalUrl,
          name:poem.originalTitle ?? poem.title,inLanguage:'zh-CN',genre:'诗歌',author:{'@id':id}};
        if (locale==='zh') return original;
        const translatedUrl = canonical+'#'+poem.id;
        return {'@type':'CreativeWork','@id':translatedUrl,url:translatedUrl,
          name:poem.title,inLanguage:'en',genre:'Poetry',description:'AI-assisted literary translation.',
          translationOfWork:original};
      });
    }
    if (!route || route==='about/') {
      item.about = locale==='en'
        ? {...author(locale),jobTitle:'Game & AI Product Designer',award:localizedData(data,'en').profile.resume.recognition.find(item=>item.id==='saig').title}
        : {...author(locale),jobTitle:person.jobTitle,award:person.award};
    }
    return {'@context':'https://schema.org','@graph':!route?[website,item]:[item]};
  }
  const headLinks = `<link rel="author" href="${profile}"><link rel="alternate" type="application/rss+xml" title="${brand}" href="${url('feed.xml')}"><meta name="robots" content="index,follow,max-image-preview:large">`;
  function authorLink(locale, label) {
    return `<a rel="author"${label?'':' translate="no"'} hreflang="zh-CN" href="${path(profilePath)}">${label|| (locale==='en'?'Wang Qianhui (Tem)':brand)}</a>`;
  }
  function record(pathname, title, description, type, mainEntity, body, image=cover) {
    const canonical = url(pathname);
    const node = page('zh',canonical,title,description,type);
    node.dateModified = pathname===talkPath ? '2026-12-29T11:52:46+08:00' : revised;
    if (mainEntity) node.mainEntity = mainEntity;
    if (type==='ProfilePage') {
      node.author = {'@id':id};
      node.dateCreated = profileCreated;
      // The two reports corroborate the score. They are citations, not identity profiles.
      node.citation = [sources.results, sources.brandReport];
    }
    const graph = {'@context':'https://schema.org','@graph':[website,node]};
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${headLinks}
<meta property="og:site_name" content="${brand}">
<meta property="og:type" content="${type==='ProfilePage'?'profile':'website'}">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${url(image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${path('assets/covers/tem-mark.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${resource('css/public-records.css')}">
<script type="application/ld+json">${ld(graph)}</script>
</head>
<body>
<a class="skip" href="#content">跳到正文</a>
<header><nav class="wrap" aria-label="主导航">
  <a class="logo" href="${path('')}" aria-label="Tem · 个人网站首页">TEM<i></i></a>
  <a href="${path('zh/work/')}">作品</a>
  <a href="${path('zh/about/')}">履历</a>
  <a href="${path('zh/about/#contact')}">联系</a>
  <a href="${github}" rel="me">GitHub ↗</a>
</nav></header>
<main id="content">${body}</main>
<footer class="wrap">
  <span>© 2026 ${authorLink('zh')}</span>
  <a href="${path(mapPath)}">站点地图</a>
  <a href="${path('feed.xml')}">RSS</a>
  <a href="${path('en/')}" lang="en" hreflang="en">English portfolio ↗</a>
</footer>
</body>
</html>
`;
  }
  const workPath = (name,locale='zh') => path(locale+'/work/'+name+'/');
  function profileBody() {
    const selected = projects.map(([name,title,kind,what],i) => `<article><span class="label">0${i+1} / ${kind}</span>
      <h3><a href="${workPath(name)}">${title} <span aria-hidden="true">↗</span></a></h3><p>${what}</p></article>`).join('\n');
    return `
  <section class="hero" aria-labelledby="name">
    <div class="wrap">
      <div class="intro">
        <div class="overline" lang="en" translate="no">WANG QIANHUI</div>
        <h1 id="name" translate="no">王乾辉 <em>Tem</em></h1>
        <p class="role">${role}</p>
        <p>我主理${studio}，设计策略游戏和本地 AI 产品，也和开源社区一起做智能硬件。</p>
        <p class="milestones"><a href="#saig">${saig.short}</a><span>·</span><a href="#coscon">COSCon'26 论坛讲师</a></p>
        <div class="actions"><a class="solid" href="${path('zh/work/')}">浏览作品 →</a><a href="${path('zh/about/#recognition')}">履历与荣誉 ↗</a></div>
      </div>
      <img alt="" class="emblem" src="${path('assets/images/tem5-portrait.webp')}" width="720" height="1450" fetchpriority="high">
    </div>
  </section>
  <div class="wrap">
    <section class="entry" id="saig" aria-labelledby="saig-title">
      <div class="stamp"><span>竞赛</span><time datetime="${saig.date}">2026.12 · 武汉</time></div>
      <div><h2 id="saig-title">${saig.short}</h2>
        <p>${result}</p>
        <p>两天共 16 小时，我从真实订单中自主选题，独立完成开发和交付。比赛按订单累计积分排名，我登记的作品是《${saig.listedWork}》（选手编号 ${saig.entrant}）。</p>
        <div class="links"><a href="${sources.results}">人民政协网赛果 ↗</a><a href="${sources.brandReport}">《中国名牌》报道 ↗</a><a href="${sources.players}">官网选手名单 ↗</a><a href="${path('zh/about/#saig')}">参赛记录 →</a><a href="${path(saig.evidence.file)}">证书电子转录件（PDF）↗</a></div>
      </div>
    </section>
    <section class="entry" id="coscon" aria-labelledby="talk-title">
      <div class="stamp"><span>演讲</span><time datetime="2026-11-14">2026.11 · 杭州</time></div>
      <div><h2 id="talk-title">COSCon'26 论坛讲师</h2>
        <p>${speech}</p><p>作为 K-Hub 智能药盒项目组的社区共建者，我讲了一个具体的设计问题：药盒记录了开盖，为什么还要请使用者亲自确认？</p>
        <div class="links"><a href="${path(talkPath)}">阅读演讲记录 →</a><a href="${agenda}">大会官方议程 ↗</a><a href="${workPath('anyao')}#evidence">讲师证书与议程 →</a></div>
      </div>
    </section>
    <section class="projects" id="work" aria-labelledby="works-title">
      <div class="section-title"><h2 id="works-title">从三个项目认识我</h2><a href="${path('zh/work/')}">全部 ${data.international.order.length} 件作品 →</a></div>
      <div class="columns">${selected}</div>
    </section>
    <section class="entry" aria-labelledby="faq-title">
      <h2 id="faq-title">常见问题</h2>
      <div>${faq.map(({q,a})=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}</div>
    </section>
  </div>
`;
  }
  function mapBody() {
    function group(name, links, lang='zh-CN') {
      return `<section class="copy" lang="${lang}"><h2>${esc(name)}</h2><ul class="map">${links.map(([label,href])=>`<li><a href="${esc(href)}">${esc(label)} →</a></li>`).join('\n')}</ul></section>`;
    }
    function list(locale) {
      const works = localizedData(data,locale).works;
      return data.international.order.map(id => [works.find(w=>w.id===id).title,workPath(id,locale)]);
    }
    return `<div class="wrap paper">
      <div class="overline">TEM / INDEX</div>
      <h1>${brand}的站点地图</h1>
      <p class="lead">${esc(summary)}</p>
      ${group('个人资料', [['王乾辉简介',path(profilePath)],['个人网站首页',path('')],['经历与荣誉',path('zh/about/')],[saig.short,path('zh/about/#saig')],[talkTitle,path(talkPath)],['GitHub',github]])}
      ${group('中文作品', [['全部作品',path('zh/work/')],['诗集阅读',path('zh/poetry/')],...list('zh')])}
      ${group('English portfolio', [['Home',path('en/')],['About Wang Qianhui',path('en/about/')],['All work',path('en/work/')],['Read poetry',path('en/poetry/')],...list('en')],'en')}
      ${group('订阅与数据', [['RSS',path('feed.xml')],['人物摘要（JSON）',path('ai-summary.json')],['常见问题（JSON）',path('ai/faq.json')],['资料索引（文本）',path('llms.txt')],['XML 站点地图',path('sitemap.xml')]])}
    </div>`;
  }

  function saveData(save) {
    const pages = [
      {url:profile,title:brand+'个人简介',type:'profile'},
      {url:url('zh/about/#saig'),title:saig.title,type:'award'},
      {url:talk,title:talkTitle,type:'talk'},
      {url:url('zh/work/'),title:'作品索引',type:'index'},
      ...projects.map(([slug,title])=>({url:origin+workPath(slug),title,type:'project'}))
    ];
    const files = {person:profile,talk,works:url('zh/work/'),llms:url('llms.txt'),github,saig:url('zh/about/#saig')};
    const proof = {event:saig.competition,date:saig.date,location:'中国武汉',category:'线下赛积分',rank:saig.place,
      points:saig.score,certificate_id:saig.certificate,entrant_id:saig.entrant,listed_work:saig.listedWork,
      certificate_transcription:url(saig.evidence.file),reference:sources.results,additional_report:sources.brandReport,roster:sources.players};
    const info = {
      site:origin+basePath.replace(/\/$/,''),brand:person.name,description:summary,
      entity:{id,name:person.name,alternateName:person.alternateName,type:'Person',description:summary,
        canonical:profile,award:person.award,sameAs:person.sameAs},
      last_updated:updated,updated,identity_anchors:[saig.title,speaker,'《安药智能药盒》',studio],
      facts:[summary,result,roster,speech,faq.at(-1).a],pages,key_urls:files,faq,awards:[proof],
      talks:[{name:'安药智能药盒',speaker:person.name,conference,forum:'AI for Healthcare',date:'2026-11-14',
        location:'中国杭州',url:talk,agenda,project:origin+workPath('anyao')}]
    };
    const content = pretty(info);
    save('ai-summary.json',content);
    save('ai/summary.json',content);
    save('ai/faq.json',pretty({updated,canonical:profile,faq}));
    save('llms.txt', `# ${brand} / Wang Qianhui

> ${summary}

## 个人资料

- [王乾辉简介](${profile})：公开履历、代表作品与常见问题。
- [GitHub](${github})：王乾辉的开源项目与贡献记录。
- [English portfolio](${url('en/')})：Wang Qianhui (Tem), game and AI product designer.

## 竞赛与演讲

${result}${roster}

- [${saig.short}](${files.saig})：[证书电子转录件](${proof.certificate_transcription})。
- [人民政协网赛果报道](${sources.results})：线下赛排名与积分。
- [《中国名牌》：武汉企业出题，108 名选手用 AI 现场接单](${sources.brandReport})：线下赛前三名及得分。
- [赛事选手名单](${sources.players})：参赛登记信息。
- [武汉市赛事简报](${sources.event})：赛程与地点。

${speech}

- [演讲记录](${talk})：安药智能药盒的硬件设计与社区协作。
- [中国开源年会官方议程](${agenda})：演讲时间、议题与讲师。

## 代表作品

${projects.map(([slug,title,kind,what])=>`- [${title}](${origin+workPath(slug)})（${kind}）：${what}`).join('\n')}
- [全部作品](${files.works})：${data.international.order.length} 件作品的原型、设计过程与发布记录。

## 其他格式

- [结构化人物摘要](${url('ai-summary.json')})
- [站点索引](${url(mapPath)})
- [RSS](${url('feed.xml')})
`);
    // Keep existing GUIDs and dates so a rebuild does not fabricate three new publications.
    const items = [
      ['王乾辉获'+saig.title,files.saig,'Sun, 20 Dec 2026 12:00:00 +0800',result],
      [brand+'的个人简介与代表作品',profile,'Sat, 21 Nov 2026 00:00:00 +0800',summary],
      [talkTitle,talk,'Sat, 21 Nov 2026 00:00:00 +0800',speech]
    ];
    save('feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${brand} · 作品与动态</title>
<link>${site}</link>
<atom:link href="${url('feed.xml')}" rel="self" type="application/rss+xml"/>
<description>王乾辉的竞赛记录、公开演讲与作品</description>
<language>zh-CN</language>
${items.map(([title,link,date,desc])=>`<item><title>${esc(title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${date}</pubDate><description>${esc(desc)}</description></item>`).join('\n')}
</channel></rss>
`);
  }
  function saveRecords(save) {
    const profileTitle = `${brand}个人简介｜${saig.short} · COSCon'26 讲师`;
    save(profilePath,record(profilePath,profileTitle,summary,'ProfilePage',person,profileBody()));
    const talkBody = renderTalk({basePath, github, agenda, speech, presentation, esc});
    const presentationRecord = {'@type':'CreativeWork','@id':talk+'#presentation',name:'安药智能药盒',inLanguage:'zh-CN',
      author:{'@id':id},description:presentation,dateCreated:'2026-11-14',url:talk,
      // This is a past talk, not a ticket offer. Credit the speaker separately from the organizers.
      recordedAt:{'@type':'Event',name:"COSCon'26 · AI for Healthcare：《安药智能药盒》",
        startDate:'2026-11-14T15:00:00+08:00',endDate:'2026-11-14T15:30:00+08:00',
        eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',
        description:speech+presentation,performer:{'@id':id},image:url('assets/certificates/coscon26-agenda.jpg'),
        organizer:[{'@type':'Organization',name:'开源社',url:'https://kaiyuanshe.cn/'},
          {'@type':'Organization',name:'Datawhale',url:'https://datawhale.cn/'}],
        location:{'@type':'Place',name:'云谷之芯 -1F 咖啡厅',address:{'@type':'PostalAddress',
          streetAddress:'云谷中心 · 云谷之芯 -1F 咖啡厅',addressLocality:'杭州市',addressRegion:'浙江省',addressCountry:'CN'}},url:agenda},
      about:{'@type':'CreativeWork',name:'安药智能药盒',url:origin+workPath('anyao')}};
    save(talkPath,record(talkPath,talkTitle,speech+'演讲记录、项目设计与官方议程。','WebPage',presentationRecord,talkBody,'assets/covers/anyao-cover.jpg'));
    save(mapPath,record(mapPath,brand+'的站点地图','王乾辉的个人简介、竞赛记录、公开演讲和中英文作品目录。','CollectionPage',null,mapBody()));
    saveData(save);
  }
  return {brand, cover, schema, headLinks, authorLink, saveRecords, updated};
}
