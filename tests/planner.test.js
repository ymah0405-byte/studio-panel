// 判定部分のテスト: node --test
const test=require("node:test"),assert=require("node:assert"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8"),code=html.split("// ==== 判定(")[1].split("// ==== 判定ここまで")[0];
const X=vm.runInNewContext("//"+code+";({dropTalk,storyWorld,clearedEnd,placesOf,fitPics,dropPics,freshAvant,songOffset,fxOf,placeOf,pickImage,tagCounts,stageOf,hookLine,songFor,kindOf,trendOf,mixNotes,fearFlow,reviewGroup,reviewPrompt,readReview,riskyReads,inspectLines,tellGap,avantIdeas,redLines,RED_MAX,finalTale,finishTale,reviewSteps,mapTips,pastLine,ownTalk,noteSpots,AVANT,avantSpans,titleRows,mapAuto,mapPrompt,readMap,mapSheet,placePics,askWords,endingOf,creditPages,pageSec,heardOf,withTone,toneOf,toneName,VOICE_TONES,songLevel,siteRules,fillPlan,unfixedNotes,plainRoles,toldPast,oddNames,notesOf,LOOK,TASTE_MAX,readPrompt,readNotes,tastePrompt,oddTalk,FIX_MAX,TALE_STYLE,TALE_FEAR,WHEN,RECALL,leaksOf,sceneSize,PREMISE,KARMA,deepLine,landUsed,placeIntro,SELF_TWIST,LIVING,fullTitle,bareTitle,shortTitle,moodsOf,musicFor,musicSpans,songFor,fitSe,fearOf,personaOf,storyOf,polishPrompt,polishCheck,polishSpots,smoothTale,toPolite,toPlain,meFor,sexFor,talePrompt,partsOf,mergePlan,plainHeads,selfIntro,SPELL,alike,ALIKE,drawBatch,batchPrompt,batchFix,splitBatch,TELLERS,drawTales,lotLine,lotOf,lotSame,lotTheme,unrealIn,DRAW,clichesIn,stockHeads,overlaps,nextKind,TALE_KINDS,NICO,recheck,creditLine,looksOf,watchInfo,buildScenes,manual,splitTopics,stockQueries,noHidden,faceFor,facesFor,faceOf,FACE_PROMPT,clearBack,soften,softHits,softError,isRough,tidyPrompt,talkPrompt,sameWords,cleanReply,rolesUsed,sameCore,planCore,oggOpus,worthIt,sameSong,timelineOf,screensOf,clipAt,sceneAt,hidePlaces,placesIn,rulesOf,tidy,lineMap,progressOf,rateOf,stepName,plainNames,stockQuery,stockWords,driveState,ambienceFor,channelOrder,artFit,ytAnswers,ytVideo,dropAsset,findCues,mergeCues,bgmIdea,cueKey,GEMINI,thumbSaved,thumbLines,thumbSubjects,thumbPrompt,thumbFix,decide,analyze,splitLines,similarity,spoken,moveManual,missing,mask,suggestCut,episodes,newSpeaker,postText,postBlockers,planCore,sameCore,clock,traitsOf,compare,chance,imageScenes,imagePrompt,promptsTogether,sortVideos,videoMb,readingError,readUnits,readingHits})",{});
const J=x=>JSON.parse(JSON.stringify(x));
const ok={type:"image",origin:"own",name:"a",tags:"",used_in:"",commercial:""};

test("掛け合い: 名前の行と台詞が別でも、同じ行でも判別する",()=>{
  for(const sep of ["\n"," "]){
    const t=["【二人】お昼の相談",...Array.from({length:8},(_,i)=>`${i%2?"花子":"太郎"}：${sep}台詞${i}です。`)].join("\n\n"),r=X.decide({text:t});
    assert.equal(r.plan.form,"dialogue");assert.equal(r.genre,"entertainment");assert.deepEqual(J(r.a.speakers),[["太郎",4],["花子",4]]);
    assert.equal(r.plan.post_title.value,"【二人】お昼の相談");assert.equal(r.flat[1],"skip");
  }
});
test("掛け合い: 前置き、人物紹介、URLは読まない",()=>{
  const talk=Array.from({length:8},(_,i)=>`${i%2?"花子":"太郎"}： やあ${i}`),r=X.decide({text:["今回は台本にしてみます。","### 登場人物","* 太郎：元気","### 第1話「出発」",...talk,"### 今後のシリーズ展開","![x](https://example.com/a)","続編です"].join("\n")});
  assert.deepEqual(J(r.scenes.map(s=>[s.name,s.body.length])),[["出発",8]]);assert.equal(r.flat[14],"skip");
});
test("語り: 記号と番号の見出し、メモ、題名の行を見分ける",()=>{
  let r=X.decide({text:"【怪談】赤い扉（10分版）\n■ 1. 扉の前\n扉が開いた。\n■ 2. 夜の庭\n誰もいない。"});
  assert.equal(r.plan.post_title.value,"【怪談】赤い扉");assert.deepEqual(J(r.scenes.map(s=>s.name)),["扉の前","夜の庭"]);
  r=X.decide({text:"嫌な余韻のトーンを残した構成。\n1 導入\n山へ行った。\n2 怪異\n影が出た。"});
  assert.deepEqual(J(r.a.guessed),[1]);assert.deepEqual(J(r.scenes.map(s=>s.name)),["導入","怪異"]);
});
test("「参考」の下に本文がある時は、本文を消さない",()=>{
  const r=X.decide({text:"■参考■\n承知いたしました。物語を作成します。\n"+"夜の道を歩いた。\n".repeat(20)});
  assert.equal(r.flat[2],"skip");assert.equal(r.scenes[0].body.length,20);
});
test("行番号は本体(Pythonのsplitlines)と同じ数え方",()=>{
  assert.equal(X.splitLines("a\r\nb\rc\u2028d\n").length,4);assert.equal(X.splitLines("a\n\n").length,2);
});
test("場面名に、ファイル検索で危険な文字を残さない",()=>{
  const r=X.decide({text:"## ../a*b[c]\n本文。"});assert.doesNotMatch(r.scenes[0].name,/[\/\\*?\[\]]/);
});
test("画像: 言葉が合い使用の少ないものを選び、未記入・不可・雰囲気違いは選ばない",()=>{
  const text="■ 旅館\n旅館の廊下は暗い。",pick=rows=>X.decide({text,rows}).plan.scenes[0].image?.value;
  const a={...ok,id:"A",tags:"旅館;怖い",used_in:"ep1;ep2"},b={...ok,id:"B",tags:"宿;怖い"};
  assert.equal(pick([a,b]),"B");
  assert.equal(pick([{...b,origin:""},{...b,id:"C",commercial:"no"},{...b,id:"D",tags:"旅館;楽しい"}]),undefined);
  const r=X.decide({text:"静かで暗い。",rows:[{...ok,id:"G",tags:"汎用;怖い"}]});assert.equal(r.plan.scenes[0].image.value,"G");assert.equal(r.generic.length,1);
  // 場所が分かる場面は、汎用の画像で埋めない(本人の指定)
  assert.equal(pick([{...ok,id:"G",tags:"汎用;怖い"}]),undefined);
});
test("画像: 「標準」も汎用と同じ。掛け合い用の背景は掛け合いで先に使い、怪談には使わない",()=>{
  const talk="めたん：おはよう。\nずんだもん：やあなのだ。\nめたん：今日は休みね。\nずんだもん：うれしいのだ。",scary="■ 旅館\n旅館の廊下は暗い。",run=(text,rows)=>X.decide({text,rows});
  const g={...ok,id:"G",tags:"標準"},t={...ok,id:"T",name:"立ち絵用背景",tags:"標準"};
  assert.equal(run("静かで暗い。",[g]).plan.scenes[0].image.value,"G");assert.equal(run(scary,[g]).plan.scenes[0].image,undefined);assert.equal(run(scary,[t]).plan.scenes[0].image,undefined);
  assert.equal(run(scary,[{...t,name:"部屋",tags:"汎用;掛け合い用"}]).plan.scenes[0].image,undefined);
  const r=run(talk,[g,t]);assert.equal(r.plan.scenes[0].image.value,"T");assert.equal(r.generic.length,0);assert.equal(run(talk,[g]).generic.length,1);
});
test("見えない文字を名前から取り除く",()=>{assert.equal(X.noHidden("\u200b喫茶\ufeff店👨‍👩"),"喫茶店👨‍👩");assert.equal(X.noHidden(undefined),"")});
test("手で変えた項目は、自動で上書きしない",()=>{
  const text="■ 旅館\n旅館に着いた。\n静かだ。",rows=[{...ok,id:"A",tags:"旅館;怖い"}],m=value=>({value,by:"manual"});
  const old={roles:{3:m("skip")},scenes:[{line:1,name:"旅館",image:m("Z")}],post_title:m("私の題名"),tags:m(["x"]),bgm:m("")},r=X.decide({text,rows,old});
  assert.equal(r.plan.scenes[0].image.value,"Z");assert.equal(r.plan.post_title.value,"私の題名");assert.equal(r.plan.bgm.value,"");assert.equal(r.plan.roles[3].value,"skip");
  assert.equal(X.moveManual(text,"追加の行。\n"+text,old).roles[4].value,"skip");
});
test("話者名は、似ているかの比較に使わない",()=>{
  const make=w=>Array.from({length:8},(_,i)=>`${i%2?"花子":"太郎"}：\n${w[i]}`).join("\n\n");
  const a=make([..."あいうえおかきく"].map(c=>c.repeat(9))),b=make([..."さしすせそたちつ"].map(c=>c.repeat(9)));
  assert.equal(X.similarity(X.spoken(a),X.spoken(b)),0);assert.equal(X.similarity(X.spoken(a),X.spoken(a)),1);
});
test("伏せ字と出典の決まり",()=>{
  assert.equal(X.mask("自殺と殺害"),"自○と○害");assert.deepEqual(J(X.missing({})),["origin"]);
  assert.ok(X.missing({origin:"site",name:"a"}).includes("author"));assert.ok(!X.missing({origin:"ai",name:"a"}).includes("author"));
});
test("掛け合い: 全部の本文に話者を割り当て、背景は1枚、短ければ縦長",()=>{
  const r=X.decide({text:Array.from({length:8},(_,i)=>`${i%2?"花子":"太郎"}：\n台詞${i}です。\n続きです。`).join("\n\n")});
  assert.equal(r.scenes.length,1);assert.equal(r.plan.orientation.value,"portrait");
  assert.equal(r.plan.speech[1],"太郎");assert.equal(r.plan.speech[3],"太郎");assert.equal(r.plan.speech[6],"花子");
  for(const s of r.scenes)for(const n of s.body)assert.ok(r.plan.speech[n]);
  const long=X.decide({text:Array.from({length:120},(_,i)=>`${i%2?"花子":"太郎"}：とても長い台詞がここに入ります。`).join("\n")});assert.equal(long.plan.orientation.value,"landscape");
});
test("話の分割: 文を変えずに切り出し、前置きと今後の展開は入れない",()=>{
  const talk=k=>Array.from({length:4},(_,i)=>`${i%2?"花子":"太郎"}： ${k}の${i}`).join("\n");
  const list=J(X.episodes(`### 【掛け合い】旅\n### 登場人物\n* 太郎：元気\n### 第1話「出発」\n${talk("朝")}\n### 第2話「到着」\n${talk("夜")}\n### 今後のシリーズ展開\n続編です`));
  assert.deepEqual(list.map(e=>[e.no,e.name]),[["第1話","出発"],["第2話","到着"]]);assert.equal(list[1].text,`### 第2話「到着」\n${talk("夜")}\n`);
  const r=X.decide({text:list[0].text,old:{series:"旅"},known:"第1話 出発"});assert.equal(r.titles[0],"【掛け合い】第1話 出発｜旅");
});
test("話者: 知っている名前だけ同じ声にし、ほかは重ならない声と色にする",()=>{
  assert.equal(X.newSpeaker("めたん",[]).voice,"四国めたん");
  const a=X.newSpeaker("太郎",[]),b=X.newSpeaker("治郎",[a]);assert.equal(a.voice,"玄野武宏");assert.notEqual(a.voice,b.voice);assert.notEqual(a.color,b.color);assert.equal(a.checked,"");
});
test("題名: VOICEVOXの間は「ゆっくり」を付けない",()=>{
  const r=X.decide({text:"【ゆっくり掛け合い】旅行\n"+Array.from({length:8},(_,i)=>`${i%2?"花子":"太郎"}：台詞${i}`).join("\n")});assert.equal(r.titles[0],"【掛け合い】旅行");
});
test("投稿文: 伏せ字、目次、クレジットを必ず入れ、書き出しだけ変えられる",()=>{
  const post={assets:["A"],unregistered:[],voices:["VOICEVOX:声"],speakers:{太郎:"声"},opening:"最初の文。",chapters:[{at:0,name:"一"},{at:75,name:"二"},{at:3700,name:"三"}]};
  const theme={tags:["怖い話","朗読"],post_template:"## 説明文\n「{title}」です。\n\n## タグ\n{tags}"},rows=[{...ok,id:"A",credit:"素材: 作者"},{...ok,id:"B",credit:"別"}];
  const plan={post_title:{value:"自殺の話"},tags:{value:["山"]}},t=X.postText({post,plan,title:"山",theme,rows});
  assert.equal(t.title,"自○の話");assert.equal(t.description,"「山」です。\n最初の文。\n\n目次\n0:00 一\n1:15 二\n1:01:40 三\n\nクレジット\n- VOICEVOX:声\n- 素材: 作者\n\n#怖い話 #朗読 #山");assert.equal(t.tags,"怖い話,朗読,山");
  const u=X.postText({post,plan:{...plan,intro:{value:"<殺害>",by:"manual"}},title:"山",theme,rows}).description;assert.ok(u.startsWith("＜○害＞\n"));assert.ok(u.includes("VOICEVOX:声")&&u.includes("素材: 作者"));
});
test("投稿できない理由: 今の台帳で判断する",()=>{
  const post={assets:["A","B"],unregistered:["x.jpg"],speakers:{太郎:"声"}},n=(rows,s)=>X.postBlockers(post,rows,s).filter(x=>!/最後/.test(x)).length;
  assert.equal(n([],{}),4);assert.equal(n([{...ok,id:"A"},{...ok,id:"B",origin:"site"}],{太郎:{voice:"声",checked:""}}),3);
  assert.equal(n([{...ok,id:"A"},{...ok,id:"B"}],{太郎:{voice:"声",checked:"2026-12-30"}}),1);
});
test("動画の最後のクレジット: 声と素材を全部載せ、無い動画や古い動画は投稿させない",()=>{
  const rows=[{...ok,id:"A",type:"se",name:"雨",author:"作者",site:"庭",url:"https://x.test/1",origin:"site"},{...ok,id:"B",type:"image",name:"窓",credit:"写真: 山田"},{...ok,id:"C",type:"bgm",name:"自殺の曲",origin:"site",author:"庭",site:"庭"}],e=X.endingOf(["VOICEVOX:声"],rows);
  assert.deepEqual(J(e),[["声",["VOICEVOX:声"]],["画像",["写真: 山田"]],["音楽",["自殺の曲 / 庭"]],["効果音",["雨 / 作者 / 庭"]]]);
  const pages=J(X.creditPages(e,8,3,t=>t.replace("自殺","自○")));assert.ok(pages.every(p=>p.length<=3&&!p.at(-1)[0]));assert.equal(pages.flat().map(x=>x[1]).join(""),"声VOICEVOX:声画像写真: 山田音楽自○の曲 / 庭効果音雨 / 作者 / 庭");
  const post={assets:["A","B","C"],unregistered:[],speakers:{},voices:["VOICEVOX:声"],ending:e},why=(p,r=rows)=>X.postBlockers(p,r,{}).filter(x=>/最後/.test(x)).length;
  assert.equal(why(post),0);assert.equal(why({...post,ending:undefined}),1);assert.equal(why({...post,ending:e.slice(1)}),1);assert.equal(why(post,rows.map(r=>r.id==="A"?{...r,author:"別の人"}:r)),1);
});
test("動画を作った後の変更: 題名やタグは数えず、画像や行の役割は数える",()=>{
  const p=X.decide({text:"■ 旅館\n着いた。\n静かだ。"}).plan,a=X.planCore(p);
  assert.ok(X.sameCore(J(a),X.planCore({...p,tags:{value:["x"]},post_title:{value:"y"}})));
  assert.ok(!X.sameCore(a,X.planCore({...p,scenes:[{...p.scenes[0],image:{value:"Z"}}]})));assert.ok(!X.sameCore(a,X.planCore({...p,roles:{...p.roles,3:{value:"skip"}}})));
});
test("分析: 台本の特徴を数え、設計書で読まない行は除く",()=>{
  const text="前置きの行。\n■ 夜\nこの音を知っていますか。\n"+"道を歩いた。\n".repeat(20)+"突然、影が動いた！\n「誰だ？」\n逃げた…。\n";
  const t=X.traitsOf({text,plan:{roles:{1:"skip",2:"heading"}},title:"【怪談】3つの扉？",tags:["扉"]});
  assert.deepEqual(J(t.kinds),{opening:"問いかけがある",strange:"ない",peak:"終盤",titleKind:"【怪談】",titleNumber:"ある",titleAsk:"ある"});
  assert.equal(t.sizes.heads,1);assert.equal(t.sizes.share,null);assert.ok(!t.opening.includes("前置き"));
  assert.equal(X.traitsOf({text,seconds:99}).sizes.seconds,99);
  const d=X.traitsOf({text:Array.from({length:8},(_,i)=>`${i%4?"太郎":"花子"}：台詞${i}です。`).join("\n")});assert.equal(d.sizes.share,75);assert.equal(d.sizes.lines,null);
  assert.equal(X.traitsOf({text:""}).kinds.opening,"");
});
test("分析: 各3本から比べ、20本までは「はっきりした差」と言わない",()=>{
  const item=(ask,value)=>({value,traits:X.traitsOf({text:ask?"知っていますか。":"歩いた。",title:"題"})}),make=n=>Array.from({length:n},(_,i)=>item(i%2,i%2?50+i/10:30+i/10));
  assert.equal(X.compare(make(5),"retention").length,0);
  const few=X.compare(make(10),"retention")[0];assert.equal(few.label,"冒頭: 問いかけがある");assert.equal(few.clear,false);
  const many=X.compare(make(20),"retention")[0];assert.equal(many.clear,true);assert.ok(many.a>many.b);
  assert.equal(X.compare(make(20),"ctr").length,0); // 台本の特徴はCTRと比べない
});
test("分析: 偶然の割合は、順位和検定の値に近い",()=>{
  assert.equal(X.chance([1,1,1],[1,1,1]),1);assert.ok(Math.abs(X.chance([1,2,3,4,5],[6,7,8,9,10])-0.0122)<0.0005);assert.ok(X.chance([1,3,5,7],[2,4,6,8])>0.6);
});
const pictures=text=>{const r=X.decide({text});return J(X.imageScenes(r.a,r.scenes,r.plan.form==="dialogue"))};
test("画像の指示文: 場所と時間を抜き出し、無い場面は前から引き継ぐ",()=>{
  const [a,b]=pictures("■ 1. 夜の旅館\n旅館の廊下は暗い。廊下の窓が並んでいた。\n「誰かいる」\n■ 2. 物音\n静かに待っていた。");
  assert.equal(a.place,"旅館の廊下");assert.equal(a.time,"夜");assert.equal(a.kept,false);assert.ok(a.lines.length&&!a.lines.join("").includes("「"));
  assert.equal(b.place,"旅館の廊下");assert.ok(b.kept&&b.keptTime);assert.deepEqual(b.lines,["静かに待っていた。"]);
});
test("画像の指示文: 伏せ字の文、怖い物、人は入れない",()=>{
  const [a]=pictures("■ 自殺の部屋\n暗い廊下で自殺があった。\n黒い髪が床に落ちていた。\n人影が窓に映った。\n古い扉が並んでいた。");
  assert.equal(a.name,"");assert.deepEqual(a.lines,["古い扉が並んでいた。"]);assert.ok(!a.things.includes("髪"));
});
test("画像の指示文: 向きに合う大きさと構図にし、まとめる時は番号を付ける",()=>{
  const x=pictures("■ 庭\n暗い庭があった。")[0],theme={image_prompt:["{size}の画像。","文字は入れない。"]};
  const wide=X.imagePrompt(x,{theme}),tall=X.imagePrompt(x,{theme:{image_prompt:["16:9の横長の画像。"]},portrait:true,talk:true});
  assert.ok(wide.text.startsWith("16:9の横長の画像。\n文字は入れない。"));assert.ok(tall.text.startsWith("9:16の縦長の画像。"));assert.ok(tall.text.includes("下半分"));
  const t=X.promptsTogether([wide,wide]);assert.ok(t.includes("【1枚目】")&&t.includes("【2枚目】"));assert.equal(t.split("文字は入れない。").length,2);
});
test("動画の整理: 理由がはっきりした物だけを消す候補にし、作品が不明な物は候補にしない",()=>{
  const M=1048576,x=(id,name,work,at,size=9*M)=>({id,name,work,at,size}),works=[{id:"ep001",posted:""},{id:"ep002",posted:"2026-12-01"}];
  const r=X.sortVideos([x(1,"video","ep001","2026-01-01"),x(2,"video","ep001","2026-01-03"),x(3,"video","","2026-01-02"),x(4,"video","ep002","2026-01-02"),x(5,"video","","2026-01-01",141),x(6,"preview","ep001","2026-01-01"),x(7,"other","","2026-01-09")],works);
  assert.deepEqual(Object.fromEntries(r.map(i=>[i.id,i.why])),{1:"新しい物があります",2:"",3:"",4:"投稿済みです",5:"中身がありません",6:"完成した動画があります"});
  // 新しい方の中身が無い時は、前の動画を残す
  assert.equal(X.sortVideos([x(1,"video","ep001","2026-01-01"),x(2,"video","ep001","2026-01-03",141)],works)[1].why,"");
  assert.equal(X.videoMb(900,false),195);
});
test("声の読み方: かなだけを受け付け、伏せる言葉は登録させない",()=>{
  assert.equal(X.readingError("村の社","むらのヤシロ"),"");
  for(const [w,k] of [["","やま"],["山",""],["山","山"],["山","yama"],["自殺","じさつ"]])assert.notEqual(X.readingError(w,k),"");
  assert.deepEqual(J(X.readingHits(["村の社だ。","会社だ。"],"村の社")),["村の社だ。"]);assert.deepEqual(J(X.readingHits(["山"],"")),[]);
});
test("声の読み方: 文を分けても、つなげると元の文に戻る",()=>{
  const t="生の刻んだ野菜、カメラとABC 10個。😀";assert.equal(X.readUnits(t).join(""),t);assert.deepEqual(J(X.readUnits("生の刻んだ")),["生","の","刻","んだ"]);
});
test("目次の名前: 手で変えた名前を使い、伏せ字にし、台本が変わっても行に付いていく",()=>{
  const text="■ 1. 朝の庭\n庭は静かだった。\n■ 2. 夜の庭\n誰もいない。",plan=J(X.decide({text}).plan);plan.chapters={3:"自殺の夜",4:"無い場面"};
  assert.deepEqual(J(X.decide({text,old:plan}).plan.chapters),{3:"自殺の夜"});
  assert.deepEqual(J(X.moveManual(text,"前書き\n"+text,plan).chapters),{4:"自殺の夜",5:"無い場面"});
  const post={chapters:[{at:0,name:"はじまり",line:1},{at:20,name:"元の名前",line:3}],voices:[],assets:[],opening:""};
  assert.ok(X.postText({post,plan,title:"庭",theme:{tags:[]},rows:[]}).description.includes("0:00 はじまり\n0:20 自○の夜"));
});
test("ホラーの題名: 掲示板の怖い話の口調にし、出たものや結末は書かない",()=>{
  const text="夜の廃校舎に入った。\n廃校舎の奥で、赤い人形が笑った。\n廃校舎から逃げて助かった。",r=X.decide({text}),t=r.titles;
  assert.equal(r.genre,"horror");assert.match(t[0],/廃校舎.*｜怪談朗読$/);assert.ok(t.slice(0,3).every(x=>!/【|人形|助かった|実話|2ch/.test(x)));
  assert.equal(new Set(t.slice(0,3)).size,3);assert.deepEqual(J(X.decide({text}).titles),J(t));
  // 単語だけの作品名は後ろへ。文になっている名前は、そのまま先頭で、重ねて付けない
  assert.match(X.decide({text,known:"廃校舎"}).titles[0],/廃校舎(で|、)/);
  assert.equal(X.decide({text,known:"あの廃校舎、何だったんだ"}).titles[0],"あの廃校舎、何だったんだ｜怪談朗読");
  assert.equal(X.decide({text:"【怪談】私の付けた題名\n"+text}).titles[0],"【怪談】私の付けた題名");
  assert.equal(X.decide({text:"【怪談】私の付けた題名\n"+text,known:"私の付けた題名"}).titles.filter(x=>/私の付けた題名/.test(x)).length,1);
  assert.match(X.decide({text:"廊下を歩いた。\n廊下は暗い。\n204号室の前で止まった。"}).titles[0],/204号室/);
  assert.ok(X.decide({text:"静かだった。\n赤い人形が笑った。"}).titles.every(x=>/｜怪談朗読$/.test(x)));
});
test("サムネイル: 題名を言葉の切れ目で2行に分ける",()=>{
  const f=t=>J(X.thumbLines(t));
  assert.deepEqual(f("あの廃校舎、何だったんだ｜怪談朗読"),["あの廃校舎","何だったんだ"]);
  assert.deepEqual(f("廃校舎で変なもの見たやついる？｜怪談朗読"),["廃校舎で","変なもの見たやついる？"]);
  assert.deepEqual(f("【怪談】届かない手紙"),["届かない","手紙"]);assert.deepEqual(f("廃校舎"),["廃校舎",""]);
});
test("サムネイル: 台本に出るものだけを主役にし、伏せ字と禁止の決まりを必ず入れる",()=>{
  const make=text=>{const r=X.decide({text});return X.thumbSubjects(r.a,r.scenes,r.plan.form==="dialogue")};
  assert.deepEqual(J(make("廃校舎に入った。\n廃校舎は静かだ。").list.map(x=>x[0])),["place"]);
  const s=make("廃校舎に入った。\n奥に人影が見えた。");assert.equal(s.list[0][0],"figure");assert.match(s.list[0][2],/廃校舎/);
  const p=X.thumbPrompt({lines:["あの学校の","自殺の噂"],style:"brush",subject:s.list[0][2],time:"夜",genre:"horror"});
  assert.match(p,/画風: 実際にカメラで撮ったような写実的な写真/);assert.ok(!/アニメ・漫画風/.test(p));
  assert.doesNotMatch(p,/自殺/);assert.match(p,/2行目: 「自○の噂」/);assert.match(p,/元の字に戻さず/);assert.match(p,/血、傷、遺体、骸骨は描かない/);assert.match(p,/16:9/);
  assert.doesNotMatch(X.thumbFix(["自殺"]),/自殺/);assert.doesNotMatch(p,/\n\n\n|\n- [^\n]*\n\n- /);
  const q=X.thumbPrompt({lines:["お昼",""],style:"brush",subject:"食堂",genre:"entertainment",talk:true,portrait:true});
  assert.match(q,/9:16/);assert.match(q,/ゴシック体/);assert.match(q,/人物とキャラクターは描かない/);assert.doesNotMatch(q,/2行目/);
});
test("サムネイル: 題名に場所があれば、台本に多い場所より先に使う",()=>{
  const r=X.decide({text:"【夜の踏み切り】\n駐車場に車を停めた。\n駐車場は暗い。\n駐車場に誰かがいた。"}),at=t=>X.thumbSubjects(r.a,r.scenes,false,t).list[0][2];
  assert.match(at("夜の踏み切り"),/^踏み切りに立つ/);assert.match(at(""),/^駐車場に立つ/);
});
test("サムネイル: 変えた所だけを設計書に残し、決め直しや台本の差し替えでも消さない",()=>{
  const auto={lines:["a","b"],style:"brush",subject:"place"};
  assert.equal(X.thumbSaved({lines:["a","b"],style:"brush",text:""},auto),null);
  assert.deepEqual(J(X.thumbSaved({lines:["a","c"],style:"noise",subject:"place",text:"直した文"},auto)),{lines:["a","c"],style:"noise",text:"直した文"});
  const text="廃校舎に入った。",old={...X.decide({text}).plan,thumb:{style:"noise"}};
  assert.deepEqual(J(X.decide({text,old}).plan.thumb),{style:"noise"});assert.deepEqual(J(X.moveManual(text,"夜。\n"+text,old).thumb),{style:"noise"});
  assert.equal("thumb" in X.decide({text}).plan,false);assert.ok(X.sameCore(X.planCore(old),X.planCore(X.decide({text}).plan)));
});
test("出典: クレジットの要否は求めず、規約の確認は求める。クレジットと守ることは必ず出す",()=>{
  const r={id:"I1",origin:"ai",name:"廊下",...X.GEMINI};assert.deepEqual(J(X.missing(r)),["checked"]);assert.deepEqual(J(X.missing({...r,checked:"2026-12-30"})),[]);
  assert.deepEqual(J(X.missing({...r,checked:"2026-12-30",credit_required:"yes"})),["credit"]);
  const post={assets:["I1","I2"],chapters:[],voices:[],opening:""},rows=[r,{...r,id:"I2",name:"扉"},{...r,id:"I3",rules:"別の決まり"}];
  assert.deepEqual(J(X.rulesOf(post,rows)),[{rules:X.GEMINI.rules,names:["廊下","扉"]}]);
  assert.match(X.postText({post,plan:{tags:{value:[]}},title:"題",theme:{tags:[]},rows}).description,/廊下 \/ Gemini/);
});
test("効果音: 音がする文を見つけ、長い行ではその言葉の所を覚える。音が無い文では鳴らさない",()=>{
  const text="塔に入った。\nカタンッ。\n静かな道を歩いた。遠くから囁き声が聞こえた。\n扉は音もなく閉まっていた。囁き声も、霧も消えた。\n重い扉を開けた。",r=X.decide({text});
  assert.deepEqual(J(r.cues.map(c=>[c.line,c.tag,c.word,c.strong])),[[2,"物音","",true],[3,"ささやき","囁き声が聞こえた。",true],[5,"扉","扉を開けた。",false]]);
  const rows=[{...ok,id:"S1",type:"se",tags:"物音",name:"カタン-01"},{...ok,id:"S2",type:"se",tags:"ささやき"},{...ok,id:"S3",type:"se",tags:"扉",name:"ドアのきしむ音-01"}],p=X.decide({text,rows}).plan;
  assert.deepEqual(J(p.sounds),[{line:2,asset:{value:"S1",by:"auto"}},{line:3,word:"囁き声が聞こえた。",asset:{value:"S2",by:"auto"}}]);
  const memo={bgm:"静かな曲",cues:[{line:2,off:true},{line:5,word:"扉を開けた。",use:true},{line:1,tag:"風",added:true,note:"弱い風"}]},q=X.decide({text,rows,old:{...p,sounds:[],sound_memo:memo}});
  assert.deepEqual(J(q.plan.sounds.map(s=>[s.line,s.asset.value])),[[3,"S2"],[5,"S3"]]);assert.equal(q.cues[0].look,"弱い風");assert.deepEqual(J(q.plan.sound_memo),memo);
  assert.deepEqual(J(X.moveManual(text,"夜。\n"+text,q.plan).sound_memo.cues.map(c=>c.line)),[3,6,2]);
});
test("BGMのイメージ: 台本に多い場所で変わり、検索に渡せる長さ",()=>{
  const f=(t,g)=>{const r=X.decide({text:t});return X.bgmIdea(r.a,r.scenes,g||r.genre)};
  assert.match(f("聖堂に入った。\n聖堂は暗い。\n山は静かだ。").look,/オルガン/);assert.match(f("教室は暗い。").look,/ピアノ/);assert.match(f("何もない。").look,/不穏/);assert.match(f("教室は暗い。","entertainment").look,/明るく/);
  for(const t of ["聖堂に入った。","駅に着いた。","寺に着いた。"])assert.ok([...f(t).look].length<=100);
});
test("素材の削除: 使っている所だけを設計書から外す",()=>{
  const v=value=>({value,by:"manual"}),p={scenes:[{line:1,name:"a",image:v("I1")},{line:2,name:"b",image:v("I2")}],bgm:v("B1"),sounds:[{line:1,asset:v("S1")}],tags:v(["x"])};
  assert.equal(X.dropAsset(p,"I9"),null);assert.deepEqual(J(X.dropAsset(p,"I1").scenes),[{line:1,name:"a"},{line:2,name:"b",image:v("I2")}]);
  assert.equal("bgm" in X.dropAsset(p,"B1"),false);assert.deepEqual(J(X.dropAsset(p,"S1").sounds),[]);assert.equal(p.bgm.value,"B1");
});
test("雰囲気の言い換え: 不気味や不穏のタグも、ホラーのBGMに選ぶ",()=>{
  const pick=tags=>X.decide({text:"夜の道は暗い。",genre:"horror",rows:[{...ok,id:"B1",type:"bgm",tags}]}).plan.bgm?.value;
  assert.equal(pick("不気味;不穏"),"B1");assert.equal(pick("明るい"),undefined);
});
test("YouTube: 答えの案と、入れる動画の選び方",()=>{
  const rows=[{id:"A",origin:"ai"},{id:"B",origin:"site"}];
  assert.deepEqual(J(X.ytAnswers()),{kids:"no",synthetic:"yes"});
  const v=(run,name,work,size,at)=>({run,name,work,size,at}),list=[v(1,"video","ep001",9e6,"2026-12-01"),v(2,"video","ep001",9e6,"2026-12-03"),v(3,"preview","ep001",9e6,"2026-12-04"),v(4,"video","ep002",9e6,"2026-12-05"),v(5,"video","ep001",141,"2026-12-06")];
  assert.equal(X.ytVideo(list,"ep001").run,2);assert.equal(X.ytVideo(list,"ep003"),null);
});
test("チャンネルの画像: 合う物はそのまま、合わない物だけ切り抜いて大きさを直す",()=>{
  const f=X.artFit,png="image/png";
  assert.equal(f("icon",1024,1024,2e6,png),null);assert.equal(f("banner",2560,1440,5e6,"image/jpeg"),null);
  assert.deepEqual(J(f("icon",1200,800,1e6,png)),{x:200,y:0,cw:800,ch:800,w:800,h:800,cut:true,grow:false});
  const b=f("banner",1376,768,1e6,png);assert.equal(b.grow,true);assert.equal(b.w,2560);
  assert(f("banner",2560,1440,7e6,png));assert(f("icon",1024,1024,1e6,"image/webp"));
});
test("チャンネルの並び順: 手で決めた順が先、残りは作品の多い順",()=>{
  const w=[{channel:"horror"},{channel:"horror"},{channel:"b"}],k=["b","entertainment","horror"];
  assert.deepEqual(J(X.channelOrder(k,null,w)),["horror","b","entertainment"]);assert.deepEqual(J(X.channelOrder(k,["entertainment","無い","entertainment"],w)),["entertainment","horror","b"]);
});
const beds=[["A1","激しい雨","雨;水音"],["A2","雨の音１","雨;水音","ループ対応"],["A3","カラスの声","鳥や虫"],["A4","秋の夜","鳥や虫"],["A5","波の音-01","波;水音"],["A6","水の音","水音"]].map(([id,name,tags,memo=""])=>({...ok,id,type:"se",name,tags,memo}));
test("環境音: はっきり書かれた場面だけ、合う音を選ぶ",()=>{
  const f=t=>{const x=X.ambienceFor(t,beds);return x&&[x[0],x[1]?.id]};
  assert.deepEqual(J(f("外では雨が降っていた。")),["雨","A2"]);assert.deepEqual(J(f("土砂降りの中を走った。")),["雨","A1"]);assert.deepEqual(J(f("虫の声が聞こえる。")),["鳥や虫","A4"]);assert.deepEqual(J(f("波の音がした。")),["波","A5"]);
  for(const t of ["雨は降っていない。","雨が止んだ。","大雨が上がった。","雨具を買った。","虫の声が止まった。","雨が降るように文句を言った。","晴れていた。"])assert.equal(f(t),null,t);
  assert.equal(X.ambienceFor("雨が降っていた。",[])[1],undefined);
});
test("環境音: 自動で決め、人が決めた場面は残し、流さない場面には戻さない",()=>{
  const text="1 夜\n雨が降っていた。\nザーッと水の音がした。\n2 朝\n晴れた。",d=(old,t=text)=>X.decide({text:t,old,rows:beds,genre:"horror"}).plan,p=d({}),man=value=>({value,by:"manual"});
  assert.deepEqual(J(p.ambience),[{line:1,asset:{value:"A2",by:"auto"},level:"normal"}]);assert.deepEqual(J(p.sounds),[]); // 同じ種類の効果音は重ねない
  assert.deepEqual(J(X.planCore(p).ambience),[[1,"A2","normal"]]);
  const off=d({ambience:[{line:1,asset:man("")}]});assert.equal(off.ambience[0].asset.value,"");assert.equal("ambience" in X.planCore(off),false);assert.equal(off.sounds.length,0); // 「水の音」だけでは、どの音か決められないので入れない
  
  const mine=d({ambience:[{line:4,asset:man("A6"),level:"loud"}]});assert.deepEqual(J(X.planCore(mine).ambience),[[1,"A2","normal"],[4,"A6","loud"]]);
  const moved=X.moveManual(text,"前置き。\n"+text,mine);assert.deepEqual(J(moved.ambience.map(x=>[x.line,x.asset.value])),[[5,"A6"]]);
  assert.deepEqual(J(X.dropAsset(mine,"A6").ambience.map(x=>x.line)),[1]);assert.equal("ambience" in d({},"夜だった。"),false);
});
test("進み具合: 分かる言葉と割合で出し、終わるまで100%にしない",()=>{
  const T=1e12,st=(name,a,b,x={})=>({name,at:T+a*1000,...(b===undefined?{}:{end:T+b*1000}),...x}),run={work:"ep001",at:T,seconds:480,steps:[]},f=(steps,sec,r=run)=>X.progressOf({...r,steps},T+sec*1000);
  assert.deepEqual(J([f([],5).pct,f([],5).part,f([],5).label]),[0,0,"順番を待っています"]);
  const apt=st("Run sudo apt-get update && x",5),done=[st("Set up job",0,5),st("Run sudo apt-get update",5,50),st("Run sudo apt-get update",50,50,{skip:true}),st("Run /usr/bin/python3 -m pip install x",50,100),st("ルール検査",100,101)];
  assert.match(f([st("Set up job",0,5),apt],30).label,/道具/);assert.equal(f([apt],30).part,1);
  const voice=[...done,st("VOICEVOXを起動",101,140)],mid=[...voice,st("動画を作成",140)];assert.equal(f([...done,st("VOICEVOXを起動",101)],110).part,2);
  assert.equal(f(mid,140+600).pct,52);assert.equal(Math.round(f(mid,140+600).left),610);assert.equal(f(mid,140+600).late,false);
  let last=0;for(let s=140;s<9000;s+=50){const p=f(mid,s).pct;assert.ok(p>=last&&p<=99);last=p}assert.equal(f(mid,9000).late,true);assert.ok(last<96);
  assert.ok(f([...voice,st("動画を作成",140,1300),st("台帳を保存",1300)],1303).pct>=99);
  assert.ok(f(mid,140+40,{...run,voice:true}).pct>f(mid,140+40).pct);assert.equal(f([st("Set up job",0,5)],-30).pct,0); // 端末の時計が遅れていても負にしない
  const yt=f([st("Set up job",0,3),st("YouTubeへ非公開で入れる",60)],70,{...run,wf:"youtube"});assert.deepEqual(J([yt.part,yt.of,yt.label]),[3,4,"YouTubeに入れています"]);
  assert.equal(f([st("YouTubeの接続を確認",50)],51,{wf:"youtube",at:T}).of,2);
  assert.equal(X.rateOf({...run,steps:[st("動画を作成",0,960)]}),2);assert.equal(X.rateOf({...run,steps:[st("動画を作成",0)]}),0);
  // 声も最後まで作るので、目安は話の長さで決まる。前の声を使い回せて速かった時は、目安を変えない
  assert.equal(X.rateOf({...run,voice:true,steps:[st("動画を作成",0,240)]}),0.5);assert.equal(X.rateOf({...run,voice:true,steps:[st("動画を作成",0,30)]}),0);
  assert.ok(f([],0,{...run,voice:true,seconds:900}).left>f([],0,{...run,voice:true}).left);
  assert.equal(X.stepName(run,"ルール検査"),"「道具を準備しています」の途中(ルール検査)");assert.equal(X.stepName(run,"謎"),"謎");assert.equal(X.stepName(run,""),"不明");
});
test("台本を直す: 直した行、増えた行、同じ文の繰り返しでも、手で変えた所が正しい行へ移る",()=>{
  const m=(a,b)=>{const f=X.lineMap(a,b);return a.map((_,i)=>f(i+1))};
  assert.deepEqual(J(m(["あ","い","う"],["あ","い","う"])),[1,2,3]);
  assert.deepEqual(J(m(["鳴った。","間。","鳴った。"],["前。","鳴った。","間。","鳴った。"])),[2,3,4]); // 同じ文が2回
  assert.deepEqual(J(m(["古い塔の鐘が鳴った。","帰った。"],["古い塔の鐘が低く鳴った。","帰った。"])),[1,2]);
  assert.deepEqual(J(m(["山へ行った。","犬がいた。","帰った。"],["山へ行った。","帰った。"])),[1,0,2]);
  assert.deepEqual(J(m(["山へ行った。","全然違う話。","帰った。"],["山へ行った。","ABCDEFG","帰った。"])),[1,0,3]);
  assert.deepEqual(J(m(["A文です。","B文でした。"],["B文でした。","A文です。"])).sort(),[1,2]);assert.deepEqual(J(m([],["x"])),[]);
  const v=value=>({value,by:"manual"}),text="1 夜の塔\n古い塔の鐘が鳴った。\n2 朝\n帰った。",next="1 夜の古い塔\n風が強い。\n古い塔の鐘が低く鳴った。\n2 朝\n帰った。";
  const plan={scenes:[{line:1,name:"夜の塔",image:v("I1")},{line:3,name:"朝"}],roles:{4:v("skip")},sounds:[{line:2,word:"鐘が鳴った",asset:v("S1")},{line:2,asset:v("S2")}],ambience:[{line:3,asset:v("A6")}]},r=X.moveManual(text,next,plan);
  assert.equal(r.scenes[0].name,"夜の古い塔");assert.deepEqual(J(r.sounds.map(s=>[s.line,s.asset.value])),[[3,"S2"]]);assert.equal(r.roles[5].value,"skip");assert.equal(r.ambience[0].line,4);
  assert.equal(X.decide({text:next,old:r,genre:"horror"}).plan.scenes[0].image.value,"I1");
  const big=Array.from({length:3000},(_,i)=>"行"+i*7),t0=Date.now();X.lineMap(big,big.map(l=>"改"+l));assert.ok(Date.now()-t0<5000);
});
test("地名: 本体と同じ決まりで伏せ、題名にも残さない。伏せないジャンルでは変えない",()=>{
  const list=[["南陽市","N市"],["山形県","Y県"],["仙台市","S市"],["津市","T市"],["三重県","M県"],["港区","M区"],["東京都","T都"],["高畠町","T町"],["上市町","K町"]].map(([place,shown])=>({place,shown})),f=t=>X.hidePlaces(t,list);
  for(const [a,b] of [["山形県南陽市郊外の山々","Y県N市郊外の山々"],["南陽市民","N市民"],["昨日南陽市へ","昨日N市へ"],["仙台市青葉区に住む","S市某区に住む"],["東置賜郡高畠町の寺","T町の寺"],["三重県津市","M県T市"],["東京都港区","T都M区"],["南陽市と東京の港区","N市と東京のM区"],["地図上市町村","地図上市町村"],["区別がつかない","区別がつかない"]])assert.equal(f(a),b);
  assert.equal(X.hidePlaces("南陽市",[]),"南陽市");assert.deepEqual(J(X.placesIn("南陽市と南陽市と津市",list)),[["南陽市","N市"],["津市","T市"]]);
  const text="1 南陽市の夜\n南陽市の聖堂に入った。怖い。\n2 朝\n帰った。",veil=(t,g)=>g==="horror"?f(t):t,r=X.decide({text,genre:"horror",veil});
  assert.equal(r.plan.scenes[0].name,"N市の夜");assert.doesNotMatch(r.titles.join()+JSON.stringify(r.plan),/南陽/);assert.match(X.decide({text,genre:"entertainment",veil}).a.lines[1],/南陽市/);
});
test("見えない文字が混ざっても、制作メモの見出しを見落とさない",()=>{
  const t="歴史的背景\n教団／事件／司祭／歴史家\n\n\u200bミステリー要素\n奇妙な文字／日記／遺物／呪文\n\n山へ行った。\n";
  assert.equal(X.analyze(t).roles[4],"heading");assert.equal(X.tidy("\u200b あ\ufeff"),"あ");
});
test("守ること: 素材が空なら、サイト全体の決まりを出す",()=>{
  const sites=[{site:"S",rules:"配らない"}],r=(rules,o={})=>({id:"A",name:"a",site:"S",origin:"site",rules,...o}),f=x=>J(X.rulesOf({assets:["A"]},[x],sites)).map(y=>y.rules);
  assert.deepEqual(f(r("")),["配らない"]);assert.deepEqual(f(r("別の決まり")),["別の決まり"]);assert.deepEqual(f(r("",{origin:"own"})),[]);assert.equal(f(r("",{site:"Gemini",origin:"ai"})).length,1);
});
test("時間の流れ: 字幕の分け方は本体と同じで、画像・音・字幕の時間がつながる",()=>{
  const text="■ 1. 夜の山\n新緑が目に染みる季節、私は友人のケンとハナを誘い、長い道を歩いて山の奥にある古い小屋を訪れた。\n扉がギィッと鳴った。その後ろで、誰かが笑った。\n■ 2. 朝\n帰った。",r=X.decide({text}),plan=J(r.plan);
  const n=plan.scenes.map(s=>s.line);plan.sounds=[{line:3,word:"その後ろで",asset:{value:"SE1",by:"manual"}},{line:5,asset:{value:"SE2",by:"manual"}}];plan.ambience=n.map(line=>({line,asset:{value:"SE9",by:"auto"},level:"soft"}));plan.bgm={value:"BGM1",by:"auto"};
  const f=X.timelineOf(r.a.lines,plan);
  assert.deepEqual(J(f.clips[0].rows),["新緑が目に染みる季節、","私は友人のケンとハナを誘い、","長い道を歩いて山の奥にある古い小屋を訪れた。"]); // studio.parse の結果
  assert.equal(f.clips[0].start,2);f.clips.slice(1).forEach((c,i)=>assert.equal(c.start,f.clips[i].end));
  assert.deepEqual(J(f.scenes.map(s=>s.name)),["夜の山","朝"]);assert.equal(f.scenes[0].start,0);assert.equal(f.scenes[0].end,f.scenes[1].start);assert.equal(f.scenes[1].end,f.end);
  assert.deepEqual(J(f.sounds.map(s=>s.id)),["SE1","SE2"]);assert.equal(f.sounds[1].start,f.scenes[1].start);assert.equal(f.beds.length,1);assert.equal(f.beds[0].end,f.end);
  assert.equal(X.sceneAt(f,f.end-.1).name,"朝");assert.equal(X.clipAt(f,2.1),f.clips[0]);
});
test("時間の流れ: 掛け合いは、話す人が替わるごとに1画面",()=>{
  const r=X.decide({text:Array.from({length:8},(_,i)=>`${i%2?"花子":"太郎"}：台詞${i}です。`).join("\n")}),f=X.timelineOf(r.a.lines,r.plan);
  assert.equal(f.clips.length,8);assert.equal(f.clips[1].who,"花子");assert.equal(f.clips[1].text,"台詞1です。");assert.equal(f.clips[0].start,.3);
});
test("時間の流れ: 秒数の目安は、実際の動画の声と1割以内",()=>{ // 48文字を10.2秒、42文字を8.1秒で読んだ
  const f=X.timelineOf(["あ".repeat(47)+"。","あ".repeat(41)+"。"],{version:1,form:"narration",roles:{},scenes:[{line:1,name:"a"}],sounds:[]});
  assert.ok(Math.abs((f.end-2)-(10.2+8.1+1.8))<2);
});
test("曲を軽くする: ファイルの区切りと長さが正しい",()=>{
  const head=Uint8Array.from([..."OpusHead"].map(c=>c.charCodeAt(0)).concat([1,2,56,1,128,187,0,0,0,0,0])),packets=Array.from({length:120},(_,i)=>new Uint8Array(i%7===0?600:200)),b=X.oggOpus(packets,114000,head),v=new DataView(b.buffer);
  let at=0,n=0,data=0,end=0,flag=0;while(at<b.length){assert.equal(String.fromCharCode(...b.subarray(at,at+4)),"OggS");assert.equal(v.getUint32(at+18,true),n++);const k=b[at+26],size=b.subarray(at+27,at+27+k).reduce((x,y)=>x+y,0);end=v.getUint32(at+6,true);flag=b[at+5];if(n>2)data+=size;at+=27+k+size}
  assert.equal(at,b.length);assert.equal(data,packets.reduce((x,p)=>x+p.length,0));assert.equal(end,114000+312);assert.equal(flag,4);
});
test("曲を軽くする: 小さくならなければ元のまま。同じ曲は曲名と作者で見分ける",()=>{
  assert.equal(X.worthIt(100,84),true);assert.equal(X.worthIt(100,90),false);assert.equal(X.worthIt(100,0),false);
  const rows=[{id:"BGM001",type:"bgm",name:"夜",author:"A",site:"S"},{id:"BGM002",type:"bgm",name:"朝",author:"A",site:"S",deleted:"2026-01-01"}],f=o=>X.sameSong(rows,{type:"bgm",author:"A",site:"S",...o})?.id;
  assert.equal(f({name:"夜"}),"BGM001");assert.equal(f({name:"朝"}),undefined);assert.equal(f({name:"夜",author:""}),undefined);assert.equal(f({name:"夜",author:"B"}),undefined);
});

const SOFT=[{from:"死んだ",to:"亡くなった"},{from:"必死",to:"懸命"},{from:"死骸",to:"亡骸"},{from:"死んだふり",to:"気を失ったふり"}];
test("声の印: 掛け合いにせず、印は読まずに声だけ分ける",()=>{
  const t="【鏡】\n# 語り手: 男\n## 門\n夜だった。\n男：「誰だ」\n女性：「私よ」\n語り：声は消えた。\n男：\n「待て」\n終わり。",r=X.decide({text:t}),c=X.screensOf(r.a.lines,r.plan).screens.flatMap(s=>s.clips);
  assert.equal(r.plan.form,"narration");assert.equal(r.plan.narrator.value,"男");assert.deepEqual(J(c.map(x=>[x.voice,x.text])),[["語り","夜だった。"],["男","「誰だ」"],["女","「私よ」"],["語り","声は消えた。"],["男","「待て」"],["語り","終わり。"]]);
  assert.deepEqual(J(X.rolesUsed(r.a.lines,r.plan)),["語り(男)","男のセリフ","女のセリフ"]);assert.deepEqual(J(r.scenes.map(s=>s.name)),["門"]);
  assert.equal(X.decide({text:Array.from({length:8},(_,i)=>`${i%2?"女":"男"}：やあ${i}。`).join("\n")}).plan.form,"dialogue");
});
test("声の見分け: はっきり分かる行だけ決め、手で変えた行は台本を直しても残る",()=>{
  const t="俺は山にいた。\n「誰かいるのか」\n祖父が低い声で言った。\n「帰りたい」\n母が、\n「戻りなさい」\nと言った。\n「うん」\n俺は答えた。",r=X.decide({text:t});
  assert.equal(r.plan.narrator.value,"男");assert.deepEqual(J(Object.entries(r.plan.voices).map(([n,v])=>[n,v.value,v.by])),[["2","男","auto"],["6","女","auto"]]);
  assert.equal(X.decide({text:"私は山にいた。\n「集団失踪」という言葉があった。"}).plan.voices,undefined);
  r.plan.voices[4]={value:"女",by:"manual"};const n="はじめに。\n"+t,m=X.decide({text:n,old:X.moveManual(t,n,r.plan)});assert.deepEqual(J(m.plan.voices[5]),{value:"女",by:"manual"});assert.equal(m.plan.voices[3].value,"男");
  assert.equal(X.sameCore(X.planCore(r.plan),X.planCore({...r.plan,voices:{}})),false);
});
test("NGの言い換え: 長い言い方を先に直し、表に無い言葉は伏せ字のまま",()=>{
  assert.equal(X.soften("死んだふりをした。必死に逃げ、死骸と死神を見た。",SOFT),"気を失ったふりをした。懸命に逃げ、亡骸と死神を見た。");assert.equal(X.mask("死神"),"○神");
  assert.equal(X.soften("人が死んだ。必死だ",SOFT,["死んだ"]),"人が死んだ。懸命だ");assert.deepEqual(J(X.softHits("死んだ。死んだ。",SOFT)),[["死んだ","亡くなった",2]]);
  assert.equal(X.softError("死んだ","亡くなった"),"");assert.match(X.softError("死んだ","死去した"),/残っています/);assert.match(X.softError("山","川"),/伏せ字にならない/);
});
test("台本を整える: メモだけを見分け、指示文を作り、文が変わった返事に気づく",()=>{
  assert.equal(X.isRough("山／古い聖堂／謎の扉／地下室\n歴史\n教団／失踪／司祭／記録"),true);assert.equal(X.isRough("山へ行った。\n影が出た。\n逃げた。"),false);
  const p=X.tidyPrompt({source:"山／聖堂",mode:"write",narrator:"女",minutes:5});assert.match(p,/約5分\(1,250字/);assert.match(p,/語り手は女にする/);assert.match(p,/【メモ】\n山／聖堂$/);assert.match(X.tidyPrompt({source:"夜。",mode:"mark"}),/一字も変えない/);
  assert.equal(X.sameWords("夜。「誰だ」と聞いた。","# 語り手: 男\n夜。\n男：「誰だ」\nと聞いた。"),true);assert.equal(X.sameWords("夜。","朝。"),false);assert.equal(X.cleanReply("```\n**夜**。\n```"),"夜。\n");
});

test("掛け合いの指示文: キャラ設定と名前を入れ、直す時は話の流れを変えさせない",()=>{
  const cast=[["太郎","のんびり"],["花子",""]],p=X.talkPrompt({source:"お昼",cast}),q=X.talkPrompt({source:"太郎：やあ。",cast,edit:true});
  assert.match(p,/約3分\(900字/);assert.match(p,/「太郎：」か「花子：」/);assert.match(p,/【キャラ設定 太郎】\nのんびり\n/);assert.match(p,/【メモ】\nお昼$/);
  assert.match(q,/話の流れ、出来事、オチ、数字は変えない/);assert.match(q,/設定なし/);for(const x of [p,q])assert.match(x,/政治と宗教の話、残虐なこと/);assert.match(q,/そこだけ当たりさわり/);assert.ok(!/そこだけ当たりさわり/.test(p));assert.match(q,/【台本】\n太郎：やあ。$/);assert.ok(!/約3分/.test(q));
});

test("立ち絵: 1色の背景とすき間だけを透明にし、押した所を足し、模様の背景は断る",()=>{
  const W=60,H=80,at=(x,y)=>(y*W+x)*4,make=bg=>{const p=new Uint8ClampedArray(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ring=x>=15&&x<45&&y>=20&&y<70,hole=x>=22&&x<30&&y>=30&&y<45,slit=x>=36&&x<39&&y>=30&&y<33,c=ring&&!hole&&!slit?[180,60,60]:bg(x);p.set([...c,255],at(x,y))}return p};
  for(const bg of [[0,0,0],[255,255,255],[0,255,0]]){const p=make(()=>bg),r=X.clearBack(p,W,H);assert.equal(r.done,"cut");assert.deepEqual([p[at(2,2)+3],p[at(26,38)+3],p[at(17,60)+3]],[0,0,255]);assert.equal(p[at(17,60)],180)}
  let p=make(()=>[0,0,0]);X.clearBack(p,W,H,false);assert.equal(p[at(26,38)+3],255);p=make(()=>[0,0,0]);const r=X.clearBack(p,W,H,false,[[26,38]]);assert.equal(r.spotted,1);assert.equal(p[at(26,38)+3],0);assert.equal(X.clearBack(make(()=>[0,0,0]),W,H,true,[[17,60]]).spotted,0);
  assert.equal(X.clearBack(make(x=>[x*4,255-x*4,(x*37)%255]),W,H).done,"");const q=make(()=>[0,0,0]);X.clearBack(q,W,H);assert.equal(X.clearBack(q,W,H).done,"already");
});

test("掛け合いの表情: 登録のある表情だけを言葉から付け、替わる所で文を分け、手の変更は残る",()=>{
  const t="太郎：おはよう。\n花子：やった！\n太郎：困ったな、\n太郎：ありがとう。\n花子：うん。\n太郎：嬉しくないな。",faces={太郎:["笑顔"],花子:["怒り"]},r=X.decide({text:t,faces});
  assert.deepEqual(J(r.plan.faces),{4:{value:"笑顔",by:"auto"}});const c=X.screensOf(r.a.lines,r.plan).screens.flatMap(s=>s.clips);assert.deepEqual(J(c.slice(2,4).map(x=>[x.face,x.text])),[["ふつう","困ったな、"],["笑顔","ありがとう。"]]);
  assert.equal(X.decide({text:t}).plan.faces,undefined);assert.equal("faces" in X.planCore(X.decide({text:t}).plan),false);assert.deepEqual(J(X.planCore(r.plan).faces),{4:"笑顔"});
  r.plan.faces[4]={value:"ふつう",by:"manual"};const n="太郎：前。\n"+t,m=X.decide({text:n,faces,old:X.moveManual(t,n,r.plan)});assert.deepEqual(J(m.plan.faces),{5:{value:"ふつう",by:"manual"}});assert.equal("faces" in X.planCore(m.plan),false);
  const x={chara:"A",faces:{笑顔:{chara:"B"},怒り:{chara:""}}};assert.deepEqual(J(X.facesFor(x)),["ふつう","笑顔"]);assert.equal(X.faceOf(x,"怒り").chara,"A");assert.equal(X.faceFor("えっ、うれしい！",["笑顔","驚き"]),"驚き");
});
test("ドライブの保存記録: 済み・古い動画・失敗を分け、変なフォルダ名はリンクにしない",()=>{
  const x={at:"2026-12-31 10:00",run:"77",post_sha:"a",folder:"F_abc-1",ok:true,note:""};
  assert.equal(X.driveState(null,"a"),null);assert.deepEqual(J([X.driveState(x,"a").head,X.driveState(x,"a").url]),["Googleドライブに保存済み","https://drive.google.com/drive/folders/F_abc-1"]);
  assert.match(X.driveState(x,"b").head,/前に作った動画/);const bad=X.driveState({...x,ok:false,note:"空きが足りません"},"a");assert.match(bad.head,/できませんでした/);assert.match(bad.note,/空きが足りません。.*7日間/);
  assert.equal(X.driveState({...x,folder:"javascript:1/../"},"a").url,"");
  assert.equal(X.progressOf({wf:"drive",at:0,steps:[{name:"ドライブの接続を確認",at:1}]},2000).label,"Googleドライブにつないでいます");
});
test("無料画像を探す言葉: 場所と時間を英語にし、手がかりが無ければ探さない",()=>{
  const d=X.stockWords([{ja:"廃病院",en:"abandoned hospital"},{ja:"夜",en:"dark night"}]),x=(place,time="",things=[])=>({place,time,sky:"",things});
  assert.deepEqual(J(X.stockQuery(x("旅館の廊下","夜"),"",X.stockWords([]))),{words:["japanese inn corridor night","corridor"],tags:["廊下","旅館","夜"]});
  assert.deepEqual(J(X.stockQuery(x("病院","夜"),"廃病院に入った",d)),{words:["abandoned hospital dark night","abandoned hospital"],tags:["廃病院","夜"]});
  assert.deepEqual(J(X.stockQuery(x("","夜"),"何も無い",d)),{words:[],tags:[]});
  // 食べ物は、場所の手がかりが無い時か、掛け合いで何度も出る時だけ使う
  assert.deepEqual(J(X.stockQuery(x("",""),"寿司の話。寿司とコーヒー",d)),{words:["sushi"],tags:["寿司"]});assert.deepEqual(J(X.stockQuery(x("病院","夜"),"寿司を食べた",d).tags),["病院","夜"]);assert.deepEqual(J(X.stockQuery(x("海","朝"),"寿司。寿司。寿司。",d,true).words),["sushi"]);assert.deepEqual(J(X.stockQuery(x("海","朝"),"寿司。寿司。寿司。",d,false).tags),["海","朝"]);assert.deepEqual(J(X.stockQuery(x("","",["人形"]),"",d).words),["doll"]);
  assert.equal(X.progressOf({wf:"stock",work:"ep001",at:0,steps:[{name:"画像を探す",at:1}]},2000).label,"Pixabayで画像を探しています");
});
test("[名前] の形の掛け合い: 名前だけをそろえ、前後の説明と[間]は読まない",()=>{
  const t="document:\n短い会話の改訂版です。\nタイトル案：傘の行方\n[あお] 傘がないのだ。\n【みどり】 また忘れたの？\n[あお] 雨が止んだから、つい。\n[間]\n**[みどり]** 名前を書きなさいよ。\n[あお] 書いた傘を、忘れたのだ。\n[みどり] それは困るわね。\n[あお] 次は長靴に書くのだ。\n効かせたポイント\n * 傘：忘れ物の話にしました。\n次は、この原稿で画像も作りますか？\n",v=X.plainNames(t),a=X.analyze(v);
  assert.match(v,/^あお：傘がないのだ。$/m);assert.match(v,/^みどり：また忘れたの？$/m);assert.match(v,/^みどり：名前を/m);assert.match(v,/^\[間\]$/m);
  assert.equal(a.form,"dialogue");assert.equal(a.title,"傘の行方");assert.deepEqual(J(Object.keys(a.speech)),["4","5","6","8","9","10","11"]);for(const n of [1,2,3,7,12,13,14])assert.equal(a.roles[n],"skip",n);
  assert.equal(X.decide({text:v,rows:[]}).genre,"entertainment");
  for(const same of ["[注意] 夜の話です。\n私は山へ行った。\n","【題名】\n[1] 初め\n[1] 次\n","[公式](https://example.com)\n[公式](https://example.com)\n[別](https://example.com)\n[別](https://example.com)\n","あお：はい。\nみどり：いいえ。\n"])assert.equal(X.plainNames(same),same);
  const b=X.analyze("あお：一。\nみどり：二。\nあお：三。\nみどり：四だと思って\n続きの言葉。\n");assert.equal(b.speech[5],null);assert.equal(b.roles[5],undefined); // 説明でない続きの行は、今までどおり読む
});
test("エンタメの話に、名前で怖いと分かる画像は選ばない",()=>{
  const row={id:"IMG001",type:"image",file:"image/IMG001.jpg",name:"朽ちた教会",tags:"山;海",origin:"own",commercial:"yes",used_in:""},t="あお：山の話。\nみどり：海も山も好き。\nあお：山へ行く。\nみどり：海がいい。\n",img=rows=>X.decide({text:t,rows}).plan.scenes[0].image?.value;
  assert.equal(img([row]),undefined);assert.equal(img([{...row,name:"青い海"}]),"IMG001");
});
test("無料画像: 長い掛け合いは話題が変わる所で区切り、場面ごとに違う言葉で探す",()=>{
  const say=(w,t)=>`${w}：${t}`,fill="それは前にも聞いた気がするけれど、もう少しくわしく教えてほしいところだ。",talk=["紅茶","猫","自転車"].flatMap(k=>[say("めたん",`${k}の話をするわ。${k}はいいものよ。`),say("ずんだもん",`${k}なのだ。${fill}`),say("めたん",fill),say("ずんだもん",fill)]).join("\n");
  const r=X.decide({text:talk}),d=X.stockWords([]),cuts=X.splitTopics(r.a,r.scenes,d,true);assert.equal(r.scenes.length,1);assert.deepEqual(J(cuts),[5,9]);
  const all=X.buildScenes(r.a.lines,r.flat,cuts,true);assert.deepEqual(J(X.stockQueries(r.a,all,d,true).map(x=>x.words[0])),["black tea","cat","bicycle"]);
  assert.deepEqual(J(X.stockQueries(r.a,all,X.stockWords([{ja:"猫",en:"black cat"}]),true)[1].words),["black cat"]);
  const short=X.decide({text:talk.split("\n").slice(0,4).join("\n")});assert.equal(X.splitTopics(short.a,short.scenes,d,true).length,0);
});
test("途中に切れ目を足しても、選んだ画像は同じ行に残る",()=>{
  const text=Array.from({length:12},(_,i)=>(i%2?"ずんだもん":"めたん")+`：これは${i+1}番目のセリフです。`).join("\n"),one=X.decide({text,extra:[9]}).plan;
  one.scenes[1].image=X.manual("P");const two=X.decide({text,old:one,extra:[9,5],byLine:true}).plan.scenes;
  assert.deepEqual(J(two.map(s=>[s.line,s.image?.value||""])),[[1,""],[5,""],[9,"P"]]);
});
test("掛け合いの間: 言いよどみは長く、短い返事は短く、[間]の行は読まずに空ける",()=>{
  const text="太郎：今日は寿司の話をします。\n花子：……ふしぎ。どうして？\n太郎：そこよ。だから好き。\n[間]\n花子：それはとても長い返事になります。",r=X.decide({text}),f=X.timelineOf(r.a.lines,r.plan),gap=f.clips.map(c=>Math.round((c.end-c.talkEnd)*100)/100);
  assert.equal(f.clips.length,4);assert.deepEqual(J(gap),[0.7,0.05,1.2,0.3]);assert.ok(f.clips.every(c=>!/間/.test(c.text)));
});
test("画面で見る動画: 名前から種類・番号・時刻を読む",()=>{
  const put=[{name:"trial-7-90.mp4"},{name:"voice-8-95.mp4",sha:"v",size:4},{name:"full-9-100.mp4",sha:"a",size:5}];assert.deepEqual(J(X.watchInfo(put)),{run:"9",at:100000,sha:"a",size:5});assert.equal(X.watchInfo(put,"voice").sha,"v");assert.equal(X.watchInfo(put.slice(0,1)),null);
  assert.equal(X.watchInfo([{name:"full-9.mp4"}]),null);assert.equal(X.watchInfo({message:"x"}),null);
});
test("掛け合いの背景: たまに変え、一瞬だけ戻らない。OPは横長だけ",()=>{
  const key=n=>n==="a2"?"a":n,s=(...x)=>x.map(([start,name])=>({start,name})),f=(x,e)=>J(X.looksOf(x,key,e)).map(l=>[l.start,l.name,l.shot]);
  assert.deepEqual(f(s([4,"a"],[10,"a2"],[20,"b"],[25,"a"],[33,"a"],[50,"a"]),60),[[0,"a",0],[20,"b",0],[33,"a",0]]);
  assert.deepEqual(f(s([4,"a"],[30,"a"],[41,"a"],[70,"a"],[83,"a"],[125,"a"],[166,"a"]),170),[[0,"a",0],[41,"a",1],[83,"a",2],[125,"a",0]]);
  const r=X.decide({text:Array.from({length:8},(_,i)=>`${i%2?"花子":"太郎"}：台詞${i}です。`).join("\n")}),head=(o,off)=>X.timelineOf(r.a.lines,{...r.plan,orientation:{value:o,by:"manual"},...(off?{opening_off:true}:{})},{opening:4}).head;
  assert.equal(head("landscape"),4);assert.equal(head("landscape",true),.3);assert.equal(head("portrait"),.3);
});
test("ニコニ・コモンズ: IDが要り、クレジットに必ず入り、投稿の日に確かめ直す",()=>{
  const r={id:"B1",origin:"site",name:"曲",site:X.NICO,author:"作者",url:"https://commons.nicovideo.jp/works/nc123",commercial:"yes",terms_url:"https://commons.nicovideo.jp/",checked:"2026-12-31"};
  assert.deepEqual(J(X.missing(r)),[]);assert.deepEqual(J(X.missing({...r,url:"https://commons.nicovideo.jp/"})),["url"]);assert.deepEqual(J(X.missing({...r,commercial:"",checked:""})),["commercial","checked"]);
  assert.match(X.creditLine(r),/nc123/);assert.equal(X.creditLine({...r,credit:"音楽: 作者"}),"音楽: 作者 / nc123");assert.equal(X.creditLine({...r,credit:"作者 nc123"}),"作者 nc123");assert.equal(X.creditLine({...r,site:"S",credit:"作者"}),"作者");
  const ids=(rows,d)=>J(X.recheck({assets:["B1"]},rows,d)).map(x=>x.id);assert.deepEqual(ids([r],"2027-01-01"),["B1"]);assert.deepEqual(ids([r],"2026-12-31"),[]);assert.deepEqual(ids([{...r,site:"S"}],"2027-01-01"),[]);
});
test("朗読: 場面ごとに違う物を探す。怪談は暗い写真を先に探し、初めの場面は明るいまま",()=>{
  const part=(t,n=12)=>Array.from({length:n},()=>t),text=["山の話",...part("私は山道を歩いていた。よく晴れた日で、鳥の声が聞こえた。"),...part("聖堂の奥にステンドグラスがあった。聖堂は静かで、床に光が落ちていた。"),...part("地下室に下りると、古い手記が置かれていた。地下室の空気は冷たかった。"),...part("雨の夜、病院の廊下を歩いた。病院の明かりは消えていた。")].join("\n");
  const r=X.decide({text}),d=X.stockWords([]),cuts=X.splitTopics(r.a,X.buildScenes(r.a.lines,r.flat,[],false),d,false),all=X.buildScenes(r.a.lines,r.flat,cuts,false),q=dark=>J(X.stockQueries(r.a,all,d,false,dark).map(x=>x.words));
  const a=q(true);assert.ok(a.length>=3);assert.equal(new Set(a.map(x=>x[0])).size,a.length);assert.deepEqual(a[0],["mountain"]);assert.ok(a.slice(1).every(x=>/ (dark|night|rain|evening)$/.test(x[0])&&x.length===2));
  assert.ok(q(false).every(x=>!/dark/.test(x[0])));
  const own=X.stockQueries(r.a,all,X.stockWords([{ja:"手記",en:"diary desk"}]),false,true).map(x=>x.words[0]);assert.ok(own.includes("diary desk dark"));
});
const SONGS=[["B1","不穏;不安",""],["B2","怖い;寒々しい","かなり怖い"],["B3","切ない;懐かしい",""],["B4","楽しい",""]].map(([id,tags,memo])=>({...ok,id,type:"bgm",tags,memo,name:id}));
const TALE=["305号室の話","学生の頃、友人と楽しい旅行に出かけた。よく晴れて、景色が美しかった。","温泉に入り、おいしい食事をした。穏やかな時間だった。","ある夜、薄暗い廊下で、なぜか誰かの視線を感じた。","古びた扉の奥に、奇妙な影が見えた。妙に湿った、嫌な空気だった。","不自然なほど静まり返り、誰もいないはずの部屋から気配がした。","その時だった。","カタンッ。","私は悲鳴を上げた。何かが這って迫ってくる。恐怖で動けなかった。","震えながら逃げた。すぐ後ろまで追ってきた。パニックだった。","後日、宿の人に話を聞いた。あの部屋では昔、住人が亡くなったという。","今でも、あの部屋は空いたままだ。"].join("\n");
test("怪談のBGM: 場面の雰囲気で曲を替え、怖い所の直前は止める。合わない曲では埋めない",()=>{
  const f=rows=>X.decide({text:TALE,rows,genre:"horror"}).plan,p=f(SONGS),seq=q=>J(q.music.map(x=>[x.line,x.mood,x.asset.value]));
  assert.deepEqual(seq(p).map(x=>x[1]),["calm","uneasy","hush","fear","after"]);assert.deepEqual(seq(p).map(x=>x[2]),["","B1","","B2","B3"]); // 切ない曲は、穏やかな場面に使わない
  assert.equal(seq(f([...SONGS,{...SONGS[0],id:"B5",tags:"平穏;日常",name:"B5"}]))[0][2],"B5");
  assert.deepEqual(seq(p)[2],[7,"hush",""]);assert.equal(seq(p)[3][0],9);assert.equal("bgm" in p,false);
  assert.ok(seq(f(SONGS.filter(r=>r.id!=="B3"))).filter(x=>["calm","after"].includes(x[1])).every(x=>x[2]===""));   // 穏やかな曲が無ければ、怖い曲で埋めない
  assert.equal("music" in f(SONGS.slice(3)),false);assert.ok(!JSON.stringify(f(SONGS)).includes("B4"));
  assert.ok(!JSON.stringify(f(SONGS.map(r=>r.id==="B2"?{...r,commercial:"no"}:r))).includes("B2"));
});
test("怪談のBGM: 人が決めた曲は残し、台本を直しても付いていく。掛け合いやほかのジャンルでは替えない",()=>{
  const man=v=>({value:v,by:"manual"}),d=(old,o={})=>X.decide({text:TALE,rows:SONGS,genre:"horror",old,...o}).plan;
  const one=d({bgm:man("B1")});assert.equal(one.bgm.value,"B1");assert.equal("music" in one,false);
  const mine=[{line:2,asset:man("B1"),mood:"calm"},{line:9,asset:man(""),mood:"fear"}],kept=d({music:mine});assert.deepEqual(J(kept.music),mine);
  assert.deepEqual(J(X.moveManual(TALE,"前置き。\n"+TALE,kept).music.map(x=>[x.line,x.asset.value])),[[3,"B1"],[10,""]]);
  assert.equal("music" in d({},{genre:"entertainment"}),false);assert.equal("music" in d({},{text:"# BGM: 夜の曲\n"+TALE}),false);
  assert.deepEqual(J(X.planCore(kept).music),[[2,"B1"],[9,""]]);assert.deepEqual(J(X.dropAsset(kept,"B1").music.map(x=>x.line)),[9]);assert.equal(X.sameCore(X.planCore(d({})),X.planCore(kept)),false);
});
test("怪談のBGM: 流れる時刻は本体(studio.py の music_spans)と同じ決め方",()=>{
  const clips=[[2,1],[12,2],[22,3],[24,4],[26,5],[40,6]].map(([start,line])=>({start,line})),m=l=>l.map(([line,v])=>({line,asset:{value:v,by:"auto"}})),f=(l,c=clips)=>J(X.musicSpans(m(l),c,60).map(x=>[x.start,x.id,x.end]));
  assert.deepEqual(f([[1,"A"],[2,"B"],[3,""],[5,"C"],[6,"A"]]),[[0,"A",12],[12,"B",22],[22,"",26],[26,"C",40],[40,"A",60]]);
  assert.deepEqual(f([[1,"A"],[2,"A"]]),[[0,"A",60]]);assert.deepEqual(f([[1,"A"],[2,"B"]],clips.slice(0,1)),[[0,"A",60]]);
});
test("効果音: 文の擬音や場所に合う音だけを選び、合う音が無ければ入れない",()=>{
  const rows=["何かの物音-06の効果音|物音","カタン-01|物音","ガタッという物音-01|物音","何かの物音-08|物音","足音-02|足音","走る足音-01|足音","足音３(木造の建物やトタンなどの上を歩く感じ)|足音","ドアを閉じた音-01|扉","ドアのきしむ音-01|扉;軋み","木のきしむ音-07|軋み","メール着信-01|電話","水の音-01|水音","女の悲鳴|悲鳴"].map((t,i)=>({...ok,id:"S"+i,type:"se",name:t.split("|")[0],tags:t.split("|")[1]}));
  const f=(tag,text)=>X.fitSe({tag,text},rows)[0]?.name||"";
  assert.equal(f("物音","カタンッ。"),"カタン-01");assert.equal(f("物音","ガタッと鳴った。"),"ガタッという物音-01");assert.equal(f("物音","隣の部屋から物音がした。"),"何かの物音-08");assert.equal(f("物音","皿の割れる物音がした。"),"");
  assert.match(f("足音","廊下を歩く足音が聞こえた。"),/木造/);assert.equal(f("足音","走る足音が聞こえた。"),"走る足音-01");assert.equal(f("足音","ヒタヒタと足音が近づく。"),"");
  assert.equal(f("扉","石の扉が閉まる音がした。"),"");assert.equal(f("扉","バタン。"),"ドアを閉じた音-01");assert.match(f("軋み","廊下がギシと鳴った。"),/木の/);
  assert.equal(f("電話","電話が鳴った。"),"");assert.equal(f("水音","水滴の音がした。"),"");assert.equal(f("悲鳴","悲鳴が聞こえた。"),"女の悲鳴");
  rows.push({...ok,id:"X1",type:"se",name:"ヒタヒタ歩く",tags:"足音"});assert.equal(f("足音","ヒタヒタと足音が近づく。"),"ヒタヒタ歩く"); // あとから足した音は、同じ擬音なら使う
});
test("題名の後ろに、ジャンルの決まった言葉を必ず1回だけ付ける",()=>{
  const E="怪異録【怪談朗読】";for(const t of ["聖堂の話","聖堂の話｜怪談朗読","聖堂の話 ｜怪談朗読 ","聖堂の話｜"+E,"聖堂の話"+E,"聖堂の話 | "+E,`聖堂の話｜怪談朗読｜${E}`,`聖堂の話｜${E}｜${E}`])assert.equal(X.fullTitle(t,E),"聖堂の話｜"+E,t);
  assert.equal(X.fullTitle("怪談朗読の夜",E),"怪談朗読の夜｜"+E);assert.equal(X.fullTitle("聖堂の話",""),"聖堂の話");assert.equal(X.bareTitle("聖堂の話｜"+E,E),"聖堂の話");assert.equal(X.shortTitle("聖堂の話｜"+E),"聖堂の話");
  const text="ある夜、古い廃校舎に入った。\n赤い人形が笑った。",r=X.decide({text,ends:{horror:E}});assert.equal(r.genre,"horror");assert.ok(r.titles.length>1&&r.titles.every(t=>t.endsWith("｜"+E)&&t.split("怪談朗読").length===2));assert.equal(r.plan.post_title.value,r.titles[0]);
  assert.ok(X.decide({text,genre:"entertainment",ends:{horror:E}}).titles.every(t=>!t.includes("怪異録")));assert.deepEqual(J(X.thumbLines("あの廃校舎、何だったんだ｜"+E)),["あの廃校舎","何だったんだ"]);
});
const pairs=t=>t.split(" ").map(x=>x.split(">"));
test("台本を磨く: 文の終わりを、です・ます と だ・である に変える",()=>{
  for(const [x,y] of pairs("歩いた>歩きました 見た>見ました だった>でした 夜だった>夜でした 怖かった>怖かったです 分かった>分かりました 分からなかった>分かりませんでした いなかった>いませんでした 何もなかった>何もありませんでした 髪の毛だった>髪の毛でした 曲がらなかった>曲がりませんでした 立っていた>立っていました いた>いました 行った>行きました 思った>思いました 言った>言いました 踏んだ>踏みました 叫んだ>叫びました 着いた>着きました 閉じた>閉じました 冬だ>冬です 動かない>動きません いない>いません 分からない>分かりません 暗い>暗いです 薄暗い>薄暗いです 続いている>続いています 聞かなかった>聞きませんでした しなかった>しませんでした 来なかった>来ませんでした かもしれない>かもしれません 誰だろう>誰でしょう あった>ありました 消えた>消えました 見えた>見えました 気がした>気がしました 急いだ>急ぎました 良くなかった>良くありませんでした ではなかった>ではありませんでした 近づかない>近づきません 少なかった>少なかったです なくなった>なくなりました 乗らなかった>乗りませんでした 降りた>降りました 飲んだ>飲みました"))assert.equal(X.toPolite(x),y,x);
  for(const [x,y] of pairs("歩きました>歩いた 見ました>見た 夜でした>夜だった 怖かったです>怖かった 分かりました>分かった 分かりませんでした>分からなかった いませんでした>いなかった ありませんでした>なかった 立っていました>立っていた 行きました>行った 思いました>思った 踏みました>踏んだ 着きました>着いた 閉じました>閉じた 降りました>降りた 起きました>起きた 落ちました>落ちた できました>できた 冬です>冬だ 動きません>動かない いません>いない ありません>ない 暗いです>暗い 続いています>続いている 話します>話す 確認します>確認する しました>した 誰でしょう>誰だろう 消えました>消えた 急ぎました>急いだ 聞きませんでした>聞かなかった 話しませんでした>話さなかった しませんでした>しなかった 食べました>食べた 過ぎました>過ぎた 来ました>来た 歩きましたが>歩いたが 夜でしたが>夜だったが あります>ある 叫びました>叫んだ 声ではありませんでした>声ではなかった いました>いた"))assert.equal(X.toPlain(x),y,x);
});
test("台本を磨く: 語りだけをそろえ、セリフ・見出し・読点で続く行は変えない",()=>{
  const t="## 廊下\n俺は廊下を歩いた！\nでも、\n静かだった……\n「俺は見た」と友人が言った。\n男：「俺も行くよ！」\n翌朝。",r=X.smoothTale(t,{end:"desu",sex:"女"});
  assert.equal(r.text,"## 廊下\n私は廊下を歩きました。\nでも、\n静かでした。\n「俺は見た」と友人が言いました。\n男：「俺も行くよ！」\n翌朝。");assert.deepEqual(J(r.count),{end:3,me:1,mark:2});assert.equal(r.left.length,0);
  const again=X.smoothTale(r.text,{end:"desu",sex:"女"});assert.equal(again.text,r.text);assert.deepEqual(J(again.count),{end:0,me:0,mark:0});
  assert.match(X.smoothTale(r.text,{end:"dearu",sex:"男"}).text,/俺は廊下を歩いた。\nでも、\n静かだった。/);
});
test("台本を磨く: 淡々と気配を重ねた話は基準を超え、気持ちの言葉と種明かしの多い話は届かない",()=>{
  const good="夜勤明けの朝、私は駅まで歩いた。\nなぜか、鳥の声が聞こえなかった。\n"+Array.from({length:12},(_,k)=>`${"上下奥前横裏"[k%6]}の廊下で、足音が多く聞こえた。\n振り返っても、誰もいなかった。\n見ると、携帯の時計は夜中のままだった。\n`).join("")+"その時、すぐ後ろで音が止まった。\n目の前の扉が、少し開いていた。\n写真には、今も1人多く写っている。",
    bad="楽しい旅行だった。\n"+"恐怖で背筋が凍りついた！まるで悪夢のようだった！\n".repeat(12)+"正体は悪霊だったという。\n呪いの原因は儀式だった。\n真相は、こういうことだ。";
  const f=t=>{const r=X.decide({text:t,genre:"horror"});return[X.fearOf(r.a,r.flat),r]},[g]=f(good),[b,r]=f(bad);assert.ok(g.ok,String(g.score));assert.ok(!f(good.replace(/夜中のまま/g,"2時15分20秒"))[0].ok);assert.ok(b.score<40,String(b.score));assert.ok(b.cools.find(x=>x.key==="loud").weak);
  const s=X.polishSpots(bad,b,r.a,r.flat);assert.match(s.find(x=>x.name==="説明しすぎ").todo,/種明かし/);for(const x of s)for(const l of x.lines)assert.equal(bad.split("\n")[l.n-1],l.text);
  assert.equal(f("短い話だった。")[0],null);
});
test("台本を磨く: 指示文に語り手・長さ・弱い所を入れ、メモの行は渡さない",()=>{
  const r=X.decide({text:"歴史的背景\n古い建物／手記／廊下／消えた人\n\n## 廊下\n私は廊下を歩いた。\n音がした。\n誰もいなかった。\n私は帰った。",genre:"horror"}),s=X.storyOf(r.a,r.flat);assert.ok(!s.includes("手記"));assert.match(s,/^## 廊下\n私は/m);
  const p=X.polishPrompt({source:s,p:{end:"desu",who:"50代の男性。警備員",sex:"",me:""},minutes:10,weak:[{name:"終わり方",tip:"短く"}]});for(const w of ["50代の男性。警備員","「私」だけ","です・ます","約10分","終わり方: 短く","写さない"])assert.ok(p.includes(w),w);
  const q=X.polishPrompt({source:s,p:{end:"dearu",sex:"男"},scare:false});assert.match(q,/「俺」だけ/);assert.match(q,/足さない、削らない/);assert.ok(!q.includes("undefined"));
});
test("ペルソナ: 自由に書いた文から、性別と一人称を読み取る",()=>{
  for(const [who,end,sex,me] of [["34歳の女性。夜勤の看護師","dearu","女","私"],["22歳の男。コンビニ店員","dearu","男","俺"],["58歳男性、元警備員","dearu","男","私"],["１９歳、男子学生","desu","男","僕"],["45歳の男性","desu","男","私"],["主婦。40代","desu","女","私"],["40代。妻がいる男性。一人称は「自分」","dearu","男","自分"],["長距離の運転手","dearu","","私"],["彼女と暮らす","dearu","","私"],["30歳、母親と同居","dearu","","私"],["30歳の男性。母親と同居","dearu","男","俺"],["男性の上司がいる26歳の女性","dearu","女","私"],["","dearu","","私"]]){const p={who,end,sex:"",me:""};assert.equal(X.sexFor(p),sex,who);assert.equal(X.meFor(p),me,who)}
  assert.equal(X.meFor({who:"22歳の男",end:"dearu",sex:"",me:"僕"}),"僕");assert.equal(X.sexFor({who:"22歳の男",sex:"女"}),"女");
});
test("お題から台本を作る指示文: 短いお題は出来事から考え、長いメモは出来事を足さない",()=>{
  const p={who:"34歳の女性。夜勤の看護師\n幽霊は信じていない",end:"desu",sex:"",me:""},a=X.talePrompt({theme:"4階で止まるエレベーター",p,minutes:12}),b=X.talePrompt({theme:"夜勤の話。".repeat(60),p:{who:"",end:"dearu",sex:"男",me:""},minutes:10});
  for(const w of ["34歳の女性。夜勤の看護師\n幽霊は信じていない","「私」だけ","「です・ます」","約12分(3,600〜4,200字","書いていない出来事は","【お題】\n4階で止まるエレベーター","写さない","題名で、先の展開を明かさない"])assert.ok(a.includes(w),w);
  assert.match(b,/メモに無い大事な出来事を勝手に足さない/);assert.match(b,/・男性\n/);assert.match(b,/「俺」だけ/);assert.ok(!/undefined|null/.test(a+b));
});
test("メモを要素に分け、足りない要素を出す。埋めた事と、決まっていない事を指示文に入れる",()=>{
  const lack=(t,o)=>J(X.partsOf(t,o)).filter(x=>!x.ok).map(x=>x.name);
  assert.deepEqual(lack("深夜の病院。誰も呼んでいないのに、毎晩4階で止まるエレベーター"),["そこにいた理由","出てくる人","だんだん強くなる気配","一番怖い所","その後・終わり方"]);
  assert.deepEqual(lack("山／ハイキング／古びた聖堂／この場所にはなさそうな不自然なものを見つける／後日知り合いたちと探索することにする／不気味なものを見つける／恐怖に包まれたので帰る／後日談として、現地の人から聞いてわかる"),["いつ"]);
  assert.equal(lack("").length,8);assert.deepEqual(lack("山／ハイキング",{off:["where"]}).includes("どこ"),true);
  const theme="深夜の病院のエレベーター",parts=X.partsOf(theme,{fill:{people:"先輩が1人\n何か知っている",where:"5階建ての古い病院"}}),a=X.talePrompt({theme,p:{who:"",end:"dearu",sex:"",me:""},parts});
  assert.match(a,/【決めた事】\n・どこ: 5階建ての古い病院\n・出てくる人: 先輩が1人。何か知っている$/);assert.match(a,/まだ決まっていないので、話に合うように考えて決める: そこにいた理由、最初の違和感/);assert.ok(!/決めて?る: .*(?:いつ|どこ|出てくる人)/.test(a));
  assert.ok(!/決めた事|まだ決まっていない/.test(X.talePrompt({theme,p:{who:"",end:"dearu",sex:"",me:""}})));
});
test("ありきたりを防ぐ: よくある型、同じ見出しの流れ、過去作との重なりを見つける",()=>{
  assert.deepEqual(J(X.clichesIn("鏡の中に誰かが映っていた。\n住職が事情を話してくれた。\n影は光となって消えた。")),["鏡に映る","光って消える・成仏する","霊感のある人が説明役"]);
  assert.deepEqual(J(X.clichesIn("合鍵が、昨日より1本多い。\n朝ごはんは、いつもと同じだった。")),[]);
  const sc=l=>l.map(name=>({name}));assert.equal(X.stockHeads(sc(["導入","穏やかな日常","伏線回収","まとめ"])),true);assert.equal(X.stockHeads(sc(["渡り廊下","朝","まとめ"])),false);
  const a="病院の廊下。病院の鏡に影が映っていた。\n古い手記を見つけた。",past=[{title:"い",text:"病院だった。病院の鏡に顔が映った。",memo:"夜\n\n【決めた事】\n話の型: 後で気づく"},{title:"ろ",text:"川と川。",memo:""}];
  assert.deepEqual(J(X.overlaps(a,past,"後で気づく")),[{title:"い",same:["場所(病院)","話の型(後で気づく)","鏡に映る"]}]);
  const k=X.TALE_KINDS.map(x=>x[0]),m=n=>`話の型: ${n}`;assert.equal(X.nextKind([]),k[0]);assert.equal(X.nextKind([m(k[0]),""]),k[1]);assert.equal(X.nextKind([...k,k[0]].map(m)),k[1]);
});
test("ありきたりを防ぐ: 指示文に、種・型・実体験・使わない型を入れる。お題にある型は禁止しない",()=>{
  const p={who:"",end:"dearu",sex:"",me:""},a=X.talePrompt({theme:"鏡に知らない人が映る",p,avoid:["鏡に映る","非通知の電話"],kind:"残っていた物で思い出す",seed:"鏡の中だけ時計が進む",real:"祖父の時計"});
  for(const w of ["この話だけの種: 鏡の中だけ時計が進む","話の型: 手紙、もらい物","自然に入れる: 祖父の時計","怖さも最後の事実も、この種から出す"])assert.ok(a.includes(w),w);
  const ban=a.match(/よくある型は使わない: (.*)/)[1];assert.ok(!ban.includes("鏡に映る"));assert.ok(ban.includes("非通知の電話"));
  assert.match(X.talePrompt({theme:"夜",p}),/「おかしな事実」を1つ決め/);
  const b=X.polishPrompt({source:"夜。",p,stock:["鏡に映る"],seed:"時計"});assert.match(b,/よくある型になっている。.*: 鏡に映る/);assert.match(b,/この話だけの種: 時計/);assert.ok(!X.polishPrompt({source:"夜。",p,scare:false,stock:["鏡に映る"]}).includes("鏡に映る"));
});
test("貼り付け: 男1「…」の形、見出しの字数、台本という題名の札をそろえる",()=>{
  const long="夜の道を歩いていた。".repeat(8),t=X.plainNames(`# ホラー台本（読み上げ用・6000字）\n## 1. 導入（約450字）\n男1「${long}\n静かだった。」\n男1「誰かいるのか」\n店主「いないよ」\n男1「${long}」`);
  assert.equal(t,`# 語り手: 男\n# ホラー台本\n## 1. 導入\n${long}\n静かだった。\n男：「誰かいるのか」\n「いないよ」\n${long}`);
  const r=X.decide({text:t,genre:"horror"});assert.deepEqual(J(r.scenes.map(s=>s.name)),["導入"]);assert.ok(!r.plan.post_title.value.includes("台本"));
  assert.ok(!X.decide({text:"【本編】\n\n夜道を歩いていた。\n誰もいなかった。\n足音がした。",genre:"horror"}).plan.post_title.value.includes("本編"));
  assert.equal(X.analyze("【ナレーション台本】赤い箱\n\n箱があった。").title,"赤い箱");assert.equal(X.plainNames("男「一度だけ」\n夜だった。"),"男「一度だけ」\n夜だった。");
});
test("怖さの目安: 同じ話でも、終わりに種明かしが続くと点が下がる",()=>{
  const base="夜、誰もいないはずの部屋で足音がした。\n"+"廊下の扉が開いていた。\n私は2階の窓を見た。\n".repeat(8),f=e=>{const r=X.decide({text:base+e,genre:"horror"});return X.fearOf(r.a,r.flat)};
  const good=f("朝、扉は閉まっていた。\n今も、足音は続いている。"),bad=f("つまり、正体は怨念だったのだ。\n呪いの原因は儀式だった。\n".repeat(5));assert.ok(good.score-bad.score>=15,`${good.score} ${bad.score}`);
});
test("貼り付け: 「【導入】」「パート1：導入」の段の札を見出しにし、題名と取り違えない",()=>{
  const t=X.plainNames("【導入】夜の話だ。\n【日常】\n道を歩いた。\nパート3：不穏な空気\n音がした。\n4. 怪異出現（850字）\n戸が開いた。\n【まとめ（約260字）】\n誰もいない。");
  assert.equal(t,"## 導入\n夜の話だ。\n## 日常\n道を歩いた。\n## 不穏な空気\n音がした。\n## 怪異出現\n戸が開いた。\n## まとめ\n誰もいない。");
  const r=X.decide({text:t,genre:"horror"});assert.equal(X.stockHeads(r.scenes),true);assert.ok(!/導入/.test(r.plan.post_title.value));
  assert.equal(X.plainNames("【導入】夜。\n日常は続く。\nまとめると、こうだ。"),"【導入】夜。\n日常は続く。\nまとめると、こうだ。");
});
test("貼り付け: 題名の候補は1つ目を使い、読み上げない。原稿の番号とAIの分析も外す",()=>{
  const t=X.plainNames("【タイトル候補】\n\n・「帰らない客」\n・「夜の道」\n\n【本編】\n\n客が来た。\n顔は見えなかった。\n\n## 構成分析と客観的フィードバック\n視聴者が納得する。"),r=X.decide({text:t,genre:"horror"});
  assert.equal(r.a.title,"帰らない客");const read=r.a.lines.filter((l,i)=>l&&!["skip","heading"].includes(r.flat[i+1])).join("|");assert.match(read,/客が来た/);assert.ok(!/夜の道|視聴者|本編/.test(read),read);
  assert.equal(X.analyze("00099_★赤い橋\n\n橋があった。\n夜だった。\n静かだった。").title,"赤い橋");
});
test("冷め係数: ありえない場面、露骨な怖がらせ、説明が重なるほど、掛け算で下がる",()=>{
  const base="夜、誰もいないはずの部屋で足音がした。\n"+"廊下の扉が開いていたので、中をのぞいた。\n私は2階の窓を見た。\n".repeat(14),f=e=>{const r=X.decide({text:base+e+"今も、足音は続いている。",genre:"horror"});return X.fearOf(r.a,r.flat)},rate=(x,k)=>x.cools.find(c=>c.key===k).rate;
  const calm=f("");assert.equal(calm.rate,1);assert.equal(calm.score,calm.base);
  const wild=f("女の首が360度回転した。\n口が裂け、血が溢れた。\n強烈な光が部屋を包んだ。\n");assert.ok(rate(wild,"unreal")<0.8);assert.ok(wild.score<calm.score-10);
  const loud=f("怖い！恐怖だ！\n不気味で、ゾッとした……！\nまるで地獄のようだった。\n".repeat(2));assert.ok(rate(loud,"loud")<0.8);
  for(const x of [calm,wild,loud])assert.equal(x.score,Math.round(x.base*x.rate));
  assert.deepEqual(J(X.unrealIn("朝、合鍵が1本多かった。")),[]);
});
test("話のくじ: 同じ番号なら同じ結果。振れ幅の数を守り、前の作品と似た組み合わせを避ける",()=>{
  assert.deepEqual(J(X.drawTales({seed:5})),J(X.drawTales({seed:5})));
  for(const [range,lo,hi] of [["low",0,1],["mid",1,2],["high",2,3]])for(let seed=1;seed<40;seed++){const l=X.drawTales({seed,range});
    for(const x of l){const n=Object.keys(X.DRAW).filter(k=>X.DRAW[k][1].includes(x[k])).length;assert.equal(n,x.odd);assert.ok(n>=lo&&n<=hi);assert.ok(x.山場>=68&&x.山場<=82&&x.気配>=3&&x.気配<=4)}
    assert.equal(new Set(l.map(x=>x.kind)).size,5);for(let i=0;i<5;i++)for(let j=0;j<i;j++)assert.ok(X.lotSame(l[i],l[j])<=1)}
  const past=X.drawTales({seed:3}).map(x=>({text:"",memo:`お題\n\n【決めた事】\n話の型: ${x.kind}\nくじ: ${X.lotLine(x)}`}));assert.equal(X.lotOf(past[0].memo).場所,X.drawTales({seed:3})[0].場所);assert.equal(X.lotOf("くじ: a | b"),null);
  for(let seed=1;seed<20;seed++)for(const x of X.drawTales({seed,count:2,past}))for(const y of past)assert.ok(X.lotSame(x,X.lotOf(y.memo))<=2);
  const lot=X.drawTales({seed:9})[0],q=X.talePrompt({theme:X.lotTheme(lot),p:{who:"",end:"dearu",sex:"",me:""},lot,kind:lot.kind});for(const w of [`場所: ${lot.場所}`,`全体の${lot.山場}%`,"現実に起こらない事は、話全体で1つだけ"])assert.ok(q.includes(w),w);
});
test("5本まとめて作る: 語り手を重ねず、番号の付いた指示文にする",()=>{
  const l=X.drawBatch({seed:4});assert.deepEqual(J(l.map(x=>x.no)),[1,2,3,4,5]);assert.equal(new Set(l.map(x=>x.p.who)).size,5);l[1].real="蛇口が濡れている";
  const q=X.batchPrompt(l,10);for(const x of l)assert.ok(q.includes(`■ ${x.no}本目`)&&q.includes(x.p.who)&&q.includes(x.lot.場所));assert.match(q,/自然に入れる: 蛇口/);assert.ok(!X.batchPrompt(l.slice(2),10).includes("■ 1本目"));
  const f=X.batchFix([{...l[1],text:"夜だった。",todo:["短すぎる"]}],10);assert.match(f,/■ 2本目/);assert.match(f,/・短すぎる/);assert.match(f,/夜だった。/);
  assert.deepEqual(J(X.splitBatch(q)),[]);
});
test("5本まとめて作る: 返事を番号で分け、途中で切れた台本と書き直しを見分ける",()=>{
  const r=J(X.splitBatch("はい、作ります。\n**【1本目ここから】**\n【朝の道】\n歩いた。\n**【1本目ここまで】**\n\n---\n【２本目ここから】\n夜だった。\n続き\n【2本目ここから】\n夜だった。\n誰もいない。\n【2本目ここまで】\n【3本目ここから】\n途中"));
  assert.deepEqual(r.map(x=>[x.no,x.done]),[[1,true],[2,true],[3,false]]);assert.equal(r[0].text,"【朝の道】\n歩いた。\n");assert.match(r[1].text,/誰もいない/);assert.ok(!/続き/.test(r[1].text));
  assert.deepEqual(J(X.splitBatch("【1本目ここから】\n全部。\n【1本目ここまで】\n【1本目ここから】\n半分")).map(x=>[x.text.trim(),x.done]),[["全部。",true]]);
});
test("5本まとめて作る: 同じ話の書き直しは似すぎ、別の話は似ていないと見る",()=>{
  const mk=(a,b)=>Array.from({length:40},(_,i)=>`${a[i%8]}と${a[(i*3+1)%8]}${b[(i*5+(i>>3))%5]}。`).join("\n"),x=mk("古い倉庫 台車 伝票 休憩所 段ボール 検品台 作業灯 裏口".split(" "),["の音が止まった","を閉め忘れた","に札が付いていた","だけ冷えている","は昨日と逆だ"]),y=x.replace(/止まった/g,"消えていた"),z=mk("改札口 切符 時刻表 待合室 売店 跨線橋 傘立て 線路".split(" "),["へ急ぐ人がいる","を母が見ていた","が夕方に濡れた","から声がする","には誰も座らない"]);
  assert.ok(X.alike(x,y)>=X.ALIKE);assert.ok(X.alike(x,z)<X.ALIKE);assert.equal(X.alike("短い。","短い。"),0);
});
test("「#」が消えた返事: 語り手と見出しの印を付け直す。普通の短い行は見出しにしない",()=>{
  const body=k=>Array.from({length:8},(_,i)=>`${k}の棚を${i+1}つ数えて、記録の紙に丸を付けた。`).join("\n"),t="【棚の数】\n語り手: 女\n朝の倉庫\n"+body("右")+"\n昼の見回り\n"+body("左")+"\n帰りの支度\n"+body("奥"),r=X.plainNames(t),d=X.decide({text:r,genre:"horror"});
  assert.match(r,/^# 語り手: 女$/m);assert.deepEqual(r.match(/^## .+$/gm),["## 朝の倉庫","## 昼の見回り","## 帰りの支度"]);assert.equal(X.plainNames(r),r);
  assert.deepEqual(d.plan.scenes.map(x=>x.name),["朝の倉庫","昼の見回り","帰りの支度"]);
  const poem=Array.from({length:30},(_,i)=>i%3?"数えた。":"静かな朝").join("\n");assert.equal(X.plainHeads(poem),poem);
  const dash="語り手：男性\n"+body("右")+"\nその時——\n"+body("左");assert.ok(!/^## /m.test(X.plainHeads(dash)));
});
test("怖さ: 自己紹介の書き出しと、意味をまとめる文を見つける",()=>{
  const a=t=>X.analyze(t);
  assert.ok(X.selfIntro(a("# 語り手: 男\n## 朝\n私は今年で五十になります。\n倉庫で働いています。\n二十年目です。\n棚を数えた。")));assert.ok(!X.selfIntro(a("## 朝\n私は今年で五十になります。\n倉庫で働いています。\n棚の数が、昨日より1つ多かった。")));assert.ok(!X.selfIntro(a("## 朝\n棚の数が、昨日より1つ多かった。")));
  for(const t of ["これで、すべてが繋がりました。","私はようやく気づいたのです。"])assert.ok(X.SPELL.test(t),t);
  for(const t of ["棚は、また1つ増えていた。","全部で六段ある。"])assert.ok(!X.SPELL.test(t),t);
});
test("設計書を合わせる: 片方だけの変更は両方残し、両方が変えた所は知らせる",()=>{
  const v=(value,by="auto")=>({value,by}),base={version:1,scenes:[{line:1,name:"朝"},{line:5,name:"夜",image:v("IMG001")}],tags:v(["夜"]),bgm:v("BGM001"),sounds:[]},J=x=>JSON.parse(JSON.stringify(x));
  const mine=J(base),their=J(base);mine.bgm=v("BGM002","manual");their.scenes[0].image=v("IMG009");their.tags=v(["朝"]);
  let r=J(X.mergePlan(base,mine,their));assert.deepEqual(r.clash,[]);assert.equal(r.plan.bgm.value,"BGM002");assert.equal(r.plan.scenes[0].image.value,"IMG009");assert.equal(r.plan.scenes[1].image.value,"IMG001");assert.deepEqual(r.plan.tags.value,["朝"]);
  mine.scenes[0].image=v("IMG003","manual");their.bgm=v("BGM005");r=J(X.mergePlan(base,mine,their));assert.deepEqual(r.clash.sort(),["bgm","scenes"]);assert.equal(r.plan.scenes[0].image.value,"IMG003");assert.equal(r.plan.bgm.value,"BGM002");
  const m2=J(base),t2=J(base);t2.sounds=[{line:3,asset:v("SE001")}];assert.deepEqual(J(X.mergePlan(base,m2,t2)).clash,[]);assert.deepEqual(J(X.mergePlan(base,m2,t2,true)).clash,["sounds"]);
  assert.deepEqual(J(X.mergePlan(base,base,{...J(base),tags:{by:"auto",value:["夜"]}})).clash,[]);
});
test("同じ名前の関数が2つ無い(後の方が、黙って前を消すため)",()=>{
  const names=[...fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8").matchAll(/^(?:async )?function \*?([\w$]+)/gm)].map(m=>m[1]);
  assert.ok(names.length>50);assert.deepEqual(names.filter((n,i)=>names.indexOf(n)!==i),[]);
});
test("怪談の画像: 話に出てこない建物や、食べ物だけの画像を自動で入れない",()=>{
  const im=(id,name,tags)=>({id,type:"image",origin:"own",name,tags,used_in:"",commercial:"yes"}),rows=[im("IMG001","山奥の聖堂","教会;自宅;夜;怖い"),im("IMG002","寿司","寿司")],pics=t=>J(X.decide({text:t,genre:"horror",rows}).plan.scenes.map(s=>s.image?.value||""));
  assert.deepEqual(pics("## 台所\n夜、アパートの台所に立った。寿司と寿司の皿が並んでいた。\n怖い影が見えた。"),[""]);
  assert.deepEqual(pics("## 丘\n夜、聖堂の扉の前に立った。\n誰もいない。"),["IMG001"]);
  assert.equal(J(X.decide({text:Array.from({length:6},(_,i)=>`${i%2?"甲":"乙"}：寿司がおいしいですね。`).join("\n"),genre:"entertainment",rows}).plan.scenes[0].image.value),"IMG002");
});
test("つまらない所: 場所の説明の書き出し、だるい日常、自分が変だった落ちを見つける",()=>{
  assert.ok(X.placeIntro(X.analyze("## 倉庫\n倉庫は築二十年です。\n外壁は白く、棚が八段あります。\n棚を数えた。")));assert.ok(!X.placeIntro(X.analyze("## 倉庫\n棚の数が合わないはずなのに、紙には丸があった。\n倉庫は築二十年です。\n外壁は白い。")));
  for(const t of ["ずれていたのは私の方だった。","全部、夢だった。"])assert.ok(X.SELF_TWIST.test(t),t);for(const t of ["棚は私の方へ傾いていた。","夢の中で棚を見た。"])assert.ok(!X.SELF_TWIST.test(t),t);
  const odd="棚の奥で物音がした。\n誰もいない通路の札が1枚減っていた。\n".repeat(12),f=e=>{const r=X.decide({text:odd+e+"札は今も1枚足りない。",genre:"horror"});return X.fearOf(r.a,r.flat)},rate=(x,k)=>x.cools.find(c=>c.key===k).rate;
  assert.equal(rate(f(""),"dull"),1);assert.ok(!X.LIVING.test("休憩室の掃除道具入れが開いた。"));const slow=f("昼に弁当を食べた。\n夕方に洗濯をして、テレビをつけた。\n".repeat(4));assert.ok(rate(slow,"dull")<0.9);assert.ok(slow.score<f("").score);
  assert.ok(rate(f("おかしかったのは、私の方だった。\n"),"self")<0.9);
});
test("怪談の指示文: 日常で字数を埋めさせず、30秒以内におかしな事を出させる",()=>{
  const l=X.drawBatch({seed:7}),lot=l[0].lot;for(const q of [X.batchPrompt(l,10),X.talePrompt({theme:"倉庫",p:l[0].p,lot,kind:lot.kind}),X.polishPrompt({source:"棚を数えた。",p:l[0].p})]){assert.ok(!/描写を全体の6割|ずれていたのは語り手/.test(q));assert.match(q,/30秒\(150字\)までに出す/);assert.match(q,/後で意味が変わる物だけ/);assert.match(q,/前に出た何気ない物/)}
  for(let seed=1;seed<30;seed++)for(const x of X.drawTales({seed}))assert.ok(x.違和感*15<=150);
});
test("話の深み: 前提・業・着地を全部に付け、安堵と余韻を10本で半々にする",()=>{
  for(let seed=1;seed<30;seed++){let past=[];for(let k=0;k<4;k++){const l=X.drawTales({seed:seed*9+k,past});for(const x of l){assert.ok(X.PREMISE.includes(x.前提)&&X.KARMA.includes(x.業));assert.equal(X.landUsed("深み: "+X.deepLine(x)),x.着地)}
      assert.equal(new Set(l.map(x=>x.業)).size,5);assert.equal(new Set(l.map(x=>x.前提)).size,5);past=[...past,...l.map(x=>({text:"",memo:`話の型: ${x.kind}\n深み: ${X.deepLine(x)}`}))];if(k%2)assert.equal(past.filter(x=>X.landUsed(x.memo)==="余韻").length,past.length*0.5)}}
  const b=X.drawBatch({seed:3}),q=X.batchPrompt(b,10);for(const x of b)assert.ok(q.includes(x.lot.業)&&q.includes(x.lot.前提));assert.match(q,/人の業: 誰かが、/);assert.match(q,/着地: 後半で/);assert.match(q,/着地: 人が何をしたかは、手がかりだけ/);
  const old=b.map(x=>{const {前提,業,着地,...lot}=x.lot;return{...x,lot}});assert.ok(!/undefined/.test(X.batchPrompt(old,10)));assert.equal(X.deepLine(old[0].lot),"");
  assert.match(X.talePrompt({theme:"倉庫",p:b[0].p}),/着地: 後半で/);assert.match(X.polishPrompt({source:"棚。",p:b[0].p}),/人の業を1つ入れる/);assert.ok(!/人の業/.test(X.polishPrompt({source:"棚。",p:b[0].p,scare:false})));
});
test("異変の見つけ方: 「なぜか」と書かず、事実だけで書いた異変も数える",()=>{
  const f=t=>{const r=X.decide({text:t+"\n"+"棚を見て、札を1枚ずつ確かめた。\n".repeat(20),genre:"horror"});return X.fearOf(r.a,r.flat).parts.find(x=>x.key==="open").got};
  for(const t of ["倉庫の札が、昨日より増えていた。","棚の奥から、乾いた音が聞こえた。","いつもなら閉まっている戸だ。"])assert.equal(f(t),20,t);assert.equal(f("倉庫に着いて、上着を脱いだ。"),0);
});
test("画面の版: version.txt が、index.html の中の版と同じ",()=>{
  const at=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");assert.equal(at("index.html").match(/const BUILD="([0-9a-f]{12})"/)[1],at("version.txt").trim());
});
test("設計の書き写し: 前提や業の文を写した所だけを見つける",()=>{
  const lot={kind:"先回り",前提:"数えれば、数は合う",業:"最後の頼みを、後回しにした",着地:"安堵"};
  assert.equal(X.leaksOf("棚を見た。\n数えれば数は合うものだと思っていた。\n最後の頼みを後回しにしたのは兄だった。",lot).length,2);
  assert.deepEqual(J(X.leaksOf("札を3回数えた。\n兄は電話に出なかった。\n棚の数が合わない。",lot)),[]);assert.deepEqual(J(X.leaksOf("数えれば、数は合う。",{...lot,着地:undefined})),[]);
  const q=X.batchPrompt(X.drawBatch({seed:5}),10);assert.match(q,/作者だけの覚え書き/);assert.match(q,/場面は5つだけにし、1場面を700字くらいにする/);
});
test("具体的すぎる話: 細かい数字が多いと下がり、昔の話には、うろ覚えの話し方を頼む",()=>{
  const f=t=>{const r=X.decide({text:"棚の奥から音がした。\n"+t.repeat(15)+"今も、音は続いている。",genre:"horror"});return X.fearOf(r.a,r.flat).cools.find(x=>x.key==="exact").rate};
  assert.equal(f("夜中に、倉庫で札を何枚か見た。\n誰もいなかったと思う。\n"),1);assert.ok(f("22時15分、倉庫の3番で札を12枚見た。\n誰もいなかった。\n")<0.8);
  let old=0,n=0;for(let seed=1;seed<80;seed++)for(const x of X.drawTales({seed})){n++;if(x.時期==="昔")old++}assert.ok(old/n>0.6&&old/n<0.8,String(old/n));
  const q=X.batchPrompt(X.drawBatch({seed:5}),10);assert.match(q,/いつの話か: 昔の話として/);assert.match(q,/全体で5つまで/);assert.ok(!/日誌、メモ|細かい事実を足す/.test(q));assert.ok("確か、夏だったと思う。".match(X.RECALL).length>1);
});
test("物の異変ばかりの話: 点が下がり、人の気配が中心なら下がらない。くじにも出さない",()=>{
  const f=t=>{const r=X.decide({text:"棚の奥から音がした。\n"+t.repeat(15)+"今も、よく分からない。",genre:"horror"});return X.fearOf(r.a,r.flat).cools.find(x=>x.key==="thing")};
  const bad=f("箱が元の所に戻っていた。\n床が少し濡れていた。\n");assert.ok(bad.rate<0.8&&bad.weak,String(bad.rate));assert.equal(f("箱が元の所に戻っていた。\n廊下で足音がした。\n知らない女がこちらを見ていた。\n").rate,1);
  assert.ok(!/貸し倉庫|釣り堀|コインランドリー|元の場所に戻/.test(JSON.stringify(X.DRAW)));assert.match(X.batchPrompt(X.drawBatch({seed:5}),10),/怖さの中心は、人にする/);
});
test("景色を並べた断片の話: 物の多さ、今の事のような文、ぶつ切り、「確か」のくり返しで下がる",()=>{
  const c=t=>{const r=X.decide({text:"棚の奥から音がした。\n"+t+"今も、音は続いている。",genre:"horror"});return Object.fromEntries(X.fearOf(r.a,r.flat).cools.map(x=>[x.key,x.rate]))};
  const things=["長靴","灯籠","湯呑み","箱","時計","看板","帳簿","傘","人形","椅子","タオル","水筒","箒","ラジオ","財布","名札","灰皿","鞄","電球","襖"],bad=c(things.map(w=>`確か、${w}がある。\n隅で揺れている。\n`).join("")),good=c("夜中に足音がしたので、廊下へ出てみた。\n知らない女が立っていたけど、何も言わなかったと思う。\n".repeat(18));
  for(const k of ["clutter","now","vague","chop"]){assert.ok(bad[k]<0.9,`${k} ${bad[k]}`);assert.equal(good[k],1,k)}
  const lot={着地:"安堵",前提:"親切は、良い事になって返ってくる",業:"皆のためと言って、断れない一人に押しつけた",kind:"先回り"};
  assert.equal(X.leaksOf("1つ目の気配は、階段の下だった。",lot).length,1);assert.equal(X.leaksOf("皆のためと言って、荷を運んだ。\n断れない人だった。",lot).length,1);assert.equal(X.leaksOf("2つ目の角を曲がった。\n兄は黙って荷を運んだ。",lot).length,0);
});
test("怪談の画像: 別の物が出やすい1語だけでは探さず、画像の無い場面を残さない",()=>{
  const body=w=>Array.from({length:8},()=>`夜、${w}の前で足音がした。`).join("\n"),text=`## 一\n${body("鍵")}\n## 二\n${body("廊下")}\n## 三\n${body("鍵")}`,r=X.decide({text,genre:"horror"}),d=X.stockWords([]),q=J(X.stockQueries(r.a,r.scenes,d,false,true));
  assert.ok(q.every(x=>x.words.length),JSON.stringify(q));assert.match(q[0].words[0],/^old key/);assert.match(q[1].words[0],/^old hallway/);assert.ok(!q.some(x=>x.words.includes("key")||x.words.includes("corridor")));
  assert.match(X.stockQueries(r.a,r.scenes,X.stockWords([{ja:"鍵",en:"iron key"}]),false,true)[0].words[0],/^iron key/);
});
// 決まりが増えすぎると、Geminiはどれも守らなくなる。足す時は、ほかを減らすか、採点の方で見つける
test("指示文の長さ: 台本を除いて、字数と決まりの数に上限がある",()=>{
  const taste=Array.from({length:30},()=>"冷めた所".repeat(40)),todo=Array.from({length:X.FIX_MAX},()=>"直す所".repeat(20)),size=(n,q,max,rules)=>{const k=(q.match(/^・/gm)||[]).length;assert.ok(q.length<=max,`${n}: ${q.length}字`);assert.ok(k<=rules,`${n}: 決まり${k}個`)};
  for(let seed=1;seed<=40;seed++){const [x]=X.drawBatch({seed,count:1}),p=x.p,lot=x.lot;
    size("作る",X.batchPrompt([x],10),1750,31);size("作る(覚えた指摘あり)",X.batchPrompt([x],10,taste),2200,36);size("直す",X.batchFix([{...x,text:"",todo}],10),1200,20);size("読む",X.readPrompt({...x,text:""},taste),1750,29);
    size("1本ずつ作る",X.talePrompt({theme:"",p,lot,kind:lot.kind}),2200,40);size("磨く",X.polishPrompt({source:"",p}),1700,24);size("作る(指摘と良い所あり)",X.batchPrompt([x],10,taste,taste),2450,40)}
});
test("1本だけ作る: 1本分の指示文、読む役の指示文、指摘の読み取り",()=>{
  const [x]=X.drawBatch({seed:5,count:1}),many=Array.from({length:20},(_,i)=>`指摘その${i+1}番`),q=X.batchPrompt([x],10,many),c=X.readPrompt({...x,text:"傘が濡れていた。"},many);
  assert.match(q,/台本を、1本だけ作ってください/);assert.match(q,/■ 今回の話/);assert.ok(!/◯|2本目|台本どうし|どの台本も/.test(q));assert.ok(q.includes(X.TALE_FEAR[0]));assert.ok(!X.batchPrompt([x],10).includes("聞く人が冷めた所"));
  for(const w of [...X.LOOK,x.lot.前提,x.lot.業,"傘が濡れていた。"])assert.ok(c.includes(w),w);for(const [t,a,z] of [[q,16,15],[c,11,10]]){assert.ok(t.includes("指摘その20番")&&t.includes(`指摘その${a}番`));assert.ok(!t.includes(`指摘その${z}番`))}assert.ok(!/undefined/.test(X.readPrompt({text:"夜。",lot:{kind:"先回り"}})));
  assert.deepEqual(J(X.readNotes("はい。\n【指摘ここから】\n1. 「傘」と「靴」\n→食い違う\n・「夜」\n→ 朝だった\n【指摘ここまで】\n以上→です")),["「傘」と「靴」 →食い違う","「夜」 → 朝だった"]);
  assert.deepEqual(J(X.readNotes("指摘なし")),[]);assert.equal(X.readNotes("良い話でした。"),null);assert.match(X.tastePrompt(many),/指摘その1番/);
});
test("直した後に残った指摘: 写した文がそのままなら残し、どちらかが変われば直った事にする",()=>{
  const notes=["「座布団が少しずれていた」 →よくある事","「初めて来た旅館だった」と「去年も同じ部屋に泊まった」 →食い違う","女将が電話に出る所 →おかしい","「靴」 →短すぎて確かめられない"];
  assert.deepEqual(J(X.unfixedNotes(notes,"座布団が少し\nずれていた。初めて来た旅館だった。靴。")),[notes[0]]);
  assert.deepEqual(J(X.unfixedNotes(notes,"初めて来た旅館だった。去年も同じ部屋に泊まった。")),[notes[1]]);
});
test("空いている所にだけ素材を入れ、足りない物を挙げる",()=>{
  const img={...ok,type:"image",id:"IMG001",tags:"旅館;怖い",name:"旅館の部屋"},text="## 冒頭\n旅館に着いた。\nコンコンと、戸を叩く音が聞こえた。\n## 学校\n学校の廊下を歩いた。\n",base=X.decide({text,genre:"horror",rows:[]}).plan;
  const none=X.fillPlan({plan:base,text,rows:[],genre:"horror"});
  assert.equal(none.filled,0);assert.equal(none.gaps.images.length,2);assert.equal(none.gaps.sounds.length,1);assert.ok(none.gaps.music.length>=1);
  const got=X.fillPlan({plan:base,text,rows:[img],genre:"horror"});
  assert.equal(got.plan.scenes[0].image.value,"IMG001");assert.equal(got.plan.scenes[1].image,undefined,"別の場所は、旅館の画像で埋めない");assert.equal(got.filled,1);assert.equal(got.gaps.images.length,1);assert.equal(base.scenes[0].image,undefined,"元の設計書は変えない");
  const mine={...base,scenes:[{...base.scenes[0],image:{value:"IMG009",by:"manual"}},base.scenes[1]]};
  assert.equal(X.fillPlan({plan:mine,text,rows:[img,{...img,id:"IMG009",name:"別",tags:"海"}],genre:"horror"}).plan.scenes[0].image.value,"IMG009");
});
test("不自然な会話と、考えすぎ: 食い違うセリフと夫婦の呼び方を見つけ、いちいち打ち消す話は下がる",()=>{
  assert.equal(X.oddTalk("叔父が、横から口を出した。\n男：「叔母さんは何も知らない」\n女：「昨日も会ったのに、久しぶりねえ」").length,2);
  assert.deepEqual(J(X.oddTalk("叔父が、横から口を出した。\n男：「お前は黙ってろ」\n私は叔母に聞いた。\n女：「叔父さんに聞いてごらん」\n女：「あら、久しぶりねえ」")),[]);
  const f=t=>{const r=X.decide({text:"棚の奥から音がした。\n"+t.repeat(12)+"今も、よく分からない。",genre:"horror"});return X.fearOf(r.a,r.flat).cools};
  const bad=f("私は、廊下で足音を聞いた。\n私は、誰かが来たのだと思った。\n"),good=f("廊下で足音を聞いた。\n戸の前で、それは止まった。\n");
  for(const k of ["deny","subj"]){assert.ok(bad.find(x=>x.key===k).weak,k);assert.equal(good.find(x=>x.key===k).rate,1)}
});
test("セリフの名前を声の印に直し、題名の印を外す。掛け合いの台本は触らない",()=>{
  const t=X.plainNames("【題名】裏口の傘\n語り手: 男\n夜だった。\n女将：「いらっしゃい」\n俺：「一人です」\n叔父さん：「早いな」\n運転手：「どうも」\n時刻：夜中");
  assert.match(t,/^【裏口の傘】\n# 語り手: 男\n/);for(const w of ["女：「いらっしゃい」","語り：「一人です」","男：「早いな」","運転手：「どうも」","時刻：夜中"])assert.ok(t.includes(w),w);
  assert.deepEqual(J(X.oddNames(t)),["運転手"]);assert.equal(X.plainRoles("母：「おはよう」\n父：「おう」"),"母：「おはよう」\n父：「おう」");
  const r=X.decide({text:t,genre:"horror"}),v=Object.values(r.plan.voices).map(x=>x.value);assert.deepEqual(J(v),["女","語り","男"]);
});
test("昔の事情の説明を見つけ、人の指摘は理由と組にする",()=>{
  assert.equal(X.toldPast("男：「昔、ここに住んでいた人がいてね」\n男：「もう亡くなったけど」\n女：「昔から静かな所よ」\n昔、祖母が住んでいた。").length,2);
  assert.deepEqual(J(X.notesOf("傘を返す所\n→自分の傘だろ\n\n笑う理由は？")),["傘を返す所 →自分の傘だろ","笑う理由は？"]);
});
test("予備のAIにも、守ることが出る。確認日は自動で入れない",()=>{
  assert.match(X.siteRules("Microsoft Image Creator",[]),/透かしを、消したり隠したりしない/);
  assert.equal(X.siteRules("Gemini",[]),X.GEMINI.rules);assert.equal(X.siteRules("ほかのサイト",[]),"");
});
test("無料画像: 場面に少し出るだけの物では探さず、中心の物の別の写真を探す",()=>{
  const t="## 一\n階段を上がる。階段は長い。\n## 二\n階段を下りる。階段で止まる。階段が鳴る。階段の下で時計を見た。\n",r=X.decide({text:t,genre:"horror"}),q=X.stockQueries(r.a,r.scenes,X.stockWords([]),false,true);
  assert.deepEqual(J(q.map(x=>x.tags[0])),["階段","階段"]);
});
test("怪談では、時間だけが合う画像を自動で入れない",()=>{
  const row={id:"IMG001",type:"image",file:"image/IMG001.jpg",name:"路地",tags:"路地;夕方",origin:"own",commercial:"yes",used_in:""},t="## 一\n夕方に写真を見た。夕方は静かだった。\n## 二\n夕方の廊下を歩いた。\n",img=r=>X.decide({text:t,rows:[r],genre:"horror"}).plan.scenes.map(s=>s.image?.value||"");
  assert.deepEqual(J(img(row)),["",""]);assert.equal(img({...row,tags:"廊下;夕方"})[1],"IMG001");
});
test("怪談の朗読: 合う画像の無い場面は、前の場面の画像を続ける",()=>{
  const row={id:"IMG001",type:"image",file:"image/IMG001.jpg",name:"廊下",tags:"廊下",origin:"own",commercial:"yes",used_in:""},t="## 一\n静かだった。\n## 二\n廊下を歩いた。廊下は長い。\n## 三\n誰もいなかった。\n",r=X.decide({text:t,rows:[row],genre:"horror"}).plan;
  assert.deepEqual(J(r.scenes.map(s=>s.image?.value)),["IMG001","IMG001","IMG001"]);
  const bare={...r,scenes:r.scenes.map(({line,name})=>({line,name}))},got=X.fillPlan({plan:bare,text:t,rows:[row],genre:"horror"});
  assert.deepEqual(J(got.plan.scenes.map(s=>s.image?.value)),["IMG001","IMG001","IMG001"]);assert.equal(got.gaps.images.length,0);assert.equal(X.fillPlan({plan:bare,text:t,rows:[],genre:"horror"}).gaps.images.length,1);
});
test("怪談の朗読: BGMが恐怖になる所だけ画像を替え、終わったら戻す",()=>{
  const img=(id,tags)=>({id,type:"image",file:`image/${id}.jpg`,name:tags,tags,origin:"own",commercial:"yes",used_in:""}),calm="友人と廊下を歩いた。晴れて穏やかで、楽しい休日だった。",fear="悲鳴が聞こえた。震えて動けない。恐怖で逃げた。追って来た影に襲われた。",after="後日、静寂が戻った。それ以来、廊下には行かない。供養も終わった。",text=["## 一",calm,calm,calm,calm,"## 二",calm,calm,fear,fear,fear,fear,"## 三",after,after,after].join("\n");
  const of=rows=>X.decide({text,rows,genre:"horror"}),r=of([img("IMG001","廊下"),img("IMG002","廊下;怖い")]),got=r.plan.scenes.map(s=>s.image?.value),at=r.plan.scenes.findIndex(s=>s.image.value!==got[0]);
  assert.equal(r.plan.scenes[at].line,9);assert.equal(got.filter(x=>x!==got[0]).length,1);assert.equal(got.at(-1),got[0]);assert.deepEqual(J(r.asks),[1,9]);
  const one=of([img("IMG001","廊下")]);assert.ok(one.plan.scenes.every(s=>s.image.value==="IMG001"));assert.deepEqual(J(one.generic),[one.scenes.find(s=>s.line===9).name]);
  const gap=X.fillPlan({plan:one.plan,text,rows:[img("IMG001","廊下")],genre:"horror"});assert.deepEqual(J(gap.gaps.images.map(x=>x.line)),[9]);
  const later=X.fillPlan({plan:one.plan,text,rows:[img("IMG001","廊下"),img("IMG002","廊下;怖い")],genre:"horror"});assert.equal(later.gaps.images.length,0);assert.equal(later.plan.scenes.find(s=>s.line===9).image.value,"IMG002");assert.equal(later.filled,1);
});
test("プレビューの声: 文・声・速さ・読み方が同じ文だけに当て、変わった文は入れ直しにする",()=>{
  const made={readings:{"社":"ヤシロ"},clips:[{text:"夜だった。",role:"語り(男)",voice:"甲",rate:.9,at:1,sec:2},{text:"はい。",role:"男のセリフ",voice:"乙",rate:.9,at:4,sec:1},{text:"はい。",role:"男のセリフ",voice:"乙",rate:.9,at:6,sec:1},{text:"社へ行く。",role:"語り(男)",voice:"甲",rate:.9,at:8,sec:2}]};
  const plan={form:"narration",narrator:{value:"男"}},c=(text,voice="語り")=>({text,voice}),cast={"語り(男)":{voice:"甲"},"男のセリフ":{voice:"乙"}},f=(list,more={})=>J(X.heardOf(made,list,plan,{voiceOf:n=>cast[n],rate:.9,readings:[{word:"社",reading:"やしろ"}],...more})).map(x=>x&&x.a);
  assert.deepEqual(f([c("夜だった。"),c("はい。","男"),c("はい。","男"),c("社へ行く。")]),[1,4,6,8]);
  assert.deepEqual(f([c("夜でした。"),c("はい。"),c("夜だった。")]),[null,null,1]);
  assert.deepEqual(f([c("夜だった。"),c("社へ行く。")],{readings:[{word:"社",reading:"しゃ"}]}),[1,null]);
  assert.deepEqual(f([c("夜だった。")],{rate:1}),[null]);assert.deepEqual(f([c("夜だった。")],{voiceOf:()=>({voice:"丙"})}),[null]);assert.deepEqual(J(X.heardOf(null,[c("夜だった。")],plan)),[null]);
});
test("プレビューの曲: わざと無音の間は鳴らず、山場へ向けて大きくなり、曲は重ねて替わる",()=>{
  const m=[{id:"A",mood:"calm",start:0,end:100},{id:"",mood:"hush",start:100,end:110},{id:"B",mood:"uneasy",start:110,end:300},{id:"",mood:"hush",start:300,end:310},{id:"C",mood:"fear",start:310,end:400},{id:"A",mood:"after",start:400,end:500}],at=(k,t)=>X.songLevel(m,k,t,500);
  for(const t of [100,105,109.9])assert.equal(Math.max(...m.map((_,k)=>at(k,t))),0);
  assert.ok(at(0,50)<at(2,200)&&at(2,200)<at(2,290)&&at(2,290)<=at(4,350));assert.ok(at(5,450)<at(4,350));assert.ok(at(4,401)>0&&at(5,401)>0);assert.ok(at(5,499.9)<.1);
});
test("声の調子: 違えば声を入れ直す。テーマの、ほかの行は変えない",()=>{
  const made={clips:[{text:"夜だった。",role:"",voice:"",rate:.9,at:0,sec:1}]},plan={form:"narration"},f=x=>!!X.heardOf(made,[{text:"夜だった。",voice:"語り"}],plan,{rate:.9,...x})[0];
  assert.equal(f({}),true);assert.equal(f({pitch:-.05}),false);assert.equal(f({into:.6}),false);assert.equal(f({voiceOf:()=>({voice:"",style:"ささやき"})}),false);
  const text='{\n  "voice_rate": 0.9,\n  "tint": [0.92, 1.0]\n}\n';
  for(const t of X.VOICE_TONES){const a=X.withTone(text,t),b=X.withTone(a,t);assert.equal(a,b);assert.equal(X.toneName(JSON.parse(a)),t.name);assert.match(a,/"tint": \[0\.92, 1\.0\]/)}
  assert.equal(X.toneName({voice_rate:.77}),"自分で調整");
});

const NIGHT=["【怪談】夜の店","私は店を閉めた。","母が笑った。","母の古い時計が鳴った。",...Array.from({length:20},(_,i)=>`${i}番目の棚を拭いた。`),"突然、後ろで足音が聞こえた。","棚に、時計は無かった。"].join("\n");
test("アバン: 題名の前に流れ、本編と曲は題名の後から始まる",()=>{
  const r=X.decide({text:NIGHT}),base=X.timelineOf(r.a.lines,r.plan),plan={...r.plan,avant:[{text:"母が笑った。",line:3},{text:"時計は無かった。",rest:"long",look:"dark",se:"SE1"}],music:[{line:2,asset:{value:"B1",by:"auto"}}]},f=X.timelineOf(r.a.lines,plan);
  assert.equal(base.head,2);assert.equal(base.avant.length,0);assert.equal(base.scenes[0].start,0);assert.equal(f.avant.length,2);assert.equal(f.avant[0].shown,X.AVANT.first);assert.equal(f.avant[1].start,f.avant[0].end);
  assert.ok(Math.abs(f.titleAt-f.avant[1].end-1.3)<1e-9);assert.ok(Math.abs(f.head-f.titleAt-5.3)<1e-9);assert.equal(f.clips[0].start,f.head);assert.equal(f.scenes[0].start,f.head);assert.equal(f.music[0].start,f.head);assert.equal(f.sounds[0].id,"SE1");
  assert.ok(Math.abs((f.total-base.total)-(f.head-2))<1e-6);
  const again=X.decide({text:NIGHT,old:plan});assert.deepEqual(J(again.plan.avant),J(plan.avant));assert.equal(X.sameCore(X.planCore(r.plan),X.planCore(plan)),false);
  const moved=X.moveManual(NIGHT,NIGHT.replace("母が笑った。","新しい文。\n母が笑った。"),plan);assert.equal(moved.avant[0].line,4);assert.equal(moved.avant[1].text,"時計は無かった。");
  assert.deepEqual(J(X.dropAsset(plan,"SE1").avant[1]),{text:"時計は無かった。",rest:"long",look:"dark"});
});
test("アバンの題名: 長ければ行を分け、画面に収める",()=>{
  for(const t of ["夜","湯気の立つ時間","とても長い題名を付けた時でも、画面からはみ出さないこと"]){const [rows,size]=X.titleRows(t);assert.equal(rows.join(""),t);assert.ok(Math.max(...rows.map(r=>r.length))*size<=1120)}
});
test("マップ: 自動の下書きと、Geminiの返事の読み取り",()=>{
  const r=X.decide({text:NIGHT}),m=X.mapAuto(r.a,r.flat,r.scenes);assert.deepEqual(J(m.people.map(p=>p.name)),["語り手","母"]);assert.ok(m.fears.some(f=>f.line===25),JSON.stringify(m.fears));assert.ok(m.seeds.some(s=>s.from===4&&s.to===26),JSON.stringify(m.seeds));
  const ask=X.mapPrompt(r.a,r.flat,{scenes:r.scenes,images:[{id:"IMG1",name:"店",tags:"店;夜"}]});assert.match(ask,/3: 母が笑った。/);assert.match(ask,/IMG1: 店 \/ 店、夜/);assert.doesNotMatch(X.mapPrompt(r.a,r.flat),/【画像】/);
  const got=X.readMap("はい。\n**【人物】** 語り手｜店主\n【関係】語り手｜母｜親子\n- 【流れ】２｜閉店\n【伏線】4｜26｜時計\n【伏線】3｜なし｜母の笑い\n【恐怖】25｜5｜足音\n【恐怖】999｜5｜無い行\n【画像】2｜IMG1｜old shop night!\n【画像】25｜なし｜dark shelf",r.a.lines.length),x=got.map;
  assert.ok(got.ok);assert.equal(got.bad,1);assert.deepEqual(J(x.people.map(p=>p.name)),["語り手","母"]);assert.equal(x.beats[0].line,2);assert.deepEqual(J(x.seeds.map(s=>s.to)),[0,26]);assert.deepEqual(J(x.pics),[{line:2,id:"IMG1",words:"old shop night"},{line:25,id:"",words:"dark shelf"}]);assert.equal(X.readMap("分かりません",9).ok,false);
  const f=X.timelineOf(r.a.lines,r.plan),s=X.mapSheet(x,f.clips,f.end);assert.ok(Math.max(...s.curve)<=1);assert.equal(s.rows.filter(y=>y.kind==="back").length,1);assert.ok(s.rows.every((y,i)=>!i||y.at>=s.rows[i-1].at));
});
test("Geminiが選んだ画像: 人が選んだ場面は変えず、無い画像は入れない",()=>{
  const plan={scenes:[{line:1,name:"a",image:{value:"I9",by:"auto"}},{line:5,name:"b",image:{value:"I8",by:"manual"}},{line:9,name:"c"}]},p=X.placePics(plan,[{line:1,id:"IMG1",words:""},{line:5,id:"IMG1",words:""},{line:9,id:"IMG7",words:"old inn"}],[{id:"IMG1"}]);
  assert.deepEqual(J(p.plan.scenes.map(s=>s.image?.value||"")),["IMG1","I8",""]);assert.deepEqual([p.set,p.kept,p.none],[1,1,1]);
  assert.deepEqual(J(X.askWords([{words:["inn","house"],tags:["宿"]},{words:[],tags:[]}],[{line:9},{line:12}],[{line:9,id:"",words:"old inn"}])),[{words:["old inn","inn"],tags:["宿"]},{words:[],tags:[]}]);
});
test("磨く: 昔の形、語り手のセリフ、指摘の行、本当に直す行だけを挙げる",()=>{
  for(const [a,b] of [["音がする。","音がした。"],["戸が開いている。","戸が開いていた。"],["古い物だ。","古い物だった。"],["誰もいない。","誰もいなかった。"],["匂いが強い。","匂いが強かった。"],["箱がある。","箱があった。"],["手紙と書いてある。","手紙と書いてあった。"],["声が聞こえる。","声が聞こえた。"],["消えていく。","消えていった。"],["茶を飲んだ。",null],["誰がいるのか。",null],["「来ない」",null]])assert.equal(X.pastLine(a),b,a);
  const t=["男：「どこへ行った」","俺が聞くと、女は黙った。","男：「客か」","戸を開けて、男が言った。","男：「布だ」","俺は答えず、箱を閉めた。"];assert.deepEqual([...X.ownTalk(t)].map(x=>x.n),[1]);
  const n=X.noteSpots("## 朝\n戸が鳴った。\n女：「来ないで」",["「来ないで」 →急すぎる","「無い文です」 →合わない"]);assert.equal(n[0].n,3);assert.equal(n[0].why,"急すぎる");assert.equal(n[1].n,0);
  assert.equal(X.meFor({...X.personaOf(...(r=>[r.a,r.flat])(X.decide({text:"俺は歩いた。\n俺は止まった。",genre:"horror"}))),sex:""}),"俺"); // 何も決めていない時は、今の台本のまま
  const text="俺は廊下を歩いた。\n隅に、古い灯籠がある。\n女は鍵を俺に渡した。\n"+Array.from({length:14},(_,i)=>`棚の上に、${["皿","鏡","傘","瓶","人形","時計","財布","写真","封筒","箒","椅子","机","電話","鞄"][i]}が並ぶ。\n静かな夜だったので、しばらく待ってから戻った。`).join("\n"),r=X.decide({text,genre:"horror"}),f=X.fearOf(r.a,r.flat),s=X.polishSpots(text,f,r.a,r.flat),c=s.find(x=>x.key==="clutter");
  assert.ok(c);assert.ok(c.lines.length>=14);assert.ok(!c.lines.some(l=>l.text.includes("鍵を俺")));const g=[...s].map(x=>x.gain);assert.deepEqual(g,[...g].sort((a,b)=>b-a));assert.ok(g[0]>0);
});

test("マップから分かる事: 怖い所の空き、山場の位置、回収していない伏線",()=>{
  const fear=(at,level)=>({kind:"fear",at,level,text:"x"}),seed=open=>({kind:"seed",at:5,open,text:"箱の鍵"}),by=(rows,total)=>Object.fromEntries(X.mapTips({rows,total}).map(x=>[x.key,x]));
  const a=by([fear(2,2),fear(600,3),fear(1000,5),seed(true)],1100);
  assert.equal(a.gap.ok,false);assert.match(a.gap.text,/0:02から10:00まで、約10分/);assert.equal(a.peak.ok,true);assert.equal(a.seed.ok,false);assert.match(a.seed.text,/箱の鍵/);
  const b=by([fear(60,5),fear(150,2),fear(240,2),seed(false)],300);
  assert.equal(b.gap.ok,true);assert.equal(b.peak.ok,false);assert.equal(b.seed.ok,true);assert.equal(X.mapTips({rows:[],total:10}).length,0);
  // 終わりで急に出る人と、磨く画面へ渡す指摘
  const lines=["箱があった。","坂を上った。","水を飲んだ。","隣の老人の靴だった。"],clips=lines.map((_,i)=>({line:i+1,start:i*100})),c=X.mapTips({rows:[{...fear(0,1),line:1},{...fear(390,5),line:4}],total:400,people:[{name:"語り手"},{name:"隣の老人"}]},lines,clips),late=c.find(x=>x.key==="late"),gap=c.find(x=>x.key==="gap");
  assert.match(late.note,/^「隣の老人の靴だった。」→ /);assert.match(gap.note,/^「水を飲んだ。」→ /);assert.equal(X.noteSpots(lines.join("\n"),[late.note])[0].n,4);
});

test("1往復で原稿: 下書き、読み直し、清書を1回で頼み、清書だけを取り出す",()=>{
  const [x]=X.drawBatch({seed:5,count:1}),q=X.batchPrompt([x],10),two=X.batchPrompt(X.drawBatch({seed:5,count:2}),10);
  for(const w of ["【下書き】","【読み直し】","清書"])assert.ok(q.includes(w)&&!two.includes(w),w);assert.ok(!q.includes("返事は、台本だけ"));
  const reply=`【下書き】\n【題】\n${"下書きの文。\n".repeat(90)}【読み直し】\n1. 急に出る人\n【1本目ここから】\n【題】\n清書の文。\n【1本目ここまで】`;
  assert.deepEqual(J(X.splitBatch(reply)).map(y=>[y.text.trim(),y.done]),[["【題】\n清書の文。",true]]);
  assert.deepEqual(J(X.finalTale("【下書き】\n古い文。\n**【読み直し】**\n1. 変\n**【清書】**\n【題】\n新しい文。\n【清書ここまで】\n以上です")),{text:"【題】\n新しい文。",cut:false});
  assert.equal(X.finalTale("【下書き】\n古い文。\n【読み直し】\n1. 変").cut,true);assert.deepEqual(J(X.finalTale("【題】\n清書した紙を見た。")),{text:"【題】\n清書した紙を見た。",cut:false});
});
test("返事の仕上げ: 決まった形だけを直し、山場とセリフは変えない",()=>{
  const p={end:"dearu",who:"",sex:"",me:"俺"},body=Array.from({length:20},(_,i)=>i===1?"男：「誰かいるのか」":i===2?"俺が聞くと、女は黙った。":"廊下が濡れている。"),r=X.finishTale(["【題】","# 語り手: 男","## 朝",...body].join("\n"),p,true),l=r.text.split("\n");
  assert.deepEqual(l.slice(0,3),["【題】","# 語り手: 男","## 朝"]);assert.equal(l[4],"語り：「誰かいるのか」");assert.equal(l[3],"廊下が濡れていた。");assert.equal(l[18],"廊下が濡れている。");assert.equal(r.did.length,2);
  const q=X.finishTale("私は見ました。\n女：「私は見ました」",p);assert.equal(q.text,"俺は見た。\n女：「私は見ました」");
});

test("アバンの案と赤い字幕: 食い違うやり取りを選び、結末は使わない。人が決めた物は変えない",()=>{
  const talk=["男：「先週、この店で傘を買った」","女：「この店は、十年前から誰もいないよ」","その返事に、背筋が凍った。"],plain=i=>`道を${"右左前後"[i%4]}へ歩いて、坂の下の店まで荷物を運んだ。`,text=["【題】","# 語り手: 男","## 朝",...Array.from({length:20},(_,i)=>plain(i)),...talk,...Array.from({length:20},(_,i)=>plain(i)),"女：「奥の棚には、何も無いよ」"].join("\n"),r=X.decide({text,genre:"horror"}),f=X.timelineOf(r.a.lines,r.plan),ideas=J(X.avantIdeas(f.clips,f.end,{scenes:r.scenes}));
  assert.ok(ideas.length>=1);assert.match(ideas[0].items.map(x=>x.text).join(""),/十年前から誰もいないよ/);assert.ok(ideas[0].sec>=4.5&&ideas[0].sec<=10.5);assert.ok(!JSON.stringify(ideas).includes("奥の棚には"));assert.equal(ideas[0].items.find(x=>/十年前/.test(x.text)).voice,"女");
  const red=J(r.plan.reds);assert.equal(red.by,"auto");assert.ok(red.value.includes(25));assert.ok(red.value.length<=X.RED_MAX);assert.equal(f.clips.find(c=>c.line===25).red,true);assert.equal(f.clips.find(c=>c.line===5).red,false);
  const mine=X.decide({text,genre:"horror",old:{reds:{value:[5],by:"manual"}}});assert.deepEqual(J(mine.plan.reds.value),[5]);assert.deepEqual(J(X.moveManual(text,text.replace("## 朝\n","## 朝\n新しい文だった。\n"),mine.plan).reds.value),[6]);
  const m=X.readMap("【アバン】24｜26｜店が閉まっていた\n【恐怖】25｜5｜いない",60);assert.deepEqual(J(m.map.hooks),[{from:24,to:26,text:"店が閉まっていた"}]);assert.equal(J(X.avantIdeas(f.clips,f.end,{map:m.map}))[0].why,"店が閉まっていた");assert.match(X.mapPrompt(r.a,r.flat),/【アバン】/);
});

test("朗読の間: 前後の文に合わせる(auto-monetize-system の tests/test_gap.py と同じ表)",()=>{
  const c=(text,line,voice="",more={})=>({text,line,voice,hit:false,...more}),ask=c("「誰だ」",1,"男"),reply=c("「私よ」",2,"女"),said=c("そう言って、女は笑った。",3),walk=c("坂の下の店まで、荷物を運んで帰った。",4);
  for(const [want,...x] of [[0.5,ask,reply],[0.4,reply,said],[0.7,reply,walk],[0.6,walk,ask],[0.8,walk,said],[0.9,walk],[1.6,walk,said,true],[1.3,walk,said,false,[4]],[1.25,walk,said,false,[3]],[0.35,walk,c("突然、音がした。",5)],[2.1,c("終わった。",6,"",{pause:true}),walk]])assert.equal(X.tellGap(...x),want);
});
test("読みの確認: 間違えやすい言葉や数字のある文だけを先に出す",()=>{
  assert.deepEqual(J(X.riskyReads([["辛い夜だった","ツライ"],["猫が鳴く","ネコ"],["辛い夜だった","ツライ"],["3番目の部屋","サン"],null]).map(x=>x[0])),["辛い夜だった","3番目の部屋"]);
  assert.deepEqual(J(X.inspectLines({silent:[[5,12]],black:[[60,63]],clip:[75]})),["0:05〜0:12 音がありません","1:00〜1:03 画面が真っ黒です","1:15 音が割れているかもしれません"]);
  assert.deepEqual(J(X.inspectLines(null)),[]);
});

test("怖さの流れ: 静かな区間と一番怖い所を出す",()=>{
  const lines=Array(20).fill("道を歩いた。");lines[17]="突然、足音が近づいた。";
  const clips=lines.map((_,i)=>({line:i+1,start:i*15})),g=X.fearFlow(lines,clips,300);
  assert.equal(g.peak.line,18);assert.ok(g.quiet.length===1&&g.quiet[0].from===0&&g.quiet[0].to>200);assert.equal(g.gemini,false);
  const m=X.fearFlow(lines,clips,300,[{line:5,level:5}]);assert.equal(m.gemini,true);assert.equal(m.peak.line,5);
});

test("まとめて分析: 分けて指示文を作り、返事を読む",()=>{
  const list=[{id:"ep001",text:"あ".repeat(14000)},{id:"ep002",text:"い".repeat(9000)},{id:"ep003",text:"う".repeat(5000)}],g=X.reviewGroup(list);
  assert.deepEqual(J(g.map(x=>x.id)),["ep001","ep002"]);assert.equal(X.reviewGroup([{id:"a",text:"あ".repeat(50000)}]).length,1);
  assert.match(X.reviewPrompt(g),/台本は書き直しません[\s\S]*【台本 ep002】/);
  const r=X.readReview("【作品】ep001\n良い｜「戸が開いた」｜静か\n**悪い**｜長い説明｜だれる\n【作品】ep999\n悪い｜x｜y\n【全体】\n悪い｜説明が長い",["ep001","ep002"]);
  assert.deepEqual(J(r.works),{ep001:{good:[{q:"戸が開いた",why:"静か"}],bad:[{q:"長い説明",why:"だれる",kind:"テンポが遅い"}]}});assert.deepEqual(J(r.all),{good:[],bad:["説明が長い"]});
  assert.equal(X.readReview("よい台本でした。",["ep001"]),null);
});

test("分析の返事に番号が付いていても読める", () => {
  const r = X.readReview("【作品 ep001】\n1. 良い｜窓が鳴った｜音だけなのが良い\n② 悪い｜私は怖かった｜気持ちを言っている", ["ep001"]);
  assert.equal(r.works.ep001.good[0].q, "窓が鳴った");
  assert.equal(r.works.ep001.bad[0].why, "気持ちを言っている");
});

test("弱点を種類ごとに数えて、多い物を指示文に入れる", () => {
  const r = X.readReview("【作品 ep001】\n悪い｜あ｜長い説明｜説明しすぎ\n悪い｜い｜怖いと言い切っている", ["ep001"]);
  assert.equal(r.works.ep001.bad[0].kind, "説明しすぎ");
  assert.equal(r.works.ep001.bad[1].kind, "感情の言い切り");
  const w = (...k) => ({ v: 2, good: [], bad: k.map(kind => ({ kind })) });
  const t = X.trendOf({ a: w("説明しすぎ", "説明しすぎ"), b: w("説明しすぎ", "テンポが遅い"), c: { good: [], bad: [] } }, ["a", "b", "c"]);
  assert.equal(t[0].kind, "説明しすぎ");
  assert.equal(t[0].n, 2);
  assert.equal(t[0].total, 2);
  const m = X.mixNotes(["説明が長い", "戸の音が良くない", "声が小さい"], t);
  assert.deepEqual([...m], ["戸の音が良くない", "声が小さい", t[0].rule]);
});

test("覚えた指摘と半々の着地は、お題から作る時と磨く時にも入る", () => {
  const p = { end: "dearu", who: "", sex: "女", me: "私" };
  const lands = ["倉庫", "倉庫の鍵", "階段", "古い橋", "山の家", "駅"].map(theme => /着地: 後半で/.test(X.talePrompt({ theme, p })));
  assert.ok(lands.includes(true) && lands.includes(false));
  assert.match(X.talePrompt({ theme: "倉庫", p, taste: ["戸の音が良くない"], good: ["静かな所"] }), /静かな所[\s\S]*戸の音が良くない/);
  assert.match(X.polishPrompt({ source: "棚。", p, taste: ["戸の音が良くない"] }), /戸の音が良くない/);
  assert.ok(!X.polishPrompt({ source: "棚。", p, scare: false, taste: ["戸の音が良くない"] }).includes("戸の音が良くない"));
});

test("エンディングの曲は、穏やかでも出だしに使わず、余韻で使う", () => {
  const end = { id: "E1", type: "bgm", tags: "エンディング;穏やか;解決後", memo: "", name: "E1", commercial: "yes" };
  const row = { ...SONGS[0], ...end };
  assert.equal(X.songFor("calm", [row]), null);
  assert.equal(X.songFor("after", [row]).id, "E1");
});

test("アバンの締めは、台本の「# 引き」を使い、無ければ言葉に合わせて足す", () => {
  assert.equal(X.hookLine(["# 引き: 奥に何かがいた。"], "隙間がある。"), "奥に何かがいた。");
  assert.equal(X.hookLine(["箱を開けた。"], "箱の横に隙間があるのに気づいた。"), "隙間の先には、信じられないものがあった。");
  assert.match(X.hookLine(["帰りました。", "戸が開きました。"], "戸が開きました。"), /いるはずのない誰かがいました。$/);
  assert.equal(X.hookLine(["帰った。"], "帰った。"), "このあと、信じられないことが起きた。");
  assert.ok(X.talePrompt({ theme: "古い井戸", p: {} }).includes("# 引き: "));
});

test("言葉から山場が分からない長い話も、曲を1つのままにしない", () => {
  const text = "# 語り手: 男\n" + Array.from({ length: 160 }, (_, i) => `机の上の書類を順に並べて、番号を控えてから棚に戻した(${i}回目)。`).join("\n");
  const a = X.analyze(text), flat = a.roles;
  const moods = map => X.stageOf(a, flat, map).map(x => x.mood);
  assert.ok(moods(null).includes("fear"));
  const m = X.stageOf(a, flat, { fears: [{ line: 90, level: 5 }] }).find(x => x.mood === "fear");
  assert.ok(m && Math.abs(m.line - 90) <= 3);
});

test("夏の話に、雪の写真は入れない", () => {
  const rows = [{ ...SONGS[0], id: "I1", type: "image", tags: "電車;雪", name: "雪の電車", memo: "", file: "image/I1.jpg" }];
  assert.ok(X.pickImage(rows, X.tagCounts("電車に乗った。電車の窓を見た。"), "horror", new Map()));
  assert.equal(X.pickImage(rows, X.tagCounts("お盆に電車で帰った。電車の窓を見た。"), "horror", new Map()), null);
});

test("場所が分かる話は、合う画像が無ければ、別の画像で埋めない", () => {
  const img = { ...SONGS[0], id: "I1", type: "image", tags: "駅;雪;朝", name: "雪の駅", memo: "", file: "image/I1.jpg" };
  const plan = X.decide({ text: "## 一\n仏間の襖を開けた。仏間は暗かった。電車で帰った。", rows: [img], genre: "horror" }).plan;
  assert.equal(plan.scenes[0].image, undefined);
  assert.equal(X.placeOf("仏間の襖。仏間。電車。"), "仏間");
});

test("恐怖の演出: 恐怖と無音で暗くし、画面の乱れは少なく間をあける", () => {
  const music = [{ mood: "uneasy", start: 0, end: 10 }, { mood: "hush", start: 10, end: 12 }, { mood: "fear", start: 12, end: 90 }, { mood: "hush", start: 90, end: 100 }];
  const clips = [{ line: 4, start: 60 }, { line: 6, start: 95 }];
  const fx = X.fxOf(music, clips, 100, [{ line: 4, level: 5 }, { line: 6, level: 3 }]);
  assert.deepEqual(JSON.parse(JSON.stringify(fx)), { dark: [{ start: 10, end: 12, fear: false }, { start: 12, end: 90, fear: true }], shocks: [12, 60] });
});

test("曲の流し始め: 恐怖は盛り上がる所、余韻は終わりの部分、戻る時は続き(完成動画と同じ値)", () => {
  const env = [...Array(40).fill(.1), ...Array(40).fill(1), ...Array(20).fill(.3)];
  assert.equal(X.songOffset(env, "uneasy", 30, 60), 10);
  assert.ok(X.songOffset(env, "fear", 30, 0) >= 17 && X.songOffset(env, "fear", 30, 0) <= 20);
  assert.equal(X.songOffset(env, "after", 20, 0), 30);
});

test("保存してあるアバン: 自動の物だけを直し、人が決めた物は変えない", () => {
  const said = new Set(["箱がある。", "蓋が動いた。", "夜だった。"]), pull = () => "続きの一文。", ideas = [[{ text: "蓋が動いた。", line: 2 }]], J2 = x => JSON.parse(JSON.stringify(x));
  const old = [{ text: "箱がある。", line: 1, look: "dark", rest: "long" }], go = (a, by) => X.freshAvant(a, by, ideas, pull, said);
  // 印の無い頃の自動の物は、場面を残して引きの一文を足す
  const got = J2(go(old));
  assert.deepEqual(got.map(x => x.text), ["箱がある。", "続きの一文。"]);
  assert.deepEqual(got.map(x => x.rest || ""), ["", "long"]);
  // 自動と分かっていて、今の案に無い場面は、1番の案に替える
  assert.deepEqual(J2(go(old, "auto")).map(x => x.text), ["蓋が動いた。", "続きの一文。"]);
  // 1度直した物は、もう変わらない
  assert.equal(go(go(old, "auto"), "auto"), null);
  // 人が決めた物、書き直した物、画像や音を選んだ物、見え方を変えた物は変えない
  assert.equal(go(old, "manual"), null);
  assert.equal(go([{ ...old[0], text: "自分で書いた。" }]), null);
  assert.equal(go([{ ...old[0], image: "I1" }], "auto"), null);
  assert.equal(go([{ text: "箱がある。", line: 1 }]), null);
  assert.equal(go(undefined), null);
});

test("マップが選んだ画像: 場所に合わない物だけを外し、人が選んだ物は残す", () => {
  const rows = [{ id: "IMG1", tags: "コーヒー" }, { id: "IMG2", tags: "和室" }, { id: "IMG3", tags: "テレビ" }], m = value => ({ value, by: "manual" }), P2 = x => JSON.parse(JSON.stringify(x));
  const places = X.placesOf([{ line: 1, text: "座敷に座った。" }, { line: 5, text: "静かだった。" }, { line: 9, text: "座敷へ戻った。" }]);
  assert.deepEqual([...places.values()], ["和室", "和室", "和室"]);
  const pics = [{ line: 1, id: "IMG1", words: "coffee" }, { line: 5, id: "IMG1", words: "" }, { line: 9, id: "IMG2", words: "" }];
  const plan = { map: { pics }, scenes: [{ line: 1, name: "a", image: m("IMG1") }, { line: 5, name: "b", image: m("IMG3") }, { line: 9, name: "c", image: m("IMG2") }] };
  const got = X.dropPics(plan, places, rows);
  assert.equal(got.n, 1);
  assert.deepEqual(P2(got.plan.scenes.map(s => s.image?.value || "")), ["", "IMG3", "IMG2"]);
  assert.deepEqual(P2(got.plan.map.pics.map(p => p.line)), [9]);
  // 人が同じ画像を選び直したら、もう外さない
  got.plan.scenes[0].image = m("IMG1");
  assert.equal(X.dropPics(got.plan, places, rows).n, 0);
  // 場所が分からない話は、そのままにする
  assert.equal(X.fitPics(pics, X.placesOf([{ line: 1, text: "静かだった。" }]), rows).length, 3);
});

test("場所の名前: 教会、階段、駐車場、倉庫も読み取る", () => {
  assert.equal(X.placeOf("山の中の聖堂に入った。部屋ではない。聖堂は暗い。"), "教会");
  assert.equal(X.placeOf("踊り場で足を止めた。"), "階段");
  assert.equal(X.placeOf("駐車場に戻った。"), "駐車場");
  assert.equal(X.placeOf("古い倉庫だった。"), "倉庫");
});

test("爽やかの印の曲は、疑いが晴れて終わる話にだけ使う", () => {
  const rows = [{ ...ok, id: "B1", type: "bgm", tags: "エンディング;解決後;爽やか" }, { ...ok, id: "B2", type: "bgm", tags: "不思議;切ない" }];
  assert.equal(X.songFor("after", rows).id, "B2");
  assert.equal(X.songFor("after", rows, {}, 0, true).id, "B1");
  const pad = Array(40).fill("道を歩いた。"), end = last => ({ lines: [...pad, last] });
  assert.equal(X.clearedEnd(end("勘違いだったと分かり、ほっとした。")), true);
  assert.equal(X.clearedEnd(end("首に赤い糸が付いていた。")), false);
  assert.equal(X.clearedEnd(end("ほっとした。"), { fears: [{ line: 40, level: 5 }] }), false);
});

test("画像の指示文: 台本の舞台を共通の決まりに足す", () => {
  const w = X.storyWorld(["お盆に祖母の家へ帰省した。", "仏間の襖が開いていた。"]);
  assert.equal(w, "現代の日本。日本の田舎。季節は夏。築年数の古い日本家屋(畳、襖、木の柱)。話の中心の場所は仏間");
  assert.equal(X.storyWorld(["静かだった。"]), "現代の日本");
  const p = X.imagePrompt({ lines: [], things: [] }, { theme: { image_prompt: ["{size}の画像。"] }, world: w });
  assert.match(p.common.at(-1), /この話の舞台.*仏間/);
});

test("Geminiの前置き: 最初の見出しより前の説明だけを外し、題名や本文は残す", () => {
  const body = "## 朝\n戸が開いていた。\n";
  assert.equal(X.dropTalk("以下の整理を行った修正版です。\n* 小物を削った\n" + body), body);
  assert.equal(X.dropTalk("【題名】朝の戸\n承知しました。\n" + body), "【題名】朝の戸\n" + body);
  const own = "朝、戸が開いていた。\n" + body;
  assert.equal(X.dropTalk(own), own);
  assert.equal(X.dropTalk("修正版という札があった。\n"), "修正版という札があった。\n");
});
