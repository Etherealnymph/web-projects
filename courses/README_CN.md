# 课程中心

**简体中文** · [English](README_EN.md) · [概览](README.md) · [学习题库](../portal/docs/sections/learning-quiz/README_CN.md) · [仓库首页](../README_CN.md)

[课程中心](https://etherealnymph.github.io/web-projects/courses/)汇集课程、题库和实验。可从以下学科的页面源码查看各自入口。

[数学与数感](math/index.html) · [电路与 EDA](circuits/index.html) · [半导体与模拟集成电路](semiconductor/index.html) · [信号、测量与控制](signals/index.html) · [物理与自然科学](physics/index.html) · [数字逻辑与嵌入式](computing/index.html) · [技术英语与双语词汇](english/index.html)

## 本机启动

从仓库根目录运行 `python courses/serve.py`，然后打开 [本地课程中心](http://127.0.0.1:8123/courses/)。可用 `--port` 指定端口。服务只监听本机。

## 课程与 PPT

- 课程中心的「新建课程」会创建网页入口和 `courses/materials/<课程编号>/ppt/`。课程页可以上传 `.ppt` 和 `.pptx`、下载课件以及编辑专业词汇。
- 也可以直接复制课件到该课程的 `ppt/`，本地网页会自动更新列表。「刷新课件列表」可立即检查文件夹。
- 自定义课程的标题、简介和补充词汇保存在同级 `course.json`。专业词汇是一组 `[中文术语, 英文或缩写, 解释]` 三列记录。
- 静态发布前运行 `python courses/serve.py --build-catalog` 更新[课件目录](materials/catalog.json)，并随站点一起发布对应课件。静态页面提供课程浏览、词汇查询和课件下载。本地上传和新建课程使用上述本地服务。

## 复习与实验

- 两套题库的「错题与复习」支持标记结果、按知识点或分区筛选，以及按日期复习。门户和课程中心可打开最近的题页，导出或合并学习记录。
- 在[观澜电路](../circuit-lab/)运行仿真后，选择「保存实验并记入札记」。在[硅间札记](../silicon-notes/)确认接收，再用「在观澜电路重开实验」载入工程和基准。修改参数、再次运行，即可比较波形。
- 「导出课程进度」备份浏览器中的课程进度、收藏、当前电路工程和保存的实验。硅间札记正文可通过其自身的私有备份另存。课件保存在材料文件夹中，可直接复制。

## 迁移与发布

使用同一个浏览器和站点地址打开课程、电路与札记，方便它们共享本地记录。从本机切换到 GitHub Pages 前先导出进度，再到新地址导入。发布前请检查课件的公开范围与授权。

[页面源码](index.html) · [本地服务](serve.py) · [学习记录](progress.js) · [实验记录](experiments.mjs)
