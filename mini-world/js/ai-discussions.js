// The architect and the workshop share settings but never conversation context.
(function (MW) {
  'use strict';
  const get = id => document.getElementById(id);

  class GameChats {
    constructor(ui) {
      this.ui = ui;
      this.game = ui.g;
      this.connection = 1;
      this.build = this.create('build', 'architectThreads', 'ai-text', 'ai-log');
      this.model = this.create('model', 'modelWorkshopThreads', 'model-ai-input', 'modelThreadsLog');
      get('btn-erase-api').onclick = () => this.forget();
    }
    create(kind, bar, field, logId) {
      const input = get(field), log = get(logId);
      const build = kind === 'build';
      const list = new ConversationList({
        description: build
          ? '将清除文字、草稿、参考资料、规划上下文并停止剩余建造。已放置的方块和共享的 API 连接会保留。'
          : '将清除工坊消息、草稿、设计要求和上下文。已加入工坊的模型、导出文件和共享的 API 连接会保留。',
        notice: msg => this.ui.toast(msg, 'info'),
        leaving: (t, why) => {
          if (t.pending && (why === 'select' || why === 'create')) {
            t.messages.push({role:'system',text:'已停止上一条请求。'});
            if (t.messages.length > 60) t.messages.shift();
          }
          t.pending = false;
          log.replaceChildren();
          input.value = '';
          if (build) this.resetBuild();
          else this.modelBusy(false);
        },
        changed: t => {
          input.value = t.draft;
          for (const m of t.messages) this.render(log, m);
          if (!build) this.revealModel();
        }
      });
      list.log = log;
      list.bind(get(bar));
      input.addEventListener('input', () => { list.current.draft = input.value; });
      return list;
    }
    render(log, message) {
      const el = document.createElement('div');
      el.className = 'msg ' + message.role;
      el.textContent = message.text;
      log.appendChild(el);
      while (log.children.length > 60) log.firstChild.remove();
      log.scrollTop = log.scrollHeight;
    }
    log(kind, role, text, prompt = '') {
      const list = this[kind], t = list.current;
      const m = {role, text:String(text).slice(0,8000)};
      // Only successful online turns may become context, never local drafts,
      // retrieval logs, aborted requests, or content from a previous connection.
      if (role === 'assistant' && prompt) {
        m.version = this.connection;
        m.prompt = prompt;
      }
      t.messages.push(m);
      if (t.messages.length > 60) t.messages.shift();
      if (!t.title && role === 'user') {
        t.title = m.text.slice(0,90);
        list.refresh();
      }
      this.render(list.log, m);
    }
    begin(kind) {
      const list = this[kind], t = list.current;
      const job = list.begin();
      t.pending = true;
      const history = t.messages
        .filter(m => m.version === this.connection && m.prompt)
        .slice(-3)
        .flatMap(m => [{role:'user',content:m.prompt.slice(0,1600)}, {role:'assistant',content:m.text.slice(0,900)}]);
      job.history = history;
      job.signal.addEventListener('abort', () => { history.length = 0; }, {once:true});
      return job;
    }
    finish(kind, job) {
      if (!job?.valid()) return;
      this[kind].current.pending = false;
      job.history.length = 0;
      job.finish();
    }
    resetBuild() {
      const a = this.game.architect;
      if (a) {
        a.queue.length = 0;
        a.lastOps = null;
        a.done = a.total = 0;
        a.busy = false;
      }
      this.ui.aiImage(null);
      clearTimeout(this.ui._aiProgTimer);
      get('ai-progress-wrap').classList.add('hidden');
      get('ai-progress-fill').style.width = '0%';
      get('ai-progress-text').textContent = '';
      this.ui.setAiBusy(false);
    }
    revealModel() {
      const tools = get('btn-ai-weapon').closest('.workshop-tools');
      if (this.ui.panel !== 'workshop' || !tools?.offsetWidth) return;
      tools.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    modelBusy(busy) {
      const btn = get('btn-ai-weapon');
      btn.disabled = busy;
      btn.textContent = busy ? '生成中……' : '✦ AI 生成武器';
      this.revealModel();
    }
    async generateModel() {
      const field = get('model-ai-input'), prompt = field.value.trim();
      if (!prompt) return this.ui.toast('先描述一下模型', 'bad');
      if (this.model.current.pending) return;
      const job = this.begin('model');
      field.value = this.model.current.draft = '';
      this.log('model', 'user', prompt);
      this.modelBusy(true);
      try {
        const def = await this.game.generateWeaponAI(prompt, job);
        if (!job.valid() || !def) return;
        this.log('model', 'assistant', '已加入工坊 · ' + def.name, job.remote ? prompt : '');
        this.ui.selectedWeapon = def.id;
        this.ui.refreshWorkshop();
      } catch (_) {
        if (job.valid()) this.log('model', 'system', '生成失败，请检查模型后重试。');
      } finally {
        if (job.valid()) {
          this.finish('model', job);
          this.modelBusy(false);
        }
      }
    }
    interrupt() {
      for (const kind of ['build','model']) {
        const list = this[kind];
        if (list.current.pending) this.log(kind,'system','已停止上一条请求。');
        list.cancel();
        list.current.pending = false;
      }
      this.resetBuild();
      this.modelBusy(false);
    }
    connectionChanged() {
      this.connection++;
      this.interrupt();
      this.game.apiProbe?.abort();
      this.game.apiProbe = null;
    }
    forget() {
      ConversationList.confirm('清空 API 连接和所有对话？',
        '将删除此浏览器保存的 API 连接、密钥、建筑师及模型工坊内的全部对话，停止请求和剩余建造。游戏存档与已加入工坊的模型保留。外部服务的数据需要另行管理。',
        () => {
          const g = this.game;
          Object.assign(g.settings, {apiKey:'',apiBase:'',model:''});
          const saved = MW.store.set('settings', g.settings);
          for (const id of ['set-api-base','set-api-key','set-model']) get(id).value = '';
          this.connectionChanged();
          this.build.reset();
          this.model.reset();
          this.ui.updateAIStatus();
          this.ui.toast(saved ? '已清空连接与本地对话' : '已清除本次会话，请检查浏览器是否允许更新本地设置', saved ? 'good' : 'bad');
        });
    }
  }
  MW.GameChats = GameChats;
})(window.MW);
