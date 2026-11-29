---
title: 新手网站搭建学习指导
slug: Web_make_Now
section: 大学主模块
updatedAt: 2026-11-28
summary: 了解到现在有很多 AI + X 的活动或竞赛，根据笔者搭建本站的经验整理新手指导，供大家用AI搭建公用的应用。
links:
  - https://blog.csdn.net/2603_97351629/article/details/169646287
  - https://www.runoob.com/
  - https://cn.vuejs.org/
files: []
---
## 静态前端网页快速建成

可以先从**菜鸟教程（[www.runoob.com](https://www.runoob.com/)）** 找到**网站搭建**了解网站的基本概念，弄清楚 HTML、CSS、JavaScript 三者各自负责什么。

HTML 学到「属性」那一章即可，想深入再继续。

接下来找到 **Vue.js 的官方网址（[cn.vuejs.org](https://cn.vuejs.org/)）**，跟着教程学如何部署。然后点击**快速上手**滑到最底部，找到「边学边做」，学完就能掌握个大概，然后跳到「示例」部分。

- 额外学习 `RouterLink`的组件写法
- `script` 和 `template` 可以先自己研究怎么写
- `Style Scope`（样式作用域）可以交给 AI 完善

## 部署与域名（放到公网）

首先明确自己是否需要git相关网站做仓库云储存（推荐做），个人完成的项目也可选择不做。初学者可以在网上找较新的教学视频进行学习

如果只想做静态前端网站，**买国外域名即可（找一些国内方便支付的知名网站即可，如Namesilo、GoDaddy）**，国内域名需要备案。补充：最近听了知乎黑客松的宣讲会，了解到知乎下的ai works提供了底下域名部署服务，实在搞不明白域名购买的可以了解一下，我会另写一篇有关黑客松宣讲会的记录。

常见做法是用 GitHub Pages 或其他托管平台展示前端，然后在购买域名的网站里，把 DNS 指向托管平台给出的地址。这里以 Netlify 为例：

Netlify可以连接GitHub的账号并检测其中仓库进行代理构建网站页面，可自动构建（每月免费300积分，检测仓库变动自动构建一次15积分，建议设置路径到稳定版本的分支），也可以用GitHub page action自动构建然后加到Netlify代理（推荐），如果没有做git仓库的也可以直接拖拽文件到相应位置。

连接仓库后，填入购买的域名进行DNS构建，把给出的代理码放到购买域名的网站代理服务中（具体看是什么网站,，比如Namesilo，找到Domain Manager页面中找到Change Nameservers以填入）

## 去掉 Netlify 水印

Netlify 免费版右下角会有 “Powered by Netlify” 徽章，可以用 CSS 注入法隐藏：

参考：[Netlify 免费版如何隐藏右下角 “Powered by Netlify” 徽章（CSDN）](https://blog.csdn.net/2603_97351629/article/details/169646287)
