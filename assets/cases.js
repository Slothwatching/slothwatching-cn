/* AI 员工案例区：卡片、交互演示和成本测算。挂载到紧邻本脚本之前的元素上，样式用 Shadow DOM 隔离。
   所有演示都在浏览器本地按预设规则运行，不联网、不调用模型。 */
(()=>{
const ROOT=document.currentScript.previousElementSibling.attachShadow({mode:"open"});
ROOT.innerHTML="<style>*{box-sizing:border-box}\n:host{color-scheme:light;--blue:#06c;--btn:#3476dc;--ink:#1d1d1f;--gray:#66666c;--paper:#f5f5f7;--hair:#dfdfe4;font-family:-apple-system,BlinkMacSystemFont,\"SF Pro Display\",\"Helvetica Neue\",Arial,\"PingFang SC\",\"Microsoft YaHei\",\"Noto Sans CJK SC\",sans-serif;color:var(--ink);font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased;letter-spacing:normal;text-align:left;font-weight:400}\n:host{display:block;isolation:isolate}\nhtml:has(dialog:modal){overflow:hidden}\nbody{background:white;margin:0}\nh1,h2,h3,p{margin:0;line-height:1.25}\nbutton,select,input,textarea{font:inherit;color:inherit}\nbutton,select{cursor:pointer}\nbutton{border:0;background:transparent;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0;line-height:1.4;transition:color .2s,background .2s,box-shadow .2s,transform .2s;white-space:nowrap}\nbutton:disabled{opacity:.48;cursor:default}\nbutton:active:not([disabled]){transform:scale(.97)}\nbutton:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid #4899fc;outline-offset:3px}\n[hidden],#print{display:none!important}\nsvg{flex:none}\n.primary{padding:12px 24px;border-radius:60px;background:var(--btn);color:white;position:relative;overflow:hidden;font-weight:500}\n.primary:before{content:'';position:absolute;inset:0;width:40%;background:linear-gradient(100deg,transparent,#ffffff38,transparent);transform:translateX(-140%) skewX(-20deg);transition:transform .6s}\n.primary:hover:before{transform:translateX(360%) skewX(-20deg)}\n.primary:hover{background:#2369d9;box-shadow:0 6px 25px #016eff30}\n.link{color:var(--blue);gap:3px}\n.link svg{transition:transform .2s}\n.link:hover svg:last-child{transform:translateX(3px)}\n.link:hover{color:#004798}\n.hero{position:relative;display:grid;place-items:center;color:#fff;background:radial-gradient(ellipse 62% 43% at 50% 111%,#193e74 0%,#0a1b37 48%,transparent 100%),#000;overflow:hidden;min-height:clamp(600px,86svh,870px);text-align:center;padding:clamp(84px,12vh,148px) 24px clamp(135px,19vh,210px)}\n#wave{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.intro{position:relative;max-width:100%}\n.intro>*{animation:enter .85s cubic-bezier(.22,.7,.23,1) both}\n.eyebrow{font-size:clamp(17px,1.52vw,23px);color:#a5a5ab;font-weight:600}\n.hero h1{font-size:clamp(62px,6.2vw,98px);font-weight:700;line-height:1.13;letter-spacing:-.039em;margin:clamp(18px,2.8vh,33px) 0 clamp(22px,3.2vh,42px);padding-bottom:4px;background:linear-gradient(180deg,#fff 23%,#edf5ff 47%,#a0ccff 97%);background-clip:text;-webkit-background-clip:text;color:transparent;animation-delay:.07s}\n.hero p{color:#a5a5ab;font-size:clamp(18px,1.7vw,25px);line-height:1.58;font-weight:400;animation-delay:.14s;text-wrap:balance}\n.acts{display:flex;gap:24px;align-items:center;flex-wrap:wrap}\n.intro .acts{justify-content:center;gap:34px;margin-top:clamp(33px,4.5vh,55px);font-size:clamp(18px,1.5vw,23px);animation-delay:.22s}\n.hero .primary{padding:15px 31px}\n.hero .link,.method .link{color:#66aeff}\n.hero .link:hover{color:#add6ff}\n.hero .link svg{width:1em;height:1em}\n#gallery{width:min(1160px,91%);margin:auto;padding:clamp(64px,8.1vw,122px) 0 50px}\n:host #gallery{width:min(1160px,100%);padding:42px 0}\n.lead{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:40px;flex-wrap:wrap}\n.kicker{font-weight:600;line-height:1.45;color:var(--blue);font-size:15px}\n.lead .kicker{color:#75757c;margin-bottom:14px;font-size:18px}\n.lead h2{font-size:clamp(31px,3.4vw,50px);letter-spacing:-.04em}\n.switch,.samples{display:flex;align-items:center;gap:3px;background:var(--paper);border-radius:44px;padding:4px}\n.switch button,.samples button{border-radius:32px;color:var(--gray);font-size:14px;font-weight:500;padding:10px 15px}\n.switch button.on,.samples button.on{background:white;box-shadow:0 2px 6px #1b2f4512,0 0 0 1px #00000004;color:var(--ink)}\n.gallery-body{display:grid;grid-template-columns:1fr 1fr;gap:28px}\n.case,.method{display:flex;flex-direction:column;background:var(--paper);border-radius:32px;padding:clamp(30px,3.24vw,53px) clamp(28px,3.1vw,46px);min-width:0}\n.gallery-body .case{transition:transform .38s cubic-bezier(.2,.8,.2,1),box-shadow .38s}\n.gallery-body .case:hover{transform:translateY(-4px);box-shadow:0 16px 40px #25375c0c}\n.case h3,.method h3{margin:16px 0;font-size:clamp(23px,2.08vw,31px);font-weight:700;letter-spacing:-.04em;text-wrap:balance}\n.case p,.method p{font-size:clamp(16px,1.19vw,18px);line-height:1.75;margin-bottom:16px;color:var(--gray)}\n.case p strong{color:#303036;font-weight:600}\n.case .acts,.method .acts{padding-top:12px}\n.impact{margin-top:auto}\n.numbers{display:grid;grid-template-columns:1.18fr 1.12fr .76fr;border-top:1px solid #dadadf;padding:22px 0 16px;margin-top:8px;font-variant-numeric:tabular-nums;gap:6px}\n.numbers div{display:grid;gap:5px}\n.numbers span{font-size:14px;color:var(--gray)}\n.numbers b{font-size:clamp(26px,2.36vw,36px);line-height:1.2;letter-spacing:-.04em}\n.numbers div:not(:first-child) b,.trow strong{color:var(--blue)}\n.method{background:radial-gradient(ellipse 89% 55% at 40% 121%,#20478e,transparent),linear-gradient(151deg,#060607,#071022);color:white}\n.method h3{font-size:clamp(29px,2.48vw,38px);line-height:1.33;margin:20px 0}\n.method .kicker{color:#78b6fd}\n.method p,.equation{color:#b6bdca}\n.equation{padding:21px 0;border-top:1px solid #ffffff27;line-height:1.5}\n.equation span{display:block;color:white;font-size:19px;font-weight:600;margin-bottom:4px}\n.method .acts{margin-top:auto;gap:14px}\n.method select{max-width:100%;background:#161f2e;border:1px solid #52617a;padding:11px 12px;border-radius:12px;font-size:15px;flex:1;min-width:180px}\nfooter{display:flex;align-items:center;justify-content:space-between;gap:24px;margin:32px 0;font-size:14px;color:var(--gray);line-height:1.75}\nfooter b{font-weight:500;color:var(--ink)}\n.compare{background:var(--paper);padding:10px 30px;border-radius:28px}\n.thead,.trow{display:grid;width:100%;grid-template-columns:1.8fr 1fr 1fr .8fr .99fr 1.5fr 21px;text-align:left;align-items:center;gap:10px}\n.thead{padding:16px 0;color:var(--gray);font-size:14px}\n.thead b{font-weight:500}\n.trow{padding:23px 0;border-top:1px solid var(--hair);line-height:1.5;white-space:normal;font-variant-numeric:tabular-nums;font-size:15px}\n.trow small{display:block;color:var(--gray)}\n.trow:hover{color:var(--blue)}\n.trow svg{color:var(--blue)}\n/* Interactive workspace */\n#stage{border:0;padding:0;max-height:none;color:var(--ink);background:#f5f6f8}\n#stage[open]{display:flex;flex-direction:column}\n#stage:not(.standalone){margin:auto;width:min(1060px,95vw);max-width:none;height:min(830px,94dvh);border-radius:26px;overflow:hidden;box-shadow:0 35px 120px #0006;animation:enter .38s cubic-bezier(.16,1,.3,1)}\n#stage::backdrop{background:#060911a6;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}\n#stage.standalone{position:relative;width:100%;max-width:none;min-height:100svh;margin:0}\n.shead{color:#fff;background:radial-gradient(ellipse at 75% 142%,#18478b 0%,#091832 39%,transparent 71%),#010205;flex:none;padding:25px 34px 0}\n.snav,.sctrl,.ph,.sfoot,.sfoot>div,.tabs,.sname{display:flex;align-items:center;justify-content:space-between;gap:12px}\n.sname{gap:15px;justify-content:flex-start}\n.sname>span{font-size:14px;color:#8cc2ff;font-weight:500}\n.snav h2{font-weight:600;font-size:23px;letter-spacing:-.02em}\n.sctrl{gap:4px}\n.sctrl button{width:34px;height:34px;border-radius:50%;background:#ffffff12}\n.sctrl button:hover{background:#ffffff2d}\n.sctrl .close{margin-left:16px;background:#ffffff25}\n.sctrl select{font-size:14px;max-width:155px;border:0;outline-offset:1px;color:white;background:transparent;text-align:center;appearance:none;padding:3px 7px}\n.sctrl select option{color:var(--ink);background:white}\n.tabs{justify-content:flex-start;gap:32px;margin-top:9px}\n.tabs button{color:#afb7c7;font-size:15px;padding:12px 0 13px;border-bottom:3px solid transparent}\n.tabs .on{color:#fff;border-color:#72baff}\n.swrap{overflow-y:auto;overscroll-behavior:contain;flex:1}\n.sinner{padding:19px 26px 22px}\n.standalone .sinner,.standalone .snav,.standalone .tabs,.standalone .sfoot{max-width:1130px;width:94%;margin-left:auto;margin-right:auto}\n.standalone .shead{padding:36px 0 0}\n.standalone .tabs{margin-top:20px}\n.standalone .sinner{padding:29px 0}\n.standalone .sfoot{padding-left:0;padding-right:0;background:transparent}\n.standalone .swrap{overflow:visible}\n.sfoot{position:relative;flex:none;padding:17px 32px;font-size:13px;color:var(--gray);background:white;border-top:1px solid #e7e8ec}\n.sfoot>div{gap:25px;font-size:15px}\n.sfoot .notice{position:absolute;bottom:70px;left:50%;transform:translateX(-50%);padding:9px 17px;border-radius:32px;background:#111d31;color:white;text-align:center;max-width:95%;width:max-content}\n.sinner>.case{background:white;padding:30px 38px;border-radius:20px}\n.sinner .case p{font-size:17px}\n.sinner .case .numbers{grid-template-columns:repeat(3,1fr)}\n.minor{font-size:13px;color:#656872;line-height:1.7;padding:15px 8px 0}\n.flow{display:flex;align-items:center;justify-content:center;margin:1px auto 20px;width:94%;gap:16px;font-size:14px;font-weight:500;color:#303b53}\n.flow div{display:flex;align-items:center;gap:8px}\n.flow i{display:grid;place-items:center;font-style:normal;font-size:12px;color:#065fc8;background:#dfedff;width:27px;height:27px;border-radius:50%}\n.flow span{flex:1;position:relative;height:2px;max-width:190px;background:#d4e2f8;border-radius:20px;overflow:hidden}\n.flow span:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,#1c86ff 68%,#73ceff 88%,transparent);width:65%;transform:translateX(-120%)}\n.flow.run span:after{animation:sweep 1.6s ease-in-out both}\n.flow.run span:nth-child(4):after{animation-delay:.62s}\n.flow.run i{animation:beacon .8s ease-out .08s}\n.flow.run div:nth-child(3) i{animation-delay:.8s}\n.flow.run div:last-child i{animation-delay:1.4s}\n.work{display:grid;grid-template-columns:.96fr 1.04fr;gap:18px;align-items:stretch}\n.panel{background:white;padding:24px 26px;border-radius:20px;min-width:0}\n.ph{margin-bottom:16px}\n.ph h3{font-size:19px;letter-spacing:-.02em;font-weight:600}\n.ph .link{font-size:13px}\n.samples{border-radius:12px;margin-bottom:15px}\n.samples button{flex:1;padding:8px 3px;font-size:14px;border-radius:9px}\n.samples button.on{color:var(--blue);font-weight:600}\n#inputs,.field{display:grid;gap:12px;min-width:0}\n.field{font-size:14px;font-weight:500;color:#424750;gap:6px}\n.entry,.field select,textarea{display:flex;align-items:center;border:1px solid #d8dbe4;border-radius:11px;width:100%;background:white;padding:10px 12px;color:var(--ink);font-size:16px;line-height:1.42;min-width:0}\n.entry{padding:0 12px 0 0}\n.entry i{font-style:normal;font-size:14px;color:#737580;white-space:nowrap}\n.entry input{border:0;outline:0;flex:1;min-width:0;background:transparent;padding:10px 12px;font-weight:500;font-variant-numeric:tabular-nums}\n.entry:focus-within,select:focus,textarea:focus{border-color:#3988fc;box-shadow:0 0 0 3px #097aff1c}\ntextarea{resize:vertical;font-family:inherit}\n.output{background:linear-gradient(160deg,#061121 2%,#0b1932 54%,#091830 80%,#0f2851);color:#e8f0ff}\n.live{white-space:nowrap;font-size:13px;color:#a7ceff;display:flex;align-items:center;gap:8px}\n.live:before{content:'';width:6px;height:6px;background:#78c6ff;border-radius:50%;box-shadow:0 0 0 4px #2576cc33,0 0 14px #4996ff}\n.small{font-size:13.5px;line-height:1.6}\n.muted{color:var(--gray)}\np.small{margin:10px 0 15px}\n.output .muted{color:#a6b7d1}\n.output p.small{margin:14px 0 0}\n.block{overflow-wrap:anywhere;line-height:1.58;font-size:14.5px}\n#inputs .block{color:var(--gray);font-size:13.5px;margin-top:3px}\n.block .muted{font-weight:500;font-size:13px;margin-bottom:3px}\n#inputs .block .muted{color:#242a36}\n.output .block{padding-top:15px;margin-top:15px;border-top:1px solid #b0c6e52b}\n.output .letter{font-size:15.5px;line-height:1.5;white-space:pre-wrap}\n.output mark{color:#ffdd99;background:#ffb02c2b;padding:1px 0;border-radius:3px}\n.outstat{padding:20px;border-radius:15px;background:radial-gradient(ellipse at 95% 127%,#145ac078,transparent 76%),#11305b;animation:enter .34s ease-out}\n.outstat b{color:#add5ff;font-size:25px;line-height:1.2;display:block;margin-bottom:8px;font-weight:600;letter-spacing:-.02em}\n.outstat span{font-size:14px;display:block;line-height:1.55}\n.warn b,.amber{color:#ffd48e}\n.emerald{color:#8bc7ff}\n.detail{width:100%;border-collapse:collapse;text-align:left;font-size:14px;line-height:1.45;table-layout:fixed;font-variant-numeric:tabular-nums}\n.detail :is(th,td){padding:8px 1px;border-bottom:1px solid #e6e9ed;overflow-wrap:anywhere}\n.detail th{color:var(--gray);font-weight:400;font-size:13px}\n.detail :is(th,td):not(:first-child){text-align:right}\n.output .detail{margin-top:11px}\n.output .detail th{color:#acc2df}\n.output .detail :is(th,td){border-color:#b0c6e52b}\n.output .detail tr:last-child td{border:none}\n.costwork .ph{margin-bottom:14px}\n.costwork .output .block{margin-top:24px}\n.costwork .outstat b{font-size:28px}\n.bar{margin-top:22px}\n.bar>div{display:flex;align-items:center;justify-content:space-between;font-size:14px;color:#b1c1d8}\n.bar b{font-size:19px;color:white}\n.track{height:10px;background:#ffffff15;margin-top:7px;border-radius:10px}\n.track i{display:block;height:100%;border-radius:10px;background:#8098ba;animation:grow .65s ease-out both;transform-origin:left}\n.now i{background:linear-gradient(90deg,#1563fa,#80d0ff);box-shadow:0 0 13px #0095ff48}\n@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}\n@keyframes sweep{from{transform:translateX(-120%)}to{transform:translateX(180%)}}\n@keyframes beacon{0%{background:#287aff;color:white;box-shadow:0 0 0 0 #247afa80}100%{box-shadow:0 0 0 10px #247afa00}}\n@keyframes enter{from{opacity:0;transform:translateY(11px)}to{opacity:1;transform:translateY(0)}}\n\n@media(max-width:1020px){\n  .gallery-body{gap:18px}\n  .case,.method{padding:32px 26px;border-radius:24px}\n  .method .acts{align-items:stretch;flex-direction:column}\n  .method .acts button{align-self:start}\n  .case h3{font-size:23px}\n  .compare{padding:10px 18px}\n  .thead,.trow{grid-template-columns:1.68fr .9fr .9fr .58fr .75fr 1.4fr 18px;gap:7px;font-size:14px}\n  .panel{padding:20px}\n  .sinner{padding:17px 18px}\n  .work{gap:12px}\n  .numbers b{font-size:25px}\n}\n@media(max-width:840px){\n  .gallery-body{grid-template-columns:1fr}\n  #gallery{max-width:660px}\n  .case,.method{padding:35px}\n  .case h3{font-size:27px}\n  .case p,.method p{font-size:17px}\n  .lead{margin-bottom:26px}\n  .method .acts{align-items:center;flex-direction:row}\n  .numbers b{font-size:29px}\n  .compare{padding:0 22px}\n  .thead{display:none}\n  .trow{position:relative;grid-template-columns:1.05fr 1.05fr .8fr .85fr;row-gap:15px;padding:23px 0}\n  .trow span:nth-child(2):before,.trow span:nth-child(3):before,.trow span:nth-child(5):before,.trow strong:nth-child(3):before,.trow strong:nth-child(4):before{display:block;color:var(--gray);font-size:12px;font-weight:400;margin-bottom:3px}\n  .trow span:nth-child(2):before{content:\"原月成本\"}\n  .trow strong:nth-child(3):before{content:\"现月成本\"}\n  .trow strong:nth-child(4):before{content:\"降幅\"}\n  .trow span:nth-child(5):before{content:\"月省工时\"}\n  .trow:first-of-type{border-top:0}\n  .trow small{display:inline;margin-right:8px;font-size:13px}\n  .trow span:nth-child(6){grid-column:1/-1}\n  .trow b{grid-column:1/-1;font-size:18px}\n  .trow svg{position:absolute;top:28px;right:0}\n  .shead{padding:20px 23px 0}\n  .snav h2{font-size:20px}\n  .sname{gap:7px}\n  .sname span{font-size:12px}\n  .panel{padding:17px}\n  .samples button{font-size:13px}\n  .ph h3{font-size:17px}\n}\n@media(max-width:740px){\n .work{grid-template-columns:1fr}\n .sname{align-items:flex-start;flex-direction:column;gap:5px}\n .sname span{font-size:13px}\n .sctrl select{width:60px;overflow:hidden;padding:0;font-size:12px}\n .sctrl .close{margin-left:6px}\n #stage:not(.standalone){width:100%;height:100dvh;border-radius:0}\n .snav h2{font-size:18px}\n .sctrl{gap:5px}\n .snav{gap:6px}\n .sctrl button{width:30px;height:30px}\n .sctrl select{display:none}\n .shead,.standalone .shead{padding:15px 18px 0}\n .sfoot,.standalone .sfoot{flex-direction:column-reverse;align-items:stretch;padding:10px 20px calc(10px + env(safe-area-inset-bottom));gap:8px}\n .standalone .snav,.standalone .tabs,.standalone .sfoot,.standalone .sinner{width:100%}\n .sfoot>span{font-size:11px}\n .sfoot>div{justify-content:space-between}\n .sfoot .notice{bottom:86px;font-size:13px}\n .tabs,.standalone .tabs{gap:24px;margin-top:4px}\n .tabs button{font-size:14px;padding:10px 0}\n .flow{font-size:12.5px;gap:7px;width:100%;margin:0 auto 14px}\n .flow i{font-size:10px;width:22px;height:22px}\n .flow div{gap:4px}\n .flow span{min-width:4px}\n .panel{padding:19px;border-radius:18px}\n .sinner,.standalone .sinner{padding:15px 12px}\n .sinner>.case{padding:24px 19px}\n .ph{margin-bottom:12px}\n .field{font-size:13px;gap:4px}\n #inputs{gap:9px}\n #inputs .block{font-size:13px}\n .entry input,.field select{padding:8px 10px}\n .samples{margin-bottom:10px}\n .outstat{padding:16px}\n .outstat b,.costwork .outstat b{font-size:22px}\n .sinner .case p{font-size:15px}\n .sinner .case .numbers{grid-template-columns:1.12fr 1.05fr .8fr}\n .sinner .numbers b{font-size:clamp(21px,5.7vw,27px)}\n #stage .output{scroll-margin-top:10px}\n .jump-result{display:flex!important;width:100%;margin:14px 0 0;font-size:14px;border-radius:12px;padding:11px 0}\n}\n.jump-result{display:none}\n@media(max-width:590px){\n .hero{min-height:clamp(550px,83svh,760px);padding:85px 20px 134px;background:radial-gradient(ellipse 90% 39% at 50% 107%,#17386c 0%,#0b1c3a 48%,transparent 100%),black}\n .hero .eyebrow{font-size:16px}\n .hero h1{font-size:clamp(46px,12.5vw,70px);line-height:1.16;letter-spacing:-.03em;margin:22px 0}\n .hero p{font-size:16px;line-height:1.7}\n .hero p br{display:none}\n .intro .acts{gap:23px;font-size:17px;margin-top:32px}\n .hero .primary{padding:13px 24px}\n #gallery{width:91%;padding:58px 0 30px}\n .kicker{font-size:13px}\n .lead .kicker{font-size:16px;margin-bottom:10px}\n .lead{gap:22px;margin-bottom:20px}\n .lead h2{font-size:clamp(25px,6.45vw,32px)}\n .switch button{font-size:13px;padding:9px 14px}\n .case,.method{padding:28px 23px;border-radius:24px}\n .case h3,.method h3{font-size:clamp(21px,5.3vw,26px);margin-top:12px;line-height:1.35}\n .method h3{font-size:26px}\n .case p,.method p{font-size:15px;line-height:1.75;margin-bottom:12px}\n .numbers{padding:16px 0 13px}\n .numbers b{font-size:clamp(19px,5.6vw,27px)}\n .numbers span{font-size:12px}\n .case .acts,.method .acts{padding-top:8px;font-size:15px;gap:18px}\n .case .primary{padding:11px 21px}\n .method .acts{gap:12px}\n .method select{flex:auto;width:100%}\n .equation{font-size:14px}\n footer{align-items:flex-start;flex-direction:column;gap:13px;font-size:13px}\n .trow{font-size:13px}\n .compare{padding:0 17px;border-radius:22px}\n}\n@media(max-width:370px){\n .sname h2{font-size:16px}\n .sctrl button{width:26px;height:26px}\n .shead{padding:15px 12px 0}\n .sctrl{gap:3px}\n .flow{font-size:12px;gap:4px}\n .case,.method{padding:24px 17px}\n .panel{padding:15px}\n .ph h3{font-size:16px}\n .sinner .case .numbers b{font-size:18px}\n .samples button{font-size:12px}\n .method .acts{flex-direction:column;align-items:stretch}\n}\n@media (prefers-reduced-motion:reduce){\n *,*:before,*:after{animation-iteration-count:1!important;animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}\n}\n.flow{width:100%;margin-bottom:15px}\n.flow .primary{padding:9px 17px;font-size:14px;min-width:144px;margin-left:auto}\n.insights{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:14px auto 0;padding:14px 24px;background:#fff;border-radius:18px}\n.insights>span{color:var(--blue);font-weight:600;font-size:15px}\n.insights>div{display:grid;gap:1px;padding-left:3%;border-left:1px solid #e6e8ec;min-width:17%}\n.insights small{color:var(--gray);font-size:13px}\n.insights b{font-size:16px;line-height:1.5}\n#spark{background:#f4f7fc;border-radius:14px;padding:11px 14px;margin-top:13px;color:#24466e;font-size:13px}\n#spark:empty{display:none}\n#spark small{display:block;font-size:12px;margin-bottom:6px;color:#4f647d}\n.note{line-height:1.6}\n.gline,.proof{display:flex;align-items:center;gap:10px}\n.gline{margin-top:3px;font-size:12.5px}\n.gline span{min-width:28px}\n.gline b{min-width:53px;text-align:right;font-variant-numeric:tabular-nums}\n.gtrack{flex:1;position:relative;height:6px;border-radius:8px;background:#dce7f6}\n.gtrack i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#619cfa,#2273eb)}\n.gtrack i.hot{background:linear-gradient(90deg,#ffc365,#e88531)}\n.gtrack s{position:absolute;top:-4px;height:14px;border-left:2px solid #425372}\n.scrub{display:block;appearance:none;cursor:pointer;outline-offset:4px;min-width:0;width:100%;height:18px;padding:0;margin:-6px 0 -4px;border-radius:10px;background:linear-gradient(90deg,#2078f0 0 var(--fill),#dae2eb var(--fill)) center/100% 4px no-repeat}\n.scrub::-webkit-slider-thumb{appearance:none;width:15px;height:15px;border-radius:100%;box-shadow:0 1px 4px #2478ee73;border:2px solid white;background:#2377eb}\n.scrub::-moz-range-thumb{width:13px;height:13px;border-radius:100%;border:2px solid white;background:#2377eb}\n.route{display:flex;justify-content:space-between;position:relative;isolation:isolate}\n.route:before{content:'';position:absolute;top:8px;height:2px;width:calc(100% - 30px);left:15px;background:#cbd8ea;z-index:-1}\n.route span{position:relative;font-size:12px;color:#747983}\n.route span:before{content:'';display:block;width:10px;height:10px;border-radius:50%;background:#d2dceb;border:3px solid #f4f7fc;margin:1px auto}\n.route .done:before{background:#2878f0}\n.route .done{color:#075eb5}\n.eventtitle{display:flex;align-items:center;gap:12px;font-size:19px;color:#b4d7ff;font-weight:600;margin:12px 0 20px}\n.eventtitle i{width:20px;height:20px;border:2px solid #5186c4;border-top-color:#b7efff;border-radius:50%;animation:turn 1s infinite linear}\n.event{position:relative;display:flex;gap:13px;align-items:flex-start;animation:enter .32s both;padding-bottom:21px}\n.event:not(:last-child):after{content:'';position:absolute;top:25px;bottom:0;left:12px;border-left:1px solid #3c5b89}\n.event>span{width:25px;height:25px;display:grid;place-items:center;background:#185ab8;color:white;flex:none;border-radius:50%;box-shadow:0 0 14px #007bff75}\n.event p{line-height:1.65;color:#bed0eb;font-size:14px;margin-top:3px}\n@keyframes turn{to{transform:rotate(360deg)}}\n@media(max-width:850px){\n .flow{gap:8px}\n .flow .primary{min-width:125px}\n .insights{padding:13px}\n .insights b{font-size:14px}\n .insights>div{padding-left:12px}\n .insights small{font-size:12px}\n}\n@media(max-width:740px){\n .flow{display:grid;grid-template-columns:auto 1fr auto 1fr auto;gap:8px;position:relative}\n .flow .primary{grid-column:1/-1;width:100%;border-radius:12px;margin:3px 0 0}\n .insights{display:grid;grid-template-columns:1fr auto;gap:11px}\n .insights>div{display:flex;align-items:center;justify-content:space-between;padding:0;border:0;grid-column:1/-1}\n .insights b{font-size:13px}\n .output:has(.activity){min-height:448px}\n .flow div{white-space:nowrap}\n}\n@media(max-width:590px){\n .hero p{max-width:21em;margin:auto;text-wrap:pretty}\n .hero h1{font-size:clamp(37px,11.75vw,60px)}\n .flow{gap:3px}\n}\n@media(prefers-reduced-motion:reduce){.eventtitle i{animation:none}}\n\n\n.sfoot .insights{margin:0;padding:0;flex:1;gap:14px;text-align:left;border-radius:0}\n.sfoot .insights>div{padding-left:16px;flex:1;min-width:0}\n.sfoot .insights>span{display:none}\n.sfoot .insights>div:first-of-type{border:0;padding:0;flex:1.1}\n.sfoot .insights>div:last-child{flex:.7}\n.sfoot .insights b{font-size:17px;color:#1d1d1f}\n.sfoot .insights>div:first-of-type b{color:#0064cd}\n.sfoot .insights small{font-size:12.5px}\n.standalone .sfoot .insights{background:transparent}\n.sfoot:has(.insights){padding-top:11px;padding-bottom:11px}\n.standalone .sfoot:has(.insights){padding-top:17px;padding-bottom:20px}\n@media(min-width:741px) and (max-width:965px){\n .sfoot{padding:12px 20px}\n .sfoot .insights{gap:8px}\n .sfoot .insights>div{padding-left:9px}\n .sfoot .insights b{font-size:14px}\n .sfoot>div{gap:13px}\n}\n@media(min-width:741px){\n #stage:not(.standalone) .sinner{padding:14px 20px}\n #stage:not(.standalone) .flow{margin:0 auto 12px}\n #stage:not(.standalone) .panel{padding:19px 22px}\n #stage:not(.standalone) .shead{padding:21px 26px 0}\n #stage:not(.standalone) .sfoot{padding-left:26px;padding-right:26px}\n #stage:not(.standalone) .ph{margin-bottom:13px}\n}\n@media(max-width:740px){\n .sfoot:has(.insights){flex-direction:column;padding-top:9px;padding-bottom:calc(10px + env(safe-area-inset-bottom))}\n .sfoot .insights{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0}\n .sfoot .insights>div{display:flex;flex-direction:column;align-items:flex-start;padding:0;gap:0;white-space:nowrap}\n .sfoot .insights>div:nth-of-type(2){display:none}\n .sfoot .insights>div:last-child{align-items:flex-end}\n .sfoot .insights b{font-size:14px}\n .sfoot .insights small{font-size:11.5px}\n .standalone .sfoot:has(.insights){position:sticky;bottom:0;background:white;padding-top:9px;z-index:5}\n}\n@media(max-width:590px){\n .hero p{max-width:20em;text-wrap:balance}\n .hero h1{letter-spacing:-.04em}\n}\n@media(min-width:741px) and (max-height:815px){\n #stage:not(.standalone){height:97dvh}\n #stage:not(.standalone) .panel{padding:15px 18px}\n #stage:not(.standalone) .shead{padding-top:13px}\n #stage:not(.standalone) .tabs{margin-top:2px}\n .sinner #inputs{gap:8px}\n .entry input,.field select{padding-top:6px;padding-bottom:6px}\n .samples{margin-bottom:10px}\n .samples button{padding:6px 3px}\n .panel .outstat{padding:14px 15px}\n .panel .outstat b{font-size:23px}\n .panel .block,.panel p.small{font-size:13.5px}\n .output .block{padding-top:10px;margin-top:10px}\n .panel .letter{font-size:14px}\n #stage:not(.standalone) .sfoot{padding-top:8px;padding-bottom:8px}\n #stage:not(.standalone) .flow{margin-bottom:9px}\n #stage:not(.standalone) .sinner{padding-top:10px;padding-bottom:10px}\n}\n\n\n\n.output #spark{background:#10284b;border:1px solid #ffffff0d;color:#e1edff;margin-top:18px;padding:13px 16px}\n.output #spark small{color:#acc2df}\n.output #spark .gtrack{background:#324664}\n.output #spark .gtrack i:not(.hot){background:linear-gradient(90deg,#237bff,#7ad6ff)}\n.output #spark .gtrack s{border-left:2px solid #deefff}\n.output:has(.activity) #spark{display:none}\n@media(min-width:741px){\n .panel:has(.detail) .detail :is(th,td){padding-top:6px;padding-bottom:6px}\n #stage:not(.standalone) .panel:has(.detail) .entry input{padding-top:8px;padding-bottom:8px}\n}\n@media(max-width:590px){.intro .acts{margin-top:26px}.hero p{max-width:19em}}\n\n#home{container-type:inline-size}\n@container (max-width:1020px){\n  .gallery-body{gap:18px}\n  .case,.method{padding:32px 26px;border-radius:24px}\n  .method .acts{align-items:stretch;flex-direction:column}\n  .method .acts button{align-self:start}\n  .case h3{font-size:23px}\n  .compare{padding:10px 18px}\n  .thead,.trow{grid-template-columns:1.68fr .9fr .9fr .58fr .75fr 1.4fr 18px;gap:7px;font-size:14px}\n  .panel{padding:20px}\n  .sinner{padding:17px 18px}\n  .work{gap:12px}\n  .numbers b{font-size:25px}\n}\n@container (max-width:840px){\n  .gallery-body{grid-template-columns:1fr}\n  #gallery{max-width:660px}\n  .case,.method{padding:35px}\n  .case h3{font-size:27px}\n  .case p,.method p{font-size:17px}\n  .lead{margin-bottom:26px}\n  .method .acts{align-items:center;flex-direction:row}\n  .numbers b{font-size:29px}\n  .compare{padding:0 22px}\n  .thead{display:none}\n  .trow{position:relative;grid-template-columns:1.05fr 1.05fr .8fr .85fr;row-gap:15px;padding:23px 0}\n  .trow span:nth-child(2):before,.trow span:nth-child(3):before,.trow span:nth-child(5):before,.trow strong:nth-child(3):before,.trow strong:nth-child(4):before{display:block;color:var(--gray);font-size:12px;font-weight:400;margin-bottom:3px}\n  .trow span:nth-child(2):before{content:\"原月成本\"}\n  .trow strong:nth-child(3):before{content:\"现月成本\"}\n  .trow strong:nth-child(4):before{content:\"降幅\"}\n  .trow span:nth-child(5):before{content:\"月省工时\"}\n  .trow:first-of-type{border-top:0}\n  .trow small{display:inline;margin-right:8px;font-size:13px}\n  .trow span:nth-child(6){grid-column:1/-1}\n  .trow b{grid-column:1/-1;font-size:18px}\n  .trow svg{position:absolute;top:28px;right:0}\n  .shead{padding:20px 23px 0}\n  .snav h2{font-size:20px}\n  .sname{gap:7px}\n  .sname span{font-size:12px}\n  .panel{padding:17px}\n  .samples button{font-size:13px}\n  .ph h3{font-size:17px}\n}\n@container (max-width:740px){\n .work{grid-template-columns:1fr}\n .sname{align-items:flex-start;flex-direction:column;gap:5px}\n .sname span{font-size:13px}\n .sctrl select{width:60px;overflow:hidden;padding:0;font-size:12px}\n .sctrl .close{margin-left:6px}\n #stage:not(.standalone){width:100%;height:100dvh;border-radius:0}\n .snav h2{font-size:18px}\n .sctrl{gap:5px}\n .snav{gap:6px}\n .sctrl button{width:30px;height:30px}\n .sctrl select{display:none}\n .shead,.standalone .shead{padding:15px 18px 0}\n .sfoot,.standalone .sfoot{flex-direction:column-reverse;align-items:stretch;padding:10px 20px calc(10px + env(safe-area-inset-bottom));gap:8px}\n .standalone .snav,.standalone .tabs,.standalone .sfoot,.standalone .sinner{width:100%}\n .sfoot>span{font-size:11px}\n .sfoot>div{justify-content:space-between}\n .sfoot .notice{bottom:86px;font-size:13px}\n .tabs,.standalone .tabs{gap:24px;margin-top:4px}\n .tabs button{font-size:14px;padding:10px 0}\n .flow{font-size:12.5px;gap:7px;width:100%;margin:0 auto 14px}\n .flow i{font-size:10px;width:22px;height:22px}\n .flow div{gap:4px}\n .flow span{min-width:4px}\n .panel{padding:19px;border-radius:18px}\n .sinner,.standalone .sinner{padding:15px 12px}\n .sinner>.case{padding:24px 19px}\n .ph{margin-bottom:12px}\n .field{font-size:13px;gap:4px}\n #inputs{gap:9px}\n #inputs .block{font-size:13px}\n .entry input,.field select{padding:8px 10px}\n .samples{margin-bottom:10px}\n .outstat{padding:16px}\n .outstat b,.costwork .outstat b{font-size:22px}\n .sinner .case p{font-size:15px}\n .sinner .case .numbers{grid-template-columns:1.12fr 1.05fr .8fr}\n .sinner .numbers b{font-size:clamp(21px,5.7vw,27px)}\n #stage .output{scroll-margin-top:10px}\n .jump-result{display:flex!important;width:100%;margin:14px 0 0;font-size:14px;border-radius:12px;padding:11px 0}\n}\n.jump-result{display:none}\n@container (max-width:590px){\n .hero{min-height:clamp(550px,83svh,760px);padding:85px 20px 134px;background:radial-gradient(ellipse 90% 39% at 50% 107%,#17386c 0%,#0b1c3a 48%,transparent 100%),black}\n .hero .eyebrow{font-size:16px}\n .hero h1{font-size:clamp(46px,12.5vw,70px);line-height:1.16;letter-spacing:-.03em;margin:22px 0}\n .hero p{font-size:16px;line-height:1.7}\n .hero p br{display:none}\n .intro .acts{gap:23px;font-size:17px;margin-top:32px}\n .hero .primary{padding:13px 24px}\n #gallery{width:91%;padding:58px 0 30px}\n .kicker{font-size:13px}\n .lead .kicker{font-size:16px;margin-bottom:10px}\n .lead{gap:22px;margin-bottom:20px}\n .lead h2{font-size:clamp(25px,6.45vw,32px)}\n .switch button{font-size:13px;padding:9px 14px}\n .case,.method{padding:28px 23px;border-radius:24px}\n .case h3,.method h3{font-size:clamp(21px,5.3vw,26px);margin-top:12px;line-height:1.35}\n .method h3{font-size:26px}\n .case p,.method p{font-size:15px;line-height:1.75;margin-bottom:12px}\n .numbers{padding:16px 0 13px}\n .numbers b{font-size:clamp(19px,5.6vw,27px)}\n .numbers span{font-size:12px}\n .case .acts,.method .acts{padding-top:8px;font-size:15px;gap:18px}\n .case .primary{padding:11px 21px}\n .method .acts{gap:12px}\n .method select{flex:auto;width:100%}\n .equation{font-size:14px}\n footer{align-items:flex-start;flex-direction:column;gap:13px;font-size:13px}\n .trow{font-size:13px}\n .compare{padding:0 17px;border-radius:22px}\n}\n@container (max-width:370px){\n .sname h2{font-size:16px}\n .sctrl button{width:26px;height:26px}\n .shead{padding:15px 12px 0}\n .sctrl{gap:3px}\n .flow{font-size:12px;gap:4px}\n .case,.method{padding:24px 17px}\n .panel{padding:15px}\n .ph h3{font-size:16px}\n .sinner .case .numbers b{font-size:18px}\n .samples button{font-size:12px}\n .method .acts{flex-direction:column;align-items:stretch}\n}\n</style>\n<noscript>本页需要浏览器启用 JavaScript。也可直接阅读随附的案例卡 PDF。</noscript>\n<div id=\"home\"></div>\n<dialog id=\"stage\" aria-labelledby=\"stageTitle\"></dialog>\n<div id=\"print\"></div>\n<div role=\"status\" id=\"toast\"></div>\n" ;

'use strict';
const EMBED=true;

const DATA=[{"id":1,"name":"自动营销获客","title":"询盘一到，AI 自动分给销售","client":"户外用品出口企业，主要向海外经销商批发露营装备。","problem":"3名销售每月从邮箱和官网整理600条询盘，逐条查重、分派，人工成本约10,800元。大额询价常夹在样品咨询里，平均4小时才分到人。","solution":"7天接通邮箱、官网表单和客户管理系统。新询盘一到，AI获客专员自动提取采购量和交期，分派销售并起草英文回信。","result":"月成本降至5,400元，省下126小时。询盘平均5分钟就能分到销售手里。","people":3,"hours":180,"left":54,"rate":60,"fee":2160,"days":7,"workload":"600条询盘","metric":"平均分派时间从4小时缩至5分钟","unit":"平均分派时间","prior":"4小时","post":"5分钟","demo":"先处理500顶帐篷的询价，再换成样品咨询，比较分级、负责人和回信草稿。","proof":"从客户管理系统导出询盘收到及首次分派时间，按唯一询盘编号去重，另核对销售工时和服务账单。","caption":"一封要订500顶帐篷的邮件到了，谁最先看到它？系统先分派，再把采购量和交期写进回信草稿。销售可以直接核对库存和运费。","short":"营销获客","act":"分派询盘","no":"01","before":10800,"now":5400},{"id":2,"name":"制造业 AI 赋能系统","title":"工单一开，AI 自动查缺料","client":"五金制造企业，按订单生产橱柜铰链。","problem":"2名计划员每月要核对300张工单，逐项查物料清单和可用库存，人工成本约14,400元。少算一包螺钉，就可能等到车间领料才发现缺口。","solution":"14天接通生产工单和仓库系统。工单一开，AI备料员自动拆解用料、比对库存，把缺料清单交给计划员确认。","result":"月成本降至6,480元，每月腾出150小时。单张工单平均核料时间从40分钟缩至10分钟。","people":2,"hours":200,"left":50,"rate":72,"fee":2880,"days":14,"workload":"300张工单","metric":"每单核料从40分钟缩至10分钟","unit":"每单核料时间","prior":"40分钟","post":"10分钟","demo":"核对1,000套铰链的用料，再把数量改成800套，查看螺钉缺口是否消失。","proof":"核对相同产品系列的工单、物料清单版本和库存快照，用计时记录比较每单核料工时，并检查补料记录。","caption":"一套铰链用4颗螺钉，做1,000套就要4,000颗。仓库只有3,600颗，计划员现在开工前就能看到还差400颗。","short":"制造备料","act":"核对物料","no":"02","before":14400,"now":6480},{"id":3,"name":"24小时跨境运营员工","title":"AI 全天巡店，缺货前自动预警","client":"家居跨境电商企业，在北美经营3家网店。","problem":"2名运营轮流查看300款商品的库存和销量，夜间低库存提醒平均晚3小时才到，每月巡店人工成本约9,000元。遇到促销，热卖款尤其容易断货。","solution":"10天接通店铺后台和海外仓台账。AI运营员全天自动巡店，用库存和销量推算可售天数，低于补货周期就通知值班人。","result":"月成本降至4,950元，每月少花105小时巡店。预警平均用时缩至8分钟。","people":2,"hours":150,"left":45,"rate":60,"fee":2250,"days":10,"workload":"3家店共300款商品","metric":"平均预警延迟从3小时缩至8分钟","unit":"平均预警延迟","prior":"3小时","post":"8分钟","demo":"把保温杯日销量从20件调到40件，比较库存可售天数与补货周期，查看预警。","proof":"从店铺库存快照和通知日志还原首次跌破阈值与发出提醒的时间，核对巡店排班及服务账单。","caption":"仓里还有180个保温杯。平时每天卖20个，够卖9天。促销时一天卖40个，只够4天半，等不到下一批货就可能卖完。","short":"跨境运营","act":"检查库存","no":"03","before":9000,"now":4950},{"id":4,"name":"自动提效系统","title":"AI 自动对账，只把差额交给财务","client":"连锁烘焙企业，经营12家门店。","problem":"3名财务每天从收银系统和外卖平台导出订单，逐笔比对实收金额。每人每天要花3小时，月人工成本约9,000元，碰到退款还得翻查原单。","solution":"5天接通收银系统和平台结算单。每天结算后，AI对账员自动匹配订单、扣除退款和手续费，只把差异单交给财务。","result":"月成本降至3,150元，每人每天对账缩至36分钟。按每月20个工作日算，共省144小时。","people":3,"hours":180,"left":36,"rate":50,"fee":1350,"days":5,"workload":"12家门店，20个工作日","metric":"每人每天对账从3小时缩至36分钟","unit":"每人每天对账","prior":"3小时","post":"36分钟","demo":"核对收银单和结算单，找出少到账的订单，修正退款金额后再对一次。","proof":"核对收银流水、退款明细、手续费及平台实收，抽查差异单处理记录，按每人每日对账计时核算工时。","caption":"财务最费时间的是从一堆正常订单里找出少到账的那一笔。把退款、手续费和实收放在一起，差额就有了排查起点。","short":"财务对账","act":"核对账款","no":"04","before":9000,"now":3150},{"id":5,"name":"竞对分析系统","title":"AI 自动追踪竞品券后价","client":"小家电品牌企业，主营便携咖啡机。","problem":"2名市场专员每天手工查看40款竞品的公开售价和优惠券，每月人工成本约8,000元。等汇总表发出来，限时优惠往往已经结束。","solution":"7天接通授权价格数据源和企业群。优惠一变，AI竞对分析员自动匹配同规格商品、计算券后跌幅，超出阈值就提醒运营。","result":"月成本降至3,600元，每月节省75小时。发现降价到发出提醒的平均用时从6小时缩至15分钟。","people":2,"hours":100,"left":25,"rate":80,"fee":1600,"days":7,"workload":"每日跟踪40款竞品","metric":"平均提醒用时从6小时缩至15分钟","unit":"平均提醒用时","prior":"6小时","post":"15分钟","demo":"比较两款同规格咖啡机的券后价，再把提醒阈值从5%调到15%，查看哪些降价值得跟进。","proof":"保存相同规格商品的价格快照、券使用条件和通知日志。以数据源首次记录降价至通知发出的时长计算。","caption":"标价没变，多了一张30元券，顾客实际支付的价格就变了。运营看到的是券后的跌幅，再决定要不要跟进。","short":"竞对分析","act":"监测降价","no":"05","before":8000,"now":3600},{"id":6,"name":"24小时售后回复员工","title":"AI 全天查件，自动用英语回复","client":"跨境鞋服电商企业，主要服务英语市场。","problem":"3名客服轮班处理每月2,400条售后消息，人工成本约20,000元。夜间买家追问包裹到哪了，平均要等2小时才能收到答复。","solution":"7天接通客服收件箱、订单和物流系统。买家发来消息，AI售后专员自动核验订单、查询物流并用英语回复，退款争议转人工。","result":"月成本降至8,000元，降幅60%，每月释放300小时。夜间平均首次回复缩至1分钟。","people":3,"hours":400,"left":100,"rate":50,"fee":3000,"days":7,"workload":"2,400条售后消息","metric":"夜间平均首次回复从2小时缩至1分钟","unit":"夜间平均首响","prior":"2小时","post":"1分钟","demo":"先查看夜间查件的英文回复，再切换到退款争议，检查转人工时保留了哪些信息。","proof":"用同一时区、相同夜间范围的工单比较首条有效回复时间，排除自动回执，抽查转人工记录和客服工时。","caption":"买家半夜问包裹在哪，先用已核验的订单查到最新物流，再回一封有具体进度的英文消息。涉及退款争议，带上订单信息转给人工。","short":"售后回复","act":"回复售后","no":"06","before":20000,"now":8000},{"id":7,"name":"海外合规自动审查专员","title":"AI 自动标出缺少依据的宣传语","client":"清洁用品出口企业，为美国市场准备英文商品页。","problem":"2名审核员每月初审320份文案，逐句查找功效描述，再翻文件核对检测依据，人工成本约16,000元。遇到缺少报告的宣传语，还得退回补件。","solution":"12天接通商品库和报告库。文案提交后，AI合规专员自动定位功效宣称、查找对应报告，把缺件和原句交给专员终审。","result":"初审月成本降至9,600元，每月省96小时。单份初审从30分钟缩至12分钟。","people":2,"hours":160,"left":64,"rate":100,"fee":3200,"days":12,"workload":"320份英文文案","metric":"每份初审从30分钟缩至12分钟","unit":"每份初审时间","prior":"30分钟","post":"12分钟","demo":"检查含有99.9%除菌宣称的商品文案，再切换报告状态，比较补证清单和人工复核事项。","proof":"留存脱敏的文案版本、内部清单版本、证明材料索引和初审计时。仅比较初审工时，另行记录终审意见。","caption":"看到“去除99.9%的细菌”时，审核员需要知道对应的是哪一份报告。系统把原句、材料状态和待核对项放在一起，最终结论由人作出。","short":"合规初审","act":"检查文案","no":"07","before":16000,"now":9600}];
const icons={
 tile:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 list:'<path d="M3 5h18M3 12h18M3 19h18M8 5v14"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 4.65A1.6 1.6 0 0 1 8.4 3.3l12 7.35a1.6 1.6 0 0 1 0 2.7l-12 7.35A1.6 1.6 0 0 1 6 19.35Z"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 right:'<path d="m9 5 7 7-7 7"/>',
 left:'<path d="m15 5-7 7 7 7"/>',
 cross:'<path d="m6 6 12 12M6 18 18 6"/>',
 calc:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 6h6m-6 5h1m4 0h1m-6 4h1m4 0h1m-6 3h1m4 0h1"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
 save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 print:'<path d="M6 8V3h12v5M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6zM17 11h1"/>',
 reset:'<path d="M4 11a8 8 0 1 1 2 7m-2-7V5m0 6h6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 10-12h-8z"/>',
 paper:'<path d="M5 3h10l4 4v14H5zM9 11h6m-6 4h5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
 money:'<path d="m5 4 7 8 7-8M6 12h12m-12 4h12m-6-4v9"/>'
};
const icon=(key,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</svg>`;
const $=q=>ROOT.querySelector(q),all=q=>Array.from(ROOT.querySelectorAll(q)),fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2}),yuan=n=>'¥'+fmt(n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const disclaimer='客户案例已脱敏，企业信息和数字经过抽象处理。';
const basis='月成本按投入工时折算，现成本含 AI 服务费，不含一次性接入费。释放的工时不等于实际少发的工资。';
// All examples run locally on deterministic rules. Demo inputs are illustrative presets, not client records.
const examples={
1:[
 ['批量采购',{qty:500,days:30,shop:'澳洲经销商'}],
 ['样品咨询',{qty:2,days:0,shop:'线上零售商'}],
 ['小批试单',{qty:80,days:60,shop:'户外用品店'}]
],
2:[['原始工单',{qty:1000,screws:3600}],['小批订单',{qty:800,screws:3600}],['追加生产',{qty:1300,screws:3600}]],
3:[['日常销售',{stock:180,sales:20,lead:7}],['促销高峰',{stock:180,sales:40,lead:7}],['补货到仓',{stock:540,sales:40,lead:7}]],
4:[['原始账单',{refund:10,deposited:68}],['补录退款',{refund:20,deposited:68}],['重复入账',{refund:20,deposited:136}]],
5:[['日常监测',{coupon:30,threshold:5}],['放宽阈值',{coupon:30,threshold:15}],['加大优惠',{coupon:60,threshold:15}]],
6:[['夜间查件',{topic:'查物流',status:'运输中',auth:'已核验'}],['退款争议',{topic:'要求退款',status:'显示已送达',auth:'已核验'}],['身份待核',{topic:'查物流',status:'运输中',auth:'待核验'}]],
7:[['缺少报告',{copy:'可去除厨房台面上99.9%的细菌。',proof:'未上传'}],['已有附件',{copy:'可去除厨房台面上99.9%的细菌。',proof:'已上传报告 R-17'}],['日常描述',{copy:'适合厨房台面的日常清洁。',proof:'未上传'}]]
};
const formField=(s,k,l,u,lo=0,hi=999999,step=1)=>`<label class="field"><span>${l}</span><span class="entry"><input autocomplete="off" type="number" name="${k}" inputmode="${step==1?'numeric':'decimal'}" value="${esc(s[k])}" min="${lo}" max="${hi}" step="${step}" required><i>${u}</i></span></label>`;
const selectField=(s,k,l,a)=>`<label class="field"><span>${l}</span><select name="${k}">${a.map(v=>`<option${v===s[k]?' selected':''}>${v}</option>`).join('')}</select></label>`;
const labelBlock=(t,s,cls='')=>`<div class="block ${cls}"><div class="muted small">${t}</div><div>${s}</div></div>`;
const stat=(t,s,alert=false)=>`<div class="outstat ${alert?'warn':''}"><b>${t}</b><span>${s}</span></div>`;
const grid=(head,rows)=>`<table class="detail"><thead><tr>${head.map(v=>'<th>'+v+'</th>').join('')}</tr></thead><tbody>${rows.map(cols=>'<tr>'+cols.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
const flag=(x,y=false)=>`<b class="${y?'amber':'emerald'}">${x}</b>`;
const taskHeading=['','来自官网的采购询盘','生产工单 · MO-0826','北美仓 · 保温杯 T18','平台结算 · 门店 03','便携咖啡机 · 350 毫升','英语客服 · 工单 CS-621','美国站 · 清洁剂 CL-07'];
const outputHeading=['','分派结果与回信草稿','物料核对单','库存预警','对账差异单','竞品价格提醒','买家回复与处理记录','初审记录'];
function demoInput(id,s){
 const f=(...a)=>formField(s,...a),o=(...a)=>selectField(s,...a);
 switch(id){
  case 1:return o('shop','客户类型',['澳洲经销商','线上零售商','户外用品店'])+f('qty','意向采购量','顶',1,100000)+f('days','期望交期 · 0 表示未提供','天',0,365)+labelBlock('分派规则','至少200顶且交期在45天内优先跟进。5顶及以下归入样品咨询，其余按常规询价分派。');
  case 2:return f('qty','铰链生产数量','套',1,99999)+f('screws','螺钉可用库存','颗')+labelBlock('每套物料清单 · 版本 B','铰杯 1 个，底座 1 个，螺钉 4 颗。可用库存已扣除其他订单占用量，本次不计损耗。');
  case 3:return f('stock','当前可售库存','件')+f('sales','预计日均销量','件 / 天',0,9999)+f('lead','补货到仓周期','天',1,120)+labelBlock('预警规则','预计可售天数短于到仓周期时提醒值班人。按销量不变、没有在途库存估算。');
  case 4:return grid(['订单','订单额','退款','手续费'],[['A01',128,0,8],['A02',96,'可调整',8],['A03',80,0,4]])+f('refund','A02 · 累计退款','元',0,88,.01)+f('deposited','A02 · 实际到账','元',0,10000,.01)+labelBlock('核对规则','应收 = 订单额 − 退款 − 手续费。差额 = 实收 − 应收。三笔订单均为人民币结算。');
  case 5:return grid(['竞品','上次券后','本次标价'],[['A 款','¥299','¥299'],['B 款','¥319','¥309']])+f('coupon','A 款 · 本次直减券','元',0,299,.01)+f('threshold','跌幅超过此值才提醒','%',0,100,.1)+labelBlock('价格口径','同币种、同规格、单件可用的直减券。B 款本次无券。跌幅以上次券后价为基准。');
  case 6:return o('topic','买家诉求',['查物流','要求退款'])+o('auth','账号与订单归属',['已核验','待核验'])+o('status','示例物流状态',['运输中','显示已送达','暂无更新'])+labelBlock('处理规则','先核验订单归属。退款或物流异常转人工，不擅自退款、不承诺到货时间。');
  case 7:return `<label class="field"><span>商品文案 · 中文译文</span><textarea required name="copy" maxlength="500" rows="3">${esc(s.copy)}</textarea></label>`+o('proof','该商品检测材料',['未上传','已上传报告 R-17'])+labelBlock('内部清单 · M-03','演示仅查找百分比、细菌、杀菌、消毒等功效表述。附件只表示文件存在，内容尚待人工核对。');
 }
}
function demoOutput(id,s){
 switch(id){
  case 1:{
   let lead=s.qty>=200&&s.days>0&&s.days<=45, sample=s.qty<=5;
   let type=lead?'A 级 · 优先询价':sample?'样品咨询':'B 级 · 常规询价',owner=lead?'大客户销售组':sample?'样品专员':'区域销售组';
   const draft=`您好，已收到您对 ${fmt(s.qty)} 顶露营帐篷的询价。${s.days?'我们会尽快确认能否在 '+s.days+' 天内送达。':'您希望哪天收到货？'}请提供收货地区和邮编，方便我们核算${sample?'样品费':'报价'}和运费。`;
   return stat(type,`分派给${owner}，等待销售确认回信。`)+labelBlock('客户管理系统 · 新建跟进项',`${s.shop}询价 ${fmt(s.qty)} 顶露营帐篷，${s.days?'希望 '+s.days+' 天内交货':'交期未提供'}。${lead?'优先核对库存和交付能力。':sample?'确认样品费与寄送方式。':'确认规格与报价阶梯。'}`)+labelBlock('回信草稿 · 中文译文 · 未发送',draft,'letter');
  }
  case 2:{
   const items=[['铰杯',s.qty,1200,'个'],['底座',s.qty,1100,'个'],['螺钉',s.qty*4,s.screws,'颗']],short=items.filter(a=>a[1]>a[2]);
   return stat(short.length?short.length+' 种物料不足':'物料齐套',short.length?'请计划员确认缺口后安排补料。':'当前库存可满足这张工单。',short.length)+grid(['物料','需求','可用','缺口'],items.map(([n,q,k])=>[n,fmt(q),fmt(k),flag(fmt(Math.max(0,q-k)),q>k)]))+labelBlock('备料建议',short.length?short.map(([n,q,k,u])=>n+'还差 '+fmt(q-k)+' '+u).join('，')+'。先查在途采购，再决定补料数量。':'可进入排产复核，暂不需要新增采购。')+`<p class="small muted">螺钉需求 = ${fmt(s.qty)} 套 × 4 颗 = ${fmt(s.qty*4)} 颗</p>`;
  }
  case 3:{
   const gap=s.lead*s.sales-s.stock,days=s.sales?s.stock/s.sales:0;
   const label=!s.sales?'暂无销量预测':gap>0?'需要预警':gap===0?'临界库存':'库存充足';
   return stat(label,!s.sales?'日销量为零，无法推算售罄时间。':`现有库存预计可售 ${fmt(days)} 天，补货需 ${s.lead} 天。`,gap>0||!s.sales)+grid(['现有库存','周期需求','预计缺口'],[[fmt(s.stock)+' 件',fmt(s.sales*s.lead)+' 件',flag(fmt(Math.max(gap,0))+' 件',gap>0)]])+labelBlock(gap>0?'给值班运营的预警草稿':'巡店记录',!s.sales?'请核实最近的销售记录，检查商品是否仍在售。':gap>0?`北美仓 T18 预计在到货前 ${fmt(s.lead-days)} 天售罄。请核对邻仓能否调拨 ${fmt(gap)} 件，或联系供应商加急。`:gap===0?'库存刚好覆盖补货期，暂未触发预警，建议关注销量波动。':'库存可以覆盖补货周期，继续监测。')+'<p class="muted small">周期需求 = 日均销量 × 补货天数</p>';
  }
  case 4:{
   let plan=+(88-s.refund).toFixed(2),diff=+(s.deposited-plan).toFixed(2);
   return stat(diff?(diff<0?'少到账 ':'多到账 ')+yuan(Math.abs(diff)):'3 笔全部相符',diff?'已匹配 3 笔订单，A02 需要人工核对。':'收银记录与平台结算金额一致。',diff!==0)+grid(['订单','应收','实收','差额'],[['A01',120,120,0],['A02',fmt(plan),fmt(s.deposited),flag((diff>0?'+':'')+fmt(diff),!!diff)],['A03',76,76,0]])+labelBlock('A02 · 核算明细',`96 − ${fmt(s.refund)} − 8 = ${fmt(plan)} 元。${diff===0?'本次核对没有差额。':diff<0?'请查看是否有尚未入账的退款或平台扣款。':'请查看是否重复结算或存在额外补贴。'}`)+'<p class="small muted">差异仅供核对，不会修改原始账目。</p>';
  }
  case 5:{
   let rows=[['A 款',299,299-s.coupon],['B 款',319,309]].map(([name,h,p])=>({name,p,d:(h-p)/h*100})),hits=rows.filter(r=>r.d>s.threshold+1e-9);
   return stat(hits.length?hits.length+' 款触发提醒':'本轮无需提醒',`监测 2 款同规格咖啡机，提醒阈值为 ${fmt(s.threshold)}%。`,hits.length)+grid(['竞品','券后价','跌幅','处理'],rows.map(r=>[r.name,yuan(r.p),fmt(r.d)+'%',flag(hits.includes(r)?'提醒':'观察',hits.includes(r))]))+labelBlock(hits.length?'运营群消息草稿':'监测记录',hits.length?hits.map(r=>`${r.name}券后 ${yuan(r.p)}，较上次下降 ${fmt(r.d)}%。`).join('')+'请核对优惠有效期和可用地区，再决定是否调整活动。':'两款商品的跌幅都未超过阈值，保留快照，继续观察。')+'<p class="small muted">只生成提醒，不会自动调整自家售价。</p>';
  }
  case 6:{
   let auth=s.auth==='已核验',refund=s.topic==='要求退款',handoff=refund||s.status!=='运输中';
   let draft=!auth?'请先登录账号，在订单列表中打开这笔订单，方便我们安全核验。您无需提供密码或付款信息。':refund?'很抱歉这笔订单给您带来不便。退款申请已转给售后团队审核，我们会在本次对话中跟进。':s.status==='运输中'?'您的包裹已于当地时间昨晚 10 点 20 分离开分拨中心，正发往配送站。承运商还未确认送达日期。':s.status==='显示已送达'?'承运商记录显示包裹已送达。如果您还没收到，请先确认是否有人代收。我们也会核对签收记录。':'物流暂时没有新的扫描记录，我们会向承运商核实并在这里回复您。';
   return stat(!auth?'先验证订单归属':handoff?'转交人工客服':'可直接回复',!auth?'不向买家披露任何物流详情。':handoff?'保留上下文，等待客服处理。':'已匹配该买家的物流记录。',!auth||handoff)+labelBlock('买家消息 · 中文译文 · 02:14',refund?'我想申请退款，能帮我处理一下吗？':'我的包裹到哪里了？我一直没收到。','letter')+labelBlock('建议回复 · 中文译文 · 02:15 · 未发送',draft,'letter')+labelBlock('内部备注',!auth?'等待买家通过订单页核验，随后按诉求分流。':`订单尾号 1082 · ${s.status} · ${refund?'查验退款条件与履约凭证，不自动退款。':handoff?'请核查承运商扫描记录。':'最近扫描为当地时间 22:20，已离开分拨中心。'}`);
  }
  case 7:{
   const regex=/抑菌|杀菌|灭菌|除菌|抗菌|细菌|病毒|杀灭|消毒|无毒|零刺激|永久有效|百分之百|\d+(?:\.\d+)?\s*[%％]|\b(?:bacteria(?:l)?|antibacterial|germs?|kill(?:s|ing)?|disinfect(?:ant|s|ion|ing)?|saniti[sz](?:e|es|ing|er)|viruses|virus)\b/gi;
   let terms=[...s.copy.matchAll(regex)],proved=s.proof.startsWith('已'),has=!!terms.length,html='',last=0;
   for(const t of terms){html+=esc(s.copy.slice(last,t.index))+'<mark>'+esc(t[0])+'</mark>';last=t.index+t[0].length} html+=esc(s.copy.slice(last));
   return stat(has?proved?'待核对证据':'待补充材料':'未命中示例规则',has?`命中 ${terms.length} 处可能需要依据的表述。`:'请继续完成人工终审。',has)+labelBlock('原句定位 · M-03',html,'letter')+labelBlock('人工复核事项',has?(proved?'报告 R-17 已上传。请核对报告中的具体产品、测试方法、作用时间和结论能否支持原句。':'请补充同一产品的检测报告，核对测试对象、适用表面和作用条件。依据不足时，先撤下相关宣称。'):'当前规则只筛查部分功效表述。请核实商品属性、适用市场和其他上架要求。')+'<p class="small muted">仅为内部清单演示，不构成法律意见或上架许可。</p>';
  }
 }
}


const sliders={1:['qty',1000],2:['qty',1600],3:['sales',60],4:['refund',88],5:['threshold',30]};
function sliderAttach(id){
 if(!sliders[id])return;
 const [k,ceiling]=sliders[id],el=$('#inputs [name='+k+']');
 const t=document.createElement('input');
 t.type='range';t.className='scrub';t.min=el.min;t.step=el.step;t.max=Math.max(ceiling,+el.value);
 t.setAttribute('aria-label','拖动调整'+el.closest('label').firstElementChild.innerText);
 t.dataset.for=k;
 el.closest('label').after(t);
}
function sliderUpdate(s){
 const t=$('.scrub'); if(!t)return;
 t.max=Math.max(+t.max,s[t.dataset.for]);t.value=s[t.dataset.for];
 t.style.setProperty('--fill',(t.value-t.min)/(t.max-t.min)*100+'%');
}
function underlay(a){
 return `<div class="insights"><span>月度测算</span><div><small>月成本 · 省 ${yuan(a.before-a.now)}</small><b>${yuan(a.before)} → ${yuan(a.now)}</b></div><div><small>${a.unit}</small><b>${a.prior} → ${a.post}</b></div><div><small>每月释放工时</small><b>${a.hours-a.left} 小时</b></div></div>`;
}
function spark(id,s){
 let title='',segments='';
 function line(label,n,den,v,c=false,guide=0){
  return `<div class="gline"><span>${label}</span><div class="gtrack"><i style="width:${den?Math.min(100,Math.max(0,n/den*100)):0}%" class="${c?'hot':''}"></i>${guide?'<s style="left:'+Math.min(100,guide*100/den)+'%"></s>':''}</div><b>${v}</b></div>`;
 }
 if(id===1){
  title='询盘摘录 · 模拟来信';
  segments=`<div class="note">您好，我们计划采购 ${fmt(s.qty)} 顶露营帐篷。${s.days?'能在 '+s.days+' 天内送到吗？':'请提供报价和预计交期。'}</div>`;
 }else if(id===2){
  title='库存覆盖率 · 满足本单需求即为 100%';
  segments=[['铰杯',1200/s.qty],['底座',1100/s.qty],['螺钉',s.screws/(4*s.qty)]].map(([k,v])=>line(k,v,1,fmt(Math.min(100,Math.floor(v*1000)/10))+'%',v<1)).join('');
 }else if(id===3){
  const days=s.sales?s.stock/s.sales:0,max=Math.max(s.lead,days)*1.1;
  title='可售天数与补货周期';
  segments=line('可售',days,max,s.sales?fmt(days)+' 天':'待确认',days<s.lead,s.lead)+line('补货',s.lead,max,s.lead+' 天');
 }else if(id===4){
  let n=+(88-s.refund).toFixed(2),max=Math.max(n,s.deposited);
  title='订单 A02 · 回款对照';
  segments=line('应收',n,max,yuan(n))+line('实收',s.deposited,max,yuan(s.deposited),s.deposited!==n);
 }else if(id===5){
  const r1=s.coupon/299*100,r2=10/319*100,max=Math.max(20,r1,r2,s.threshold)*1.06;
  title='券后跌幅 · 竖线为提醒阈值';
  segments=[['A 款',r1],['B 款',r2]].map(([n,v])=>line(n,v,max,fmt(v)+'%',v>s.threshold+1e-9,Math.max(.001,s.threshold))).join('');
 }else if(id===6){
  const ok=s.auth==='已核验';
  title='物流节点 · 承运商记录';
  let steps=['接单','发出','中转','送达'],at=!ok?-1:s.status==='暂无更新'?0:s.status==='运输中'?2:3;
  segments=ok?`<div class="route">${steps.map((step,i)=>`<span class="${i<=at?'done':''}">${step}</span>`).join('')}</div>`:'<div class="note">验证订单归属后才可查看。</div>';
 }else if(id===7){
  title='材料索引 · CL-07';
  segments=`<div class="proof">${icon('paper',22)}<b>${s.proof==='未上传'?'暂无检测报告':'R-17　待核实适用范围'}</b></div>`;
 }
 return `<small>${title}</small>${segments}`;
}
function record(id,v){
 const logs=[];
 switch(id){
 case 1:{
  const p=v.qty>=200&&v.days>0&&v.days<=45;
  logs.push(['新询盘触发任务',v.shop+'提交了露营帐篷询价。'],['AI 提取采购需求',`采购 ${fmt(v.qty)} 顶，${v.days?'期望 '+v.days+' 天内交货。':'未填写交期。'}`],['自动分派销售',p?'符合大宗采购与交期要求，优先分给大客户销售组。':v.qty<=5?'数量不超过5顶，分给样品专员。':'常规询价，分给区域销售组。'],['生成英文回信','生成跟进项和邮件草稿，等销售确认后发送。']);break;
 }
 case 2:{
  const n=Math.max(0,4*v.qty-v.screws),lines=[v.qty>1200,v.qty>1100,n>0].filter(x=>x).length;
  logs.push(['新工单触发任务',`工单 MO-0826 计划生产 ${fmt(v.qty)} 套铰链。`],['AI 拆解物料清单',`每套 4 颗螺钉，合计需要 ${fmt(4*v.qty)} 颗。同步计算铰杯和底座用量。`],['自动比对仓库库存',`螺钉可用 ${fmt(v.screws)} 颗，${n?'还缺 '+fmt(n)+' 颗。':'足够生产。'}`],['生成核料单',lines?lines+' 种物料有缺口，交计划员确认补料。':'全部物料充足，交计划员复核排产。']);break;
 }
 case 3:{
  const gap=v.sales*v.lead-v.stock;
  logs.push(['夜间库存更新','北美仓保温杯 T18 当前库存 '+fmt(v.stock)+' 件。'],['AI 估算售罄时间',v.sales?`按日销 ${v.sales} 件估算，还能销售 ${fmt(v.stock/v.sales)} 天。`:'近期日销量为零，请运营复核商品状态。'],['自动核对补货周期',`未来 ${v.lead} 天预计销售 ${fmt(v.sales*v.lead)} 件。`],['生成巡店记录',gap>0?`生成预警，提醒值班人核实 ${fmt(gap)} 件的调拨需求。`:v.sales?'库存可以覆盖补货周期，不打扰值班人。':'销量异常，已列入人工核查清单。']);break;
 }
 case 4:{
  const diff=+(v.deposited+v.refund-88).toFixed(2);
  logs.push(['平台结算单到达','收银记录与结算单均有 3 笔订单。'],['AI 自动匹配订单号','A01、A02、A03 匹配成功。'],['逐笔核算应收',`A02 扣除退款 ${yuan(v.refund)} 和手续费 ¥8 后应收 ${yuan(88-v.refund)}。`],['生成差异清单',diff?`A02 ${diff<0?'少':'多'}到账 ${yuan(Math.abs(diff))}，只提交这一笔给财务复核。`:'三笔金额相符，待复核清单为空。']);break;
 }
 case 5:{
  const drop=v.coupon/299*100,cnt=[drop,10/319*100].filter(p=>p>v.threshold+1e-9).length;
  logs.push(['竞品价格源更新','发现两条同规格便携咖啡机的价格记录。'],['AI 识别优惠条件',`A 款可用 ${yuan(v.coupon)} 直减券，B 款无券。`],['自动对比历史价格',`A 款券后价为 ${yuan(299-v.coupon)}，较上次下降 ${pct(drop)}。`],['筛选并生成提醒',cnt?`${cnt} 款跌幅超过 ${v.threshold}%，已生成运营群提醒草稿。`:'本次无超阈值降价，只保留价格记录。']);break;
 }
 case 6:{
  const ok=v.auth==='已核验',hand=v.topic==='要求退款'||v.status!=='运输中';
  logs.push(['夜间消息触发任务','02:14 收到一条英语售后消息。'],['AI 识别买家诉求',v.topic==='查物流'?'买家想知道包裹当前的位置。':'买家申请退款，需要客服审核。'],['自动核验订单归属',ok?'匹配买家账号，查询该订单的物流记录。':'暂未完成核验，不读取物流详情。'],[ok&&hand?'转交人工客服':'生成英文答复',!ok?'引导买家登录账号，通过订单页面核验。':hand?'附上问题摘要和订单进度，等待客服处理。':'根据最近的承运商记录拟好英文回复。']);break;
 }
 case 7:{
  const hits=$('#computed').querySelectorAll('mark').length;
  logs.push(['商品文案提交初审','美国站商品 CL-07，匹配内部审核清单 M-03。'],['AI 标出功效宣称',hits?'定位到 '+hits+' 处需核对的表述。':'当前样例规则未命中待核查表述。'],['自动查找检测依据',!hits?'无需为本条规则追加材料。':v.proof==='未上传'?'未找到匹配报告，列入待补材料。':'报告 R-17 已上传，适用范围仍需确认。'],['提交人工终审','汇总文案原句、材料状态和待核事项，不自动批准上架。']);break;
 }
 }
 return logs;
}
let clock=0;
function stopPlayback(){
 clearTimeout(clock);
 const btn=$('[data-run]');if(btn){btn.disabled=false;btn.innerHTML=icon('play',14)+'AI 自动演示'}
 const log=$('.activity');
 if(log){log.remove();$('#computed').hidden=false;$('.live').textContent='实时模拟'}
}
function playback(){
 if(tab!=='demo'||$('[data-save]').disabled)return;
 stopPlayback();
 const steps=record(active.id,state()),btn=$('[data-run]');
 btn.disabled=true;btn.textContent='自动执行中…';
 const log=document.createElement('div');
 log.className='activity';log.setAttribute('aria-live','polite');
 $('#computed').hidden=true;
 $('.output').appendChild(log);
 log.innerHTML=`<div class="eventtitle"><i></i>正在模拟自动化流程</div>`;
 if(innerWidth<741)$('.output').scrollIntoView({block:'start',behavior:'instant'});
 let n=0;
 function advance(){
  if(!log.isConnected)return;
  if(n===4){
   $('.eventtitle').textContent='流程演示完成';
   clock=setTimeout(stopPlayback,1150);return;
  }
  $('.live').textContent='步骤 '+(n+1)+' / 4';
  log.insertAdjacentHTML('beforeend',`<div class="event"><span>${icon('check',15)}</span><div><b>${esc(steps[n][0])}</b><p>${esc(steps[n][1])}</p></div></div>`);
  n++;clock=setTimeout(advance,1350);
 }
 advance();
}


const single=DATA.length===1, home=$('#home'),stage=$('#stage'), cn='〇一二三四五六七';
const pct=n=>fmt(Math.round(n*100)/100)+'%',down=a=>pct((a.before-a.now)*100/a.before);
const pillLink=(t,a)=>`<button class="link" ${a}>${t} ${icon('right',16)}</button>`;
function metrics(a){
 return `<div class="numbers"><div><span>原月成本</span><b>${yuan(a.before)}</b></div><div><span>现月成本</span><b>${yuan(a.now)}</b></div><div><span>成本降幅</span><b>${down(a)}</b></div></div>`;
}
function copyText(a){
 return `${a.name}｜${a.title}（客户案例，已脱敏）
${a.client}
${a.problem}
${a.solution}
${a.result}

原月成本 ${yuan(a.before)}　现月成本 ${yuan(a.now)}　成本降幅 ${down(a)}
${disclaimer}${basis}`;
}
function card(a,actions=true){
 return `<article class="case" id="${actions?'case':'brief'}-${a.id}">
   <div class="kicker">客户案例${cn[a.id]}（已脱敏）　·　${a.name}</div>
   <h3>${a.title}</h3>
   <p>${a.client}</p>
   <p><strong>原来</strong>　${a.problem}</p>
   <p><strong>AI 自动化</strong>　${a.solution}</p>
   <section class="impact">${metrics(a)}<p><strong>结果</strong>　${a.result}</p></section>
   ${actions?`<div class="acts"><button class="primary" data-demo="${a.id}">体验演示</button>${pillLink('测算成本',`data-cost="${a.id}"`)}</div>`:''}</article>`;
}
function method(){
 return `<aside class="method">
 <div class="kicker">成本测算</div>
 <h3>换成你的工时和费用<br>每月能省多少？</h3>
 <p>先选一项业务，输入原来的工时、现在仍需的人工工时、每小时综合成本和 AI 月费。</p>
 <div class="equation"><span>原月成本</span>原人工工时 × 每小时综合成本</div>
 <div class="equation"><span>现月成本</span>剩余人工工时 × 每小时综合成本 + AI 月费</div>
 <div class="acts"><select id="pick" aria-label="选择要计算的案例">${DATA.map(a=>`<option value="${a.id}">${a.name}</option>`).join('')}</select><button class="primary" data-calc>开始测算</button></div>
 </aside>`;
}
function compare(){
 return `<div class="compare"><div class="thead"><b>业务场景</b><b>原月成本</b><b>现月成本</b><b>降幅</b><b>月省工时</b><b>业务变化</b><i></i></div>${DATA.map(a=>`<button class="trow" data-demo="${a.id}"><b>${a.name}</b><span>${yuan(a.before)}</span><strong>${yuan(a.now)}</strong><strong>${down(a)}</strong><span>${a.hours-a.left} 小时</span><span><small>${a.unit}</small>${a.prior} → ${a.post}</span>${icon('right')}</button>`).join('')}</div>`;
}
function mount(){
 if(single){
  home.hidden=true;
  openCase(DATA[0].id,'demo');return;
 }
 home.innerHTML=(EMBED?'':`<header class="hero"><canvas aria-hidden="true" id="wave"></canvas><div class="intro">
   <div class="eyebrow">企业级 AI 智能体</div>
   <h1>AI 员工上岗<br>降本增效看得见</h1>
   <p>看 AI 如何跨系统自动完成任务。<br>七个客户案例，算清每月省多少钱、腾出多少时间。</p>
   <div class="acts"><button class="primary" data-start>开始演示</button>${pillLink('浏览案例','data-browse')}</div>
 </div></header>`)+`<main id="gallery"><div class="lead">
   <div><div class="kicker">AI 自动化应用案例</div><h2>成本可控，效果可量化</h2></div>
   <div class="switch"><button data-view="cards" aria-pressed="false">${icon('tile',15)}案例卡片</button><button class="on" data-view="compare" aria-pressed="true">${icon('list',16)}成本对比</button></div>
  </div>
  <div class="gallery-body" id="cards" hidden>${DATA.map(a=>card(a)).join('')}${method()}</div>
  <div id="compare">${compare()}</div>
  <footer><div><b>${disclaimer}</b>${basis}</div>${EMBED?'':'<button class="link" data-print>'+icon('print',17)+'打印案例</button>'}</footer>
 </main>`;
 if(!EMBED){light($('#wave'));$('#print').innerHTML=DATA.map(poster).join('');}
}
function poster(a){
 return `<section class="poster">
 <div class="phead"><div>客户案例${cn[a.id]}（已脱敏）　·　${a.name}</div><h2>${a.title}</h2><p>${a.client}</p></div>
 <div class="pbody">${metrics(a)}
  <section><b>原来的问题</b><p>${a.problem}</p></section>
  <section><b>AI 如何自动处理</b><p>${a.solution}</p></section>
  <section><b>带来的变化</b><p>${a.result}</p></section>
  <div class="math"><span>每月业务量　${a.workload}</span><div>原来　${a.hours} 小时 × ${a.rate} 元 = ${fmt(a.before)} 元</div><div>现在　${a.left} 小时 × ${a.rate} 元 + AI 月费 ${fmt(a.fee)} 元 = ${fmt(a.now)} 元</div></div>
 </div><div class="pfoot">${disclaimer}${basis}</div></section>`;
}
const flows=[[],['读取询盘','采购分级','分派销售'],['读取工单','核算用量','检查缺料'],['读取库存','估算销量','判断预警'],['匹配订单','核算应收','标记差异'],['匹配规格','计算券价','筛选跌幅'],['核验身份','判断诉求','拟定回复'],['提取原句','匹配清单','提交复核']];
const defaultCalc=a=>({hours:a.hours,left:a.left,rate:a.rate,fee:a.fee});
let active,tab,states={},params={},cur=0,toastTimer;
const state=()=>states[active.id]??={...examples[active.id][0][1]};
const costState=()=>params[active.id]??=defaultCalc(active);
function openCase(id,t='demo'){
 active=DATA.find(a=>a.id==id)||DATA[0];tab=t;
 if(single){
  stage.classList.add('standalone');
  if(!stage.open)stage.show();
  $('#print').innerHTML=poster(active);
 }else if(!stage.open){stage.showModal()}
 renderStage();
}
function renderStage(){
 stopPlayback();
 let a=active;
 stage.innerHTML=`<div class="shead">
 <div class="snav">
 <div class="sname"><span>离线模拟 ${a.no}</span><h2 id="stageTitle">${a.name}</h2></div>
 ${single?'':`<div class="sctrl"><button aria-label="上一个案例" data-step="-1">${icon('left',19)}</button>
 <select aria-label="切换案例" id="goCase">${DATA.map(x=>`<option value="${x.id}" ${x.id===a.id?'selected':''}>${x.no}  ${x.short}</option>`).join('')}</select>
 <button aria-label="下一个案例" data-step="1">${icon('right',19)}</button>
 <button class="close" aria-label="关闭" data-exit>${icon('cross',23)}</button></div>`}
 </div><div class="tabs">${[['demo','智能体演示'],['cost','成本测算'],['brief','案例卡片']].map(([k,t])=>`<button data-tab="${k}" class="${tab===k?'on':''}" aria-pressed="${tab===k}">${t}</button>`).join('')}</div></div>
 <div class="swrap"><div class="sinner"></div></div><div class="sfoot">${tab==='demo'?underlay(active):'<span>本地模拟 · 不连接真实系统，不发送数据</span>'}<div>${tab==='brief'?`<button class="link" data-copy>${icon('copy',16)}复制文案</button>`:`<button class="link" data-save>${icon('save',16)}保存结果</button>`}${tab==='demo'?pillLink('测算成本','data-tab="cost"'):pillLink('体验演示','data-tab="demo"')}</div></div>`;
 if(tab==='demo') showDemo();
 else if(tab==='cost') showCost();else $('.sinner').innerHTML=card(a,false)+`<div class="minor">${disclaimer}${basis}</div>`;
 if(!single){stage.scrollTop=0;$('.swrap').scrollTop=0;}else if(!EMBED)window.scrollTo(0,0);
}
function showDemo(){
 stopPlayback();
 let id=active.id;
 $('.sinner').innerHTML=`<div class="flow">${flows[id].map((x,i)=>`<div><i>0${i+1}</i>${x}</div>`).join('<span></span>')}<button class="primary" data-run>${icon('play',14)}AI 自动演示</button></div>
 <div class="work"><div class="panel"><div class="ph"><h3>${taskHeading[id]}</h3><button class="link" data-reset>${icon('reset',15)}重置</button></div>
 <div class="samples">${examples[id].map(([t],i)=>`<button data-sample="${i}">${t}</button>`).join('')}</div>
 <form id="inputs">${demoInput(id,state())}</form><div id="spark"></div></div>
 <section class="panel output"><div class="ph"><h3>${outputHeading[id]}</h3><span class="live">实时模拟</span></div><div id="computed" aria-live="polite"></div></section></div>`;
 if(id>=3&&id<=5)$('.output').appendChild($('#spark'));
 sliderAttach(id);
 $('.panel').insertAdjacentHTML('beforeend','<button class="primary jump-result" data-jump>查看结果 ↓</button>');
 recalc();
}
function showCost(){
 const a=active,s=costState(),f=(...p)=>formField(s,...p);
 $('.sinner').innerHTML=`<div class="work costwork"><div class="panel">
 <div class="ph"><h3>每月投入</h3><button class="link" data-reset>${icon('reset',15)}恢复示例</button></div>
 <p class="small muted">同等业务量下比较两种做法。示例为每月${a.workload}，原有 ${a.people} 人参与。</p>
 <form id="inputs">${f('hours','原来投入的总工时','小时',0,999999,.1)}${f('left','现在仍需的人工工时','小时',0,999999,.1)}${f('rate','每小时综合人工成本','元',0,99999,.01)}${f('fee','AI 每月服务费','元',0,99999999,.01)}</form>
 </div><section class="panel output"><div class="ph"><h3>测算结果</h3><span class="live">实时计算</span></div><div id="computed" aria-live="polite"></div></section></div>
 <p class="minor">${basis} 业务演示中的单笔参数与这里的月度测算各自独立。</p>`;
 $('.panel').insertAdjacentHTML('beforeend','<button class="primary jump-result" data-jump>查看结果 ↓</button>');
 recalc();
}
function calcOutput(s){
 const round=n=>Math.round(n*100)/100,labor=h=>Math.round(Math.round(h*10)*Math.round(s.rate*100)/10)/100,old=labor(s.hours),now=round(labor(s.left)+s.fee),diff=round(old-now),h=round(s.hours-s.left),max=Math.max(old,now,1);
 const bar=(t,sum,cls)=>`<div class="bar ${cls}"><div>${t}<b>${yuan(sum)}</b></div><div class="track"><i style="width:${sum/max*100}%"></i></div></div>`;
 return stat((diff>=0?'每月节省 ':'每月增加 ')+yuan(Math.abs(diff)),(old?('月成本'+(diff>0?'下降 '+pct(100*diff/old):diff<0?'上升 '+pct(-100*diff/old):'持平')):'原成本为零，无法计算降幅')+'，'+(h>=0?'释放 ':'增加 ')+fmt(Math.abs(h))+' 小时人工。',diff<0)+
 bar('原月成本',old,'old')+bar('现月成本',now,'now')+
 labelBlock('计算明细',`原来　${fmt(s.hours)} 小时 × ${fmt(s.rate)} 元<br>现在　${fmt(s.left)} 小时 × ${fmt(s.rate)} 元 + ${fmt(s.fee)} 元`)+
 `<p class="small muted">${h<0?'当前人工投入已高于原来。':'按当前工时差，AI 月费不高于 '+yuan(round(old-labor(s.left)))+' 时，月成本不超过原来。'}</p>`;
}
function readForm(){
 let v={},errors=[];
 for(let el of $('#inputs').elements){
  if(!el.name)continue;
  let n=el.type==='number',x=el.value.trim();
  if(!el.checkValidity()||!x) errors.push(n?`请为“${el.closest('label').firstElementChild.innerText}”输入 ${el.min} 到 ${el.max} 之间的${el.step==='1'?'整数':'有效数值'}。`:'请先输入商品文案。');
  v[el.name]=n?Number(x):x;
 }
 return [v,errors];
}
function recalc(){
 const id=active.id,[s,err]=readForm();
 stopPlayback();
 const target=$('#computed');
 if(tab==='demo'){$('#spark').innerHTML='';$('[data-run]').disabled=!!err.length}
 $('[data-save]').disabled=!!err.length;
 if(err.length){target.innerHTML=stat('参数有待调整',esc(err[0]),true);return}
 if(tab==='demo'){
  states[id]=s;
  all('[data-sample]').forEach(b=>{const model=examples[id][Number(b.dataset.sample)][1];const flag=Object.keys(model).every(k=>s[k]===model[k]);b.classList.toggle('on',flag);b.setAttribute('aria-pressed',flag)});
  if(id===6){
   let choice=$('[name=status]');choice.closest('label').hidden=s.auth!=='已核验';
  }
  sliderUpdate(s);
  target.innerHTML=demoOutput(id,s);
  $('#spark').innerHTML=spark(id,s);
  let flow=$('.flow');flow.classList.remove('run');void flow.offsetHeight;flow.classList.add('run');
 }else{params[id]=s;target.innerHTML=calcOutput(s)}
}
function notifyMsg(t){
 const el=stage.open?($('.sfoot .notice')||$('.sfoot').appendChild(document.createElement('div'))):$('#toast');
 el.className='notice';el.textContent=t;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',1900)
}
function download(t,name){
 let u=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download=name+'.txt';stage.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
async function copy(){
 const t=copyText(active);
 try{await navigator.clipboard.writeText(t);notifyMsg('已复制案例文案')}catch{
  let ta=document.createElement('textarea');ta.value=t;ta.style.position='absolute';ta.style.opacity='0';stage.appendChild(ta);ta.select();let copied=false;try{copied=document.execCommand('copy')}catch{}ta.remove();
  if(copied)notifyMsg('已复制案例文案');else{download(t,active.short+'-模拟文案');notifyMsg('浏览器限制复制，已导出文案')}
 }
}
function save(){
 stopPlayback();
 const title=tab==='demo'?outputHeading[active.id]:'成本测算';
 const actual=Array.from($('#inputs').elements).filter(el=>el.name&&!el.closest('label').hidden).map(el=>el.closest('label').firstElementChild.innerText+'　'+el.value+(el.parentElement.querySelector('i')?.textContent||'')).join('\n');
 const details=tab==='demo'?$('form .detail')?.innerText:'';
 const log=tab==='demo'?record(active.id,state()).map((r,i)=>(i+1)+'. '+r[0]+'　'+r[1]).join('\n'):'';
 const output=[active.name+' · '+title,'模拟演示，不代表客户实绩，未执行任何外部操作。','输入参数',details,actual,log,'结果',$('#computed').innerText,tab==='cost'?basis:('案例月度测算\n'+copyText(active))].filter(Boolean).join('\n\n');
 download(output,active.short+'-'+title+'-模拟');notifyMsg('已导出本次结果')
}
function act(ev){
 const b=ev.target.closest('button'); if(!b)return;const d=b.dataset;
 if('start'in d){openCase(1);playback()}
 else if('run'in d)playback();
 else if(d.demo)openCase(d.demo);
 else if(d.cost)openCase(d.cost,'cost');
 else if('calc'in d)openCase($('#pick').value,'cost');
 else if('browse'in d)$('#gallery').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 else if(d.view){
  $('#cards').hidden=d.view!=='cards';$('#compare').hidden=d.view!=='compare';
  all('[data-view]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});
 }
 else if('jump'in d) $('.output').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 else if('exit'in d)stage.close();
 else if(d.step)openCase(DATA[(DATA.indexOf(active)+Number(d.step)+DATA.length)%DATA.length].id,tab);
 else if(d.tab){tab=d.tab;renderStage()}
 else if('sample'in d){states[active.id]={...examples[active.id][+d.sample][1]};showDemo()}
 else if('reset'in d){
  if(tab==='cost'){delete params[active.id];showCost()}else{delete states[active.id];showDemo()}
 }
 else if('copy'in d)copy();else if('save'in d)save();else if('print'in d)window.print();
}
home.addEventListener('click',act);stage.addEventListener('click',act);
stage.addEventListener('click',e=>{if(e.target===stage&&!single){let r=stage.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)stage.close()}});
stage.addEventListener('submit',e=>e.preventDefault());
stage.addEventListener('input',e=>{if(e.target.dataset.for){$('#inputs [name='+e.target.dataset.for+']').value=e.target.value}if(e.target.closest('form'))recalc()});
stage.addEventListener('change',e=>{if(e.target.id==='goCase')openCase(e.target.value,tab)});
stage.addEventListener('close',stopPlayback);
mount();



})();
