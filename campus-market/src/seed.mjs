import { register, act, DAY, HOUR } from './market.mjs';

export const accounts={lin:'林小满',chen:'陈一帆',xia:'夏知遥',yu:'余白',zhou:'舟舟',admin:'知集小管家'};
const products=[
 ['chen',0,8,'大一选课避坑指南：这样排课更轻松','选课避坑 通识课 课表','两学期试下来的排课方法，附通识课筛选顺序和跨校区通勤建议。',`先把必修课、实验课和固定训练写进一个周历。再把课表切到单周和双周各看一遍，确认实验课有没有从第九周开始的安排。

第一轮选课，我会给每个学分要求准备两门备选，先抢时间唯一的课。通识课重点比较考核方式、每周阅读量和小组展示次数。两门都要期末展示，就尽量错开。

如果上午最后一节在北区，下午第一节在南区，先按最慢的通勤方式实测一次。别为了空出一个周五，让其他四天都没有午饭时间。`],
 ['xia',3,15,'我的第一份大厂实习，从简历到面试复盘','实习面试 简历 春招','从简历第一版到拿到面试，复盘我用过的项目整理表和投递节奏。',`我把岗位要求复制进表格，按出现频率整理成技能、业务理解、协作三个栏目。每个栏目只放一条能拿出证据的经历。

简历按「遇到的问题、我的选择、验证方法」写。比如做校园活动报名页，我记录了修改前后的填写完成率，并说明样本来自同一场活动。

第一周投五个岗位，面试后当天把没讲清的问题补进项目笔记。第二周根据反馈修改简历，再扩大投递。每周五检查下周可到岗时间，避免不同岗位时间冲突。`],
 ['yu',2,12,'数学建模竞赛攻略：三天两夜怎么分工？','数学建模 组队 竞赛','建模、编程、论文三个人如何配合，附我们赛前演练用的时间表。',`赛前两周先用公开练习题跑一次六小时演练，确认三个人都能打开数据和论文源文件。

第一天上午一起读题，各自用一句话描述目标和约束。午饭前确定基础模型，晚上前跑出第一张图。论文同学同步记录假设和符号。

第二天只选一个方向优化，保留能复现的基线。第三天中午冻结模型，逐项核对图表、页码、匿名要求和文件名，留两个小时检查上传。`],
 ['zhou',1,10,'保研时间线：从大二到夏令营','保研 夏令营 升学','一张从准备材料到确认报名的月历，以及我错过截止时间后的教训。',`大二下先整理本学期能做完的事，保留项目报告、个人贡献说明和公开成果。大三上整理成绩材料和英语考试计划。

寒假完成个人陈述初稿。春季逐个查看目标学院官网，记录上一年的发布月份、报名系统和是否需要纸质材料。

正式通知出来后，单独列出推荐材料截止日和系统截止日，提前三天检查提交状态。具体要求以当年学院公开通知为准。`],
 ['xia',4,6,'第一次进实验室，如何高效读文献','科研 实验室 文献','从读不懂摘要到做完第一次组会报告，我的三遍阅读法。',`第一遍只看标题、摘要和结论，写下作者想回答的问题。第二遍从图表反推实验条件，标清基线和样本范围。

第三遍重读方法，画一张输入到输出的流程图，找出自己无法复现的一步。组会汇报时用这一点发起讨论，最后补一页自己准备做的小实验。这里只分享阅读方法，不涉及组内课题。`],
 ['chen',5,0,'新生报到清单与宿舍收纳技巧','新生 宿舍 报到','行李箱里真正值得带的东西，以及到校第一周再买也来得及的东西。',`随身带好录取通知书和学校清单列出的材料，再放一套换洗衣物、雨具和水杯。

宿舍床帘、收纳箱和置物架建议量完尺寸再下单。室友到齐后一起商量扫把、垃圾桶和晾衣架的数量，公用品记一张共享清单。`],
 ['yu',6,5,'高数复习笔记怎么整理才好用','高数 复习 笔记','用概念卡、例子和错因表整理一学期的内容。',`每个定义占一张卡，正面写条件，背面写一个反例。比如学习极限时，先标清变量趋近的方向，再动笔计算。

每周用二十分钟回看错因表，挑一条最常出现的错误重新讲给自己听。复习最后一周，按章节把概念卡连成一张知识图。`],
 ['zhou',0,4,'通识课怎么挑？从考核方式开始看','选课避坑 通识课','对比论文、展示和实践三类课程的投入，规划每周固定学习时间。',`把课程大纲里的考核拆成每周任务和期末任务。每周阅读的课程更适合有固定自习时间的同学，集中展示的课程需要留出协调时间。

我一般先挑两门有兴趣的课，再去试听。记录课堂节奏、推荐阅读和交通时间，在退补选截止前一天做决定。`],
 ['xia',3,9,'面试自我介绍，如何讲好一个项目','实习面试 求职','用一分钟把经历讲清楚，给面试官留下继续追问的线索。',`前十秒介绍自己和目标岗位的关系，中间四十秒讲一个完整的项目选择，最后十秒说明还想继续探索的问题。

我会把介绍录下来，去掉没有事实支撑的形容词，把每个专业词换成具体动作，再请不了解项目的同学复述一遍。`]
];
export async function seed(c) {
  if(await c.one('select 1 from members limit 1')) return;
  for(const [id,name] of Object.entries(accounts)) await register({...c,now:c.now-10*DAY},id,name);
  const publish=async (uid,kind,idx,price,title,tags,summary,body,age)=>{
    const ctx={...c,uid,now:c.now-age};
    const r=await act(ctx,'publish',{kind,title,category:ctx.categories[idx],price,summary,body,tags});
    if(!r.id) throw Error('样例未通过审核 '+title);
    if((await c.one('select status from entries where id=$1',r.id)).status==='review')
      await act({...ctx,uid:'admin'},'moderate',{id:r.id,verdict:'approve'});
    return r.id;
  };
  const published=[];
  for(const [i,[uid,idx,price,...v]] of products.entries()){
    const id=await publish(uid,'product',idx,Math.min(price,c.cfg.policy.product),...v,2*DAY+(i+1)*HOUR);
    published.push(id);
    if(i===0) await act({...c,uid:'yu'},'publish',{kind:'comment',body:'单双周切换这个提醒太有用了，差点漏掉一节实验课！',parent:id});
  }
  // Example sales go through the same balance checks, escrow and settlement as user orders.
  for(const [uid,name,items] of [['sun','朝阳',[0,1]],['moon','明月',[0,1]],['star','星野',[0,2]]]){
    const ctx={...c,uid,now:c.now-36*HOUR};
    await register(ctx,uid,name);
    for(const i of items){
      const available=(await c.one('select balance from members where id=$1',uid)).balance;
      if(available>=products[i][2]*100)await act(ctx,'buy',{id:published[i]});
    }
  }
  const bounties=[
    ['zhou',1,25,'求一份跨专业保研的准备时间表','想从自动化跨到计算机，希望有同学分享从大二到夏令营的安排，尤其是需要提前补的基础。'],
    ['yu',2,20,'第一次参加数学建模，怎么找队友？','目前会一点 Python，希望了解如何找到合适的建模和写作伙伴，以及磨合时怎么分配任务。'],
    ['chen',5,12,'东区附近有哪些安静的自习地点？','希望晚上九点前都可以使用，最好能分享插座情况、开放时间和预约流程。'],
    ['xia',3,18,'产品实习作品集应该怎么准备？','想申请暑期实习，只有一个课程项目，希望了解如何组织项目描述和体验分析。']
  ];
  for(const [i,[uid,idx,price,title,body]] of bounties.entries()){
    const amount=Math.min(price,c.cfg.policy.welcome,c.cfg.policy.bounty);
    if(amount) await publish(uid,'bounty',idx,amount,title,'','',body,(i+1)*HOUR+1200000);
  }
  await publish('zhou','post',5,0,'分享一个我的早八起床小习惯','早八','','睡前把第二天要用的书、水杯和钥匙都放进包，把手机放在需要起身才能够到的位置。大家还有哪些办法？',HOUR);
  await publish('chen','post',6,0,'你们都怎么安排期末复习？','复习','','我会把最难的科目安排在早上，下午和同学讨论难点，晚上只整理当天的错因。',4*HOUR);
}
