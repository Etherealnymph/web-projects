package com.etherealnymph.sakuraroute;

import java.util.*;
import java.util.regex.*;
import org.json.*;

final class Rules {
    static final String START="# SakuraRoute begin",END="# SakuraRoute end";
    final String host;
    final boolean children,proxy,enabled;
    Rules(String text,boolean sub,boolean route,boolean active){
        host=Host.parse(text);
        if(Host.fixed(host))throw new IllegalArgumentException("微信、QQ 或本地域名为固定直连");
        children=!Host.ip(host)&&(sub||text.trim().matches("(?i)^(?:https?://)?\\*\\..*"));
        proxy=route;enabled=active;
    }
    String key(){return (children?"*.":"")+host;}
    String line(String group){
        String target=proxy?group:"DIRECT";
        if(Host.ip(host))return host.contains(":")?"IP-CIDR6,"+host+"/128,"+target+",no-resolve":"IP-CIDR,"+host+"/32,"+target+",no-resolve";
        return (children?"DOMAIN-SUFFIX,":"DOMAIN,")+host+","+target;
    }
    static String group(String s){
        String g=s.trim();
        if(g.isEmpty()||g.length()>80||g.matches("(?i)direct|reject|pass|reject-drop")||g.matches("(?s).*[\\p{Cntrl},#\\[\\]{}\"'\\\\:].*"))
            throw new IllegalArgumentException("请填写配置中的代理组名，不能包含逗号或控制字符");
        return g;
    }
    static String json(List<Rules> rules)throws JSONException{
        JSONArray a=new JSONArray();
        for(Rules item:rules)a.put(new JSONObject().put("host",item.host).put("children",item.children).put("route",item.proxy?"proxy":"direct").put("enabled",item.enabled));
        return a.toString(2);
    }
    static List<Rules> parse(String raw)throws JSONException{
        List<Rules> out=new ArrayList<>();Set<String> known=new HashSet<>();
        JSONArray a=new JSONArray(raw.replaceFirst("^\\uFEFF",""));
        if(a.length()>2000)throw new IllegalArgumentException("最多支持 2000 条自定义规则");
        for(int k=0;k<a.length();k++){
            JSONObject v=a.getJSONObject(k);
            String route=v.getString("route");
            if(!(v.get("host") instanceof String)||!(v.get("children") instanceof Boolean)||!(v.get("enabled") instanceof Boolean)
               ||!("proxy".equals(route)||"direct".equals(route)))throw new JSONException("类型错误");
            Rules item=new Rules(v.getString("host"),v.getBoolean("children"),"proxy".equals(route),v.getBoolean("enabled"));
            if(!known.add(item.key()))throw new IllegalArgumentException("发现重复作用范围，请先整理源文件");
            out.add(item);
        }
        return out;
    }
    static List<Rules> sorted(List<Rules> source){
        List<Rules> out=new ArrayList<>();
        for(Rules r:source)if(r.enabled)out.add(r);
        Collections.sort(out,(a,b)->a.children!=b.children?Boolean.compare(a.children,b.children):
            a.host.split("\\.").length!=b.host.split("\\.").length?Integer.compare(b.host.split("\\.").length,a.host.split("\\.").length):a.host.compareTo(b.host));
        return out;
    }
    static String match(String s,List<Rules> source,String g){
        String h=Host.parse(s);
        if(Host.fixed(h))return "固定直连";
        for(Rules item:sorted(source))if(h.equals(item.host)||item.children&&Host.in(h,item.host))
            return (item.proxy?"代理 · "+g:"直连")+"   ·   "+item.key();
        return "未命中自定义规则，沿用客户端默认分流";
    }
    static String yaml(List<Rules> source,String g,String indent,String nl){
        StringBuilder b=new StringBuilder(indent+START+nl);
        for(Rules item:sorted(source))b.append(indent).append("- '").append(item.line(group(g))).append("'").append(nl);
        return b.append(indent).append(END).append(nl).toString();
    }
    /** Limit modifications to a marked prefix of a single block-style rules list.
     * Do not deserialize or reserialize provider credentials and unsupported YAML. */
    static String merge(String doc,List<Rules> source,String g){
        if(doc.indexOf('\0')>=0)throw new IllegalArgumentException("请选择纯文本 YAML");
        String nl=doc.contains("\r\n")?"\r\n":"\n";
        Pattern header=Pattern.compile("(?m)^(?:\\uFEFF)?rules:[ \\t]*(?:#[^\\r\\n]*)?\\r?\\n");
        Matcher m=header.matcher(doc);
        if(!m.find())throw new IllegalArgumentException("只支持含独立 rules: 列表的 Clash 或 Mihomo 配置");
        int pos=m.end();
        if(m.find())throw new IllegalArgumentException("配置含多个 rules 列表，已取消合并");
        String tail=doc.substring(pos);
        Pattern block=Pattern.compile("(?m)^ *"+START+"\\s*\\r?\\n(?: *- '[^\\r\\n]*'\\r?\\n)* *"+END+"[ \\t]*\\r?\\n");
        Matcher marked=block.matcher(tail);
        if(marked.lookingAt())tail=tail.substring(marked.end());
        if(tail.contains(START)||tail.contains(END))throw new IllegalArgumentException("原有 SakuraRoute 标记被改动，请检查文件");
        Matcher list=Pattern.compile("^(?:[ \\t]*(?:#[^\\r\\n]*)?\\r?\\n)*( *)-[ \\t]").matcher(tail);
        if(!list.find())throw new IllegalArgumentException("无法安全识别列表缩进，请导出规则片段并手动合并");
        String result=doc.substring(0,pos)+yaml(source,g,list.group(1),nl)+tail;
        if(result.length()>4200000)throw new IllegalArgumentException("配置过大");
        return result;
    }
}
