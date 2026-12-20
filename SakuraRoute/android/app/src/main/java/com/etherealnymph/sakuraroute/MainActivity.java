package com.etherealnymph.sakuraroute;

import android.content.*;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.view.inputmethod.InputMethodManager;
import android.widget.*;

import org.json.*;
import java.io.*;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

public final class MainActivity extends StudioActivity {
    static final int LOAD=41,SAVE=42,MERGE=43;
    final ExecutorService tasks=Executors.newFixedThreadPool(2);
    List<Rules> rules=new ArrayList<>(),incoming;
    List<String> ips=new ArrayList<>();
    int tab,editing=-1,position,limit=18,token;
    String group,address="",filter="",host="",info="",error="",resultFor="",pending="",sourceUri="";
    boolean direct,sub,system,busy,broken;
    LinearLayout list,result;
    TextView match,store;
    EditText entry;
    @Override public void onCreate(Bundle b){
        super.onCreate(b);
        try{rules=Rules.parse(prefs.getString("sites","[]"));}catch(Exception e){broken=true;}
        system=prefs.getBoolean("systemDns",false);
        group=prefs.getString("group","节点选择");
        if(b!=null){
            tab=b.getInt("tab");address=b.getString("address","");filter=b.getString("filter","");
            editing=b.getInt("editing",-1);direct=b.getBoolean("direct");sub=b.getBoolean("sub");
            if(editing>=rules.size())editing=-1;
        }
        render();
    }
    @Override public void onSaveInstanceState(Bundle b){
        b.putString("address",address);b.putInt("tab",tab);b.putString("filter",filter);b.putInt("editing",editing);
        b.putBoolean("direct",direct);b.putBoolean("sub",sub);super.onSaveInstanceState(b);
    }
    @Override protected void onDestroy(){token++;tasks.shutdownNow();super.onDestroy();}
    void keyboardOff(){
        View v=getCurrentFocus();
        if(v!=null)getSystemService(InputMethodManager.class).hideSoftInputFromWindow(v.getWindowToken(),0);
    }
    void switchTab(int index){
        keyboardOff();
        if(index==tab)return;
        if(index==1&&!address.isEmpty()&&host.isEmpty())host=address;
        tab=index;render();
    }
    @Override void render(){
        page();header("SakuraRoute");
        LinearLayout bar=col();bar.setPadding(dp(14),dp(3),dp(14),dp(10));body.addView(bar,M,W);
        choices(bar,"",new String[]{"分流规则","IP 属地"},tab,this::switchTab);
        LinearLayout main=content();
        if(tab==0)editor(main);else geo(main);
    }
    CheckBox check(String label,boolean state){
        CheckBox c=new CheckBox(this);c.setText(label);c.setTextColor(ink);c.setTextSize(14*scale);
        c.setButtonTintList(android.content.res.ColorStateList.valueOf(accent));c.setChecked(state);return c;
    }
    void editor(LinearLayout main){
        LinearLayout c=card(main);
        if(broken){
            textBlock(c,"本地数据格式异常","已暂停编辑，原记录保留。请通过文件工具恢复有效的 sites.json。");
            gap(c,12);c.addView(button("从备份恢复",true,v->pick(LOAD)),M,W);return;
        }
        LinearLayout top=row();c.addView(top,M,W);
        top.addView(tx(editing<0?"添加网站规则":"编辑网站规则",18,ink,true),box(0,W,1));
        if(editing>=0)top.addView(ghost("取消",v->{clear();render();}));
        else top.addView(ghost("文件工具",v->files()));
        gap(c,7);
        entry=field(address,"输入域名、IP 或粘贴完整网址",false);
        entry.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);
        entry.setSelection(entry.length());c.addView(entry,M,W);
        observe(entry,s->{address=s;preview();});
        entry.setOnEditorActionListener((v,a,e)->{keyboardOff();preview();return true;});
        gap(c,12);
        LinearLayout r=row();c.addView(r,M,W);
        TextView[] route={button("代理",!direct,v->{}),button("直连",direct,v->{})};
        for(int i=0;i<2;i++){
            int id=i;
            if(i==1)gap(r,6);
            r.addView(route[i],box(0,W,1));
            route[i].setOnClickListener(v->{
                direct=id==1;
                for(int j=0;j<2;j++){
                    route[j].setBackground(round(j==id?0xff3067d5:tint,13));
                    route[j].setTextColor(j==id?0xffffffff:accent);
                }
            });
        }
        gap(r,10);CheckBox scope=check("子域名",sub);scope.setOnCheckedChangeListener((v,state)->{sub=state;preview();});r.addView(scope);
        match=tx("",13,faint,false);gap(c,11);c.addView(match,M,W);
        gap(c,12);LinearLayout actions=row();c.addView(actions,M,W);
        actions.addView(button("查属地",false,v->{host=address;resetGeo();switchTab(1);}),box(0,W,1));
        gap(actions,9);
        store=button(editing<0?"添加规则":"保存更改",true,v->saveEntry());actions.addView(store,box(0,W,1.45f));preview();
        gap(main,13);LinearLayout header=row();main.addView(header,M,W);
        int live=0;for(Rules item:rules)if(item.enabled)live++;
        header.addView(tx("网站规则   "+live+" / "+rules.size(),16,ink,true),box(0,W,1));
        header.addView(ghost("导入与导出",v->files()));gap(main,6);
        if(rules.size()>4||!filter.isEmpty()){
            EditText q=field(filter,"查找规则",false);q.setBackground(round(paper,13));main.addView(q,M,W);gap(main,10);
            observe(q,s->{filter=s;limit=18;rows();});
        }
        list=col();main.addView(list,M,W);rows();
    }
    void preview(){
        if(match==null)return;
        String s=address.trim();
        if(s.isEmpty()){match.setText("只保存主机名。选择子域名可同时匹配下级域名。");match.setTextColor(faint);return;}
        try{
            String h=Host.parse(s);
            match.setText(h+"\n当前匹配   "+Rules.match(h,rules,group));
            match.setTextColor(teal);
        }catch(Exception e){match.setText("请检查网址或公网 IP");match.setTextColor(red);}
    }
    void clear(){address="";direct=false;sub=false;editing=-1;}
    boolean save(List<Rules> next){
        if(next.size()>2000){message("最多 2000 条规则");return false;}
        try{
            String raw=Rules.json(next);
            if(!prefs.edit().putString("sites",raw).commit())throw new IOException();
            rules=next;broken=false;return true;
        }catch(Exception e){message("保存失败，请检查剩余空间");return false;}
    }
    void saveEntry(){
        try{
            Rules it=new Rules(address,sub,!direct,editing<0||rules.get(editing).enabled);
            for(int i=0;i<rules.size();i++)if(i!=editing&&rules.get(i).key().equals(it.key())){
                message("已有同一范围的规则，请编辑已有项");return;
            }
            List<Rules> next=new ArrayList<>(rules);
            if(editing<0)next.add(0,it);else next.set(editing,it);
            if(save(next)){
                keyboardOff();clear();filter="";render();message("已保存。通过文件工具导出到客户端");
            }
        }catch(IllegalArgumentException e){message(e.getMessage());}
    }
    void rows(){
        list.removeAllViews();int count=0;
        for(int i=0;i<rules.size();i++){
            Rules it=rules.get(i);
            if(!it.key().toLowerCase(Locale.ROOT).contains(filter.trim().toLowerCase(Locale.ROOT)))continue;
            if(++count>limit)continue;
            int index=i;
            LinearLayout wrap=card(list);pad(wrap,14,10);
            LinearLayout row=row();wrap.addView(row,M,W);
            LinearLayout title=col();row.addView(title,box(0,W,1));
            title.addView(one(it.key(),16,it.enabled?ink:faint,true));
            gap(title,5);
            title.addView(one((it.proxy?"代理 · "+group:"直连")+"   "+(it.enabled?"已启用":"已停用"),12,it.enabled?teal:faint,false));
            touch(wrap,paper,16,v->edit(index));row.addView(ghost("编辑",v->edit(index)));
            Switch toggle=new Switch(this);toggle.setChecked(it.enabled);
            toggle.setContentDescription("启用 "+it.key());toggle.setMinHeight(dp(44));
            toggle.setOnCheckedChangeListener((v,on)->{
                List<Rules> next=new ArrayList<>(rules);
                next.set(index,new Rules(it.host,it.children,it.proxy,on));
                if(save(next)){paint();}else{v.setOnCheckedChangeListener(null);v.setChecked(!on);}
            });
            row.addView(toggle);gap(list,9);
        }
        if(count==0){
            LinearLayout empty=card(list);
            textBlock(empty,rules.isEmpty()?"还没有自定义规则":"没有匹配项",rules.isEmpty()?"微信、QQ 和内网地址保持直连。新增规则后可预览匹配结果，或合并到已有配置副本。":"调整关键词再试。");
        }
        if(count>limit)list.addView(button("显示更多",false,v->{limit+=18;rows();}),M,W);
    }
    void edit(int index){
        Rules item=rules.get(index);
        LinearLayout p=sheet("edit","管理规则");
        textBlock(p,item.key(),item.line(group));
        gap(p,18);
        p.addView(button("编辑规则",true,v->{
            closeSheet();editing=index;address=item.host;sub=item.children;direct=!item.proxy;
            render();entry.requestFocus();entry.selectAll();
        }),M,W);gap(p,10);
        p.addView(button("查询 IP 属地",false,v->{closeSheet();host=item.host;resetGeo();switchTab(1);}),M,W);gap(p,10);
        TextView remove=button("删除规则",false,v->{
            LinearLayout confirm=sheet("remove","确认删除");
            textBlock(confirm,item.key(),"仅从本机规则列表删除。原来导出的配置文件保持不变。");gap(confirm,12);
            confirm.addView(button("确认删除",true,j->{
                List<Rules> next=new ArrayList<>(rules);next.remove(index);
                if(save(next)){closeSheet();clear();render();}
            }),M,W);
        });remove.setTextColor(red);p.addView(remove,M,W);
    }
    void resetGeo(){
        token++;ips=new ArrayList<>();position=0;busy=false;resultFor="";error="";info="";
    }
    void geo(LinearLayout main){
        LinearLayout p=card(main);
        p.addView(tx("服务器 IP 属地",18,ink,true));gap(p,14);
        EditText input=field(host,"网址、域名、IPv4 或 IPv6 地址",false);
        input.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);
        p.addView(input,M,W);gap(p,13);
        choices(p,"",new String[]{"公网 DNS","系统 DNS"},system?1:0,n->{
            if(system==(n==1))return;
            system=n==1;prefs.edit().putBoolean("systemDns",system).apply();resetGeo();keyboardOff();render();
        });
        gap(p,14);TextView go=button("查询 IP 属地",true,v->lookup(0,false));p.addView(go,M,W);
        gap(main,12);result=col();main.addView(result,M,W);showGeo();
        observe(input,s->{host=s;resetGeo();showGeo();});
        input.setOnEditorActionListener((v,a,e)->{lookup(0,false);return true;});
        gap(main,14);main.addView(tx("公网 DNS 仅向阿里 DNS 发送域名。系统 DNS 可能返回代理映射地址。属地服务 ipwho.is 或备用 IP.SB 只接收公网 IP。CDN 节点位置可能与网站所有者所在地不同。",13,faint,false));
    }
    void lookup(int index,boolean reuse){
        if(busy)return;
        final String name;
        try{name=Host.parse(host);}catch(Exception e){resetGeo();error=e.getMessage();showGeo();return;}
        keyboardOff();
        int run=++token;boolean local=system;List<String> existing=ips;
        busy=true;error="";resultFor=name;showGeo();
        tasks.submit(()->{
            try{
                List<String> list=reuse?existing:Host.resolve(name,local);
                int at=index%list.size();String area=Host.locate(list.get(at));
                runOnUiThread(()->{
                    if(run!=token||isDestroyed())return;
                    position=at;ips=list;info=area;busy=false;
                    if(tab==1)showGeo();
                });
            }catch(Exception e){
                runOnUiThread(()->{
                    if(run!=token||isDestroyed())return;
                    busy=false;error=e instanceof IllegalArgumentException?e.getMessage():"解析失败，请检查网络或切换 DNS";
                    if(tab==1)showGeo();
                });
            }
        });
    }
    void showGeo(){
        result.removeAllViews();LinearLayout p=card(result);
        if(busy){textBlock(p,"正在查询…",resultFor);return;}
        if(!error.isEmpty()){textBlock(p,"无法查询",error);return;}
        if(ips.isEmpty()){textBlock(p,"等待查询","粘贴链接后点查询。可查看同一域名返回的多个节点。");return;}
        String ip=ips.get(position);
        p.addView(tx(resultFor+"     "+(position+1)+" / "+ips.size(),13,accent,true));gap(p,10);
        TextView a=tx(ip,21,ink,true);a.setTextIsSelectable(true);p.addView(a);
        gap(p,8);TextView label=tx(info,14,faint,false);label.setLineSpacing(dp(3),1);label.setTextIsSelectable(true);p.addView(label);
        gap(p,16);
        LinearLayout r=row();p.addView(r,M,W);
        r.addView(button("复制 IP",false,v->copy(ip)),box(0,W,1));
        if(ips.size()>1){gap(r,8);r.addView(button("下一地址",false,v->lookup(position+1,true)),box(0,W,1));}
        gap(p,10);
        p.addView(button("填入规则编辑器",true,v->{clear();address=resultFor;switchTab(0);}),M,W);
    }
    void files(){
        LinearLayout p=sheet("files","规则文件");
        textBlock(p,"备份与恢复","sites.json 兼容 Windows 版，自定义规则的启用状态也会保留。");
        gap(p,12);LinearLayout row=row();p.addView(row,M,W);
        row.addView(button("导入 JSON",false,v->pick(LOAD)),box(0,W,1));gap(row,9);
        row.addView(button("备份 JSON",false,v->{
            try{export("sites.json",Rules.json(rules),"");}catch(Exception e){message("导出失败");}
        }),box(0,W,1));
        divide(p);
        textBlock(p,"Clash / Mihomo","代理组名要与目标配置完全一致。规则按精确域名和更具体的后缀优先排列。禁用的规则不会写入。");
        gap(p,12);
        EditText name=field(group,"代理组名",false);p.addView(name,M,W);
        gap(p,10);p.addView(button("合并到配置副本",true,v->{
            if(acceptGroup(name))pick(MERGE);
        }),M,W);
        gap(p,9);p.addView(button("导出 YAML 片段",false,v->{
            if(acceptGroup(name))export("SakuraRoute-rules.yaml","rules:\n"+Rules.yaml(rules,group,"  ","\n"),"");
        }),M,W);gap(p,9);
        p.addView(button("复制启用的规则",false,v->{
            if(acceptGroup(name))copy(Rules.yaml(rules,group,"  ","\n"));
        }),M,W);gap(p,12);
        p.addView(tx("合并仅支持独立的 rules 列表。由你选取和保存文件。原配置可能包含订阅凭据，请勿把导出的配置发送给他人。",13,faint,false));
    }
    boolean acceptGroup(EditText name){
        try{group=Rules.group(name.getText().toString());prefs.edit().putString("group",group).apply();return true;}
        catch(IllegalArgumentException e){message(e.getMessage());return false;}
    }
    void pick(int purpose){
        closeSheet();Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try{startActivityForResult(i,purpose);}catch(Exception e){message("未找到系统文件选择器");}
    }
    void export(String name,String data,String original){
        closeSheet();pending=data;sourceUri=original;
        if(data.isEmpty()){message("没有可保存的内容");return;}
        String mime=name.endsWith(".json")?"application/json":"application/octet-stream";
        Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,name);
        try{startActivityForResult(i,SAVE);}catch(Exception e){pending="";sourceUri="";message("请检查系统文件选择器是否可用");}
    }
    @Override protected void onActivityResult(int request,int status,Intent data){
        super.onActivityResult(request,status,data);
        if(status!=RESULT_OK||data==null||data.getData()==null){pending="";sourceUri="";return;}
        Uri uri=data.getData();
        if(!"content".equals(uri.getScheme())){message("请使用系统文档提供程序");pending="";return;}
        if(request==SAVE){
            String output=pending;pending="";
            if(output.isEmpty()||uri.toString().equals(sourceUri)){message("请重新导出并选择新的文件名");return;}
            sourceUri="";
            tasks.execute(()->{
                try(OutputStream stream=getContentResolver().openOutputStream(uri,"wt")){
                    if(stream==null)throw new IOException();
                    stream.write(output.getBytes(StandardCharsets.UTF_8));stream.flush();
                    runOnUiThread(()->{if(!isDestroyed())message("文件已保存");});
                }catch(Exception e){runOnUiThread(()->{if(!isDestroyed())message("保存失败，请重试");});}
            });
            return;
        }
        if(request!=LOAD&&request!=MERGE)return;
        List<Rules> state=new ArrayList<>(rules);String target=group;
        tasks.execute(()->{
            try{
                String doc=StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(Host.read(getContentResolver().openInputStream(uri),4*1024*1024))).toString();
                if(request==LOAD){
                    List<Rules> read=Rules.parse(doc);
                    runOnUiThread(()->{if(!isDestroyed()){incoming=read;previewImport();}});
                }else{
                    String merged=Rules.merge(doc,state,target);
                    runOnUiThread(()->{if(!isDestroyed())export("SakuraRoute-profile.yaml",merged,uri.toString());});
                }
            }catch(Exception e){
                String why=e instanceof IllegalArgumentException?e.getMessage():request==LOAD?"请输入合法的 sites.json，原规则已保留":"请使用 4 MiB 内的 UTF-8 YAML 文件";
                runOnUiThread(()->{if(!isDestroyed())message(why);});
            }
        });
    }
    void previewImport(){
        if(incoming==null)return;
        LinearLayout p=sheet("import","确认导入");
        textBlock(p,"发现 "+incoming.size()+" 条规则","合并会以导入项更新同域名、同范围的规则。替换会移除当前列表中的全部 "+rules.size()+" 条记录。");
        gap(p,16);
        if(!broken)p.addView(button("合并到现有列表",true,v->{
            Map<String,Rules> combo=new LinkedHashMap<>();
            for(Rules it:incoming)combo.put(it.key(),it);
            for(Rules it:rules)if(!combo.containsKey(it.key()))combo.put(it.key(),it);
            complete(new ArrayList<>(combo.values()));
        }),M,W);
        gap(p,10);TextView replace=button("替换本机规则",false,v->{
            LinearLayout d=sheet("replace","确认替换");
            textBlock(d,"即将替换本机的规则","此操作无法撤销。请确认当前数据已有备份。");
            gap(d,18);d.addView(button("确认替换",true,x->complete(incoming)),M,W);
        });replace.setTextColor(red);p.addView(replace,M,W);
    }
    void complete(List<Rules> next){
        if(save(next)){closeSheet();clear();incoming=null;filter="";render();message("已导入 "+rules.size()+" 条规则");}
    }
    @Override void extraSettings(LinearLayout p){
        p.addView(button("规则文件与代理组",false,v->files()),M,W);
        gap(p,12);p.addView(tx("SakuraRoute 在本地编辑和合并规则。请在支持的客户端中打开导出的配置，已有订阅更新可能覆盖本地修改。",13,faint,false));
        gap(p,20);
    }
    @Override void reopen(String kind){
        if("files".equals(kind))files();else if("import".equals(kind)||"replace".equals(kind))previewImport();else super.reopen(kind);
    }
}
