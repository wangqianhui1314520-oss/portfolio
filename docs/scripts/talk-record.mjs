// Archive of the published conference programme, with the same author and links as the profile.
export function renderTalk({basePath, github, agenda, speech, presentation, esc}) {
  return `
<div class="wrap paper">
  <div class="overline">COSCON’26 / AI FOR HEALTHCARE</div>
  <h1>王乾辉在 COSCon'26 分享<br>《安药智能药盒》</h1>
  <p class="lead">${esc(speech)}作为 K-Hub 智能药盒项目组的社区共建者，我负责硬件设计与开发。</p>
  <div class="links"><a href="${agenda}">大会官方议程 ↗</a><a href="${basePath}zh/work/anyao/#evidence">讲师证书与议程 →</a><a href="${basePath}wang-qianhui.html" rel="author">王乾辉简介 →</a></div>
  <section class="copy">
    <h2>演讲信息</h2>
    <dl class="specs">
      <dt>讲师</dt><dd>王乾辉（Tem）· 江苏商贸职业学院 · 腾魄斯特软件开发工作室</dd>
      <dt>会议</dt><dd>第十一届中国开源年会（COSCon'26）</dd>
      <dt>论坛</dt><dd>AI for Healthcare · Khub 智能药盒项目组社区开源共建伙伴</dd>
      <dt>时间</dt><dd><time datetime="2026-11-14T15:00:00+08:00">2026 年 11 月 14 日 15:00–15:30</time></dd>
      <dt>地点</dt><dd>浙江省杭州市 · 云谷中心 · 云谷之芯 -1F 咖啡厅</dd>
      <dt>大会主办</dt><dd><a href="https://kaiyuanshe.cn/">开源社</a>、<a href="https://datawhale.cn/">Datawhale</a></dd>
      <dt>出品社区</dt><dd>CHANGE Foundation、小 X 宝社区、K-Hub 罕见病开源社区</dd>
    </dl>
    <div class="links"><a href="${basePath}assets/certificates/coscon26-agenda.jpg">论坛议程海报（节选）↗</a><a href="${basePath}assets/certificates/coscon26-lecturer-cert.jpg">王乾辉讲师证书 ↗</a></div>
  </section>
  <section class="copy">
    <h2>药盒打开了，然后呢？</h2>
    <p>${esc(presentation)}</p>
    <p>另一个问题出现在药盒和手机分开的时候。家属在 App 里改了提醒时间，药盒上却还是旧设置。团队借鉴蓝牙耳机的连接方式，让设备靠近后重新同步。外观则参考了充电宝，方便使用者在公共场合携带。大会介绍中列出的硬件成本在 150 元以内。</p>
    <div class="links"><a href="${basePath}zh/work/anyao/#design">查看交互流程 →</a><a href="${github}/anyao">安药开源仓库 ↗</a></div>
  </section>
  <section class="copy">
    <h2>同场演讲</h2>
    <p>11 月 14 日下午，AI for Healthcare 专题论坛在杭州云谷之芯举行。以下为论坛议程节选。</p>
    <table><thead><tr><th scope="col">时间</th><th scope="col">讲者与议题</th></tr></thead><tbody>
      <tr><td>14:00–14:30</td><td>赵可｜以人为中心的开源协作新可能——从罕见病患者共建到个人数据主权</td></tr>
      <tr><td>14:30–15:00</td><td>李菁菁｜需求很小，力量很大：从个体困境到社区共创</td></tr>
      <tr><td>15:00–15:30</td><td><strong>王乾辉（Khub 智能药盒项目组）｜安药智能药盒</strong></td></tr>
      <tr><td>15:40–16:10</td><td>陈查理｜KHUB 与臭皮匠们未来的发展思路</td></tr>
      <tr><td>16:10–16:40</td><td>周民帅｜从搜索到理解：OpenRD 如何帮助罕见病跨过信息门槛</td></tr>
      <tr><td>16:40–17:30</td><td>圆桌交流讨论</td></tr>
    </tbody></table>
  </section>
  <section class="copy">
    <h2>演讲资料与社区报道</h2>
    <p>Khub 罕见病开源社区在 2026 年 11 月 21 日发布的年会回顾中，记录了安药团队的协作经历，并收录了王乾辉等参会者的合影。</p>
    <div class="links"><a href="https://mp.weixin.qq.com/s/KL8TEpY1lTkCr6M2ecCHpQ">社区回顾 ↗</a><a href="${github}/coscon26-anya-smart-pillbox">讲者资料存档 ↗</a><a href="${basePath}zh/work/">浏览其他作品 →</a></div>
  </section>
</div>
`;
}
