package com.etherealnymph.sakuraroute;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;
import javax.net.ssl.HttpsURLConnection;

final class Host {
    static final String[] FIXED=("localhost local lan home.arpa internal qq.com qpic.cn qlogo.cn "+
        "weixin.com weixin.qq.com wechat.com wechatapp.com wechatpay.com weixinbridge.com "+
        "wxapp.tc.qq.com tenpay.com gtimg.com idqqimg.com").split(" ");
    static boolean in(String host,String suffix){return host.equals(suffix)||host.endsWith("."+suffix);}
    static boolean fixed(String h){for(String key:FIXED)if(in(h,key))return true;return false;}
    static boolean ip(String h){return h.indexOf(':')>=0||h.matches("[0-9.]+");}
    static IllegalArgumentException invalid(){return new IllegalArgumentException("请输入有效的公网域名、IP 或 HTTP(S) 网址");}
    static String publicIP(String literal){
        if(literal==null||!(literal.matches("[0-9a-fA-F:.]+")&&ip(literal)))throw invalid();
        try{
            if(!literal.contains(":")){
                String[] parts=literal.split("\\.",-1);
                if(parts.length!=4)throw invalid();
                for(String part:parts)if(!part.matches("0|[1-9][0-9]{0,2}")||Integer.parseInt(part)>255)throw invalid();
            }
            InetAddress a=InetAddress.getByName(literal);
            if(a.isAnyLocalAddress()||a.isLinkLocalAddress()||a.isLoopbackAddress()||a.isMulticastAddress()||a.isSiteLocalAddress())throw invalid();
            byte[] b=a.getAddress();int x=b[0]&255,y=b[1]&255,z=b[2]&255;
            if(b.length==4){
                if(x==0||x==100&&y>=64&&y<=127||x==192&&y==0&&(z==0||z==2)||x==198&&(y==18||y==19||y==51&&z==100)
                    ||x==203&&y==0&&z==113||x>=224)throw invalid();
            }else if((x&224)!=32 || x==32&&y==1&&z==13&&(b[3]&255)==184)throw invalid();
            return a.getHostAddress().toLowerCase(Locale.ROOT);
        }catch(Exception ex){throw new IllegalArgumentException("本地、内网、保留地址或格式错误的 IP 不适用");}
    }
    static String parse(String value){
        String s=value.trim();
        if(s.isEmpty()||s.length()>8192||s.indexOf('\\')>=0)throw invalid();
        for(int i=0;i<s.length();i++)if(s.charAt(i)<32)throw invalid();
        if(s.indexOf(':')!=s.lastIndexOf(':')&&!s.contains("/")&&!s.startsWith("["))return publicIP(s);
        if(s.matches("(?i)^[a-z0-9+.-]+://.*")&&!s.matches("(?i)^https?://.*"))throw invalid();
        String raw=s.replaceFirst("(?i)^(?:https?:)?//","").split("[/?#]",-1)[0];
        if(raw.isEmpty()||raw.contains("@")||raw.contains("%"))throw invalid();
        if(raw.startsWith("[")){
            int end=raw.indexOf(']');if(end<2)throw invalid();
            checkPort(raw.substring(end+1));return publicIP(raw.substring(1,end));
        }
        int pos=raw.indexOf(':');
        if(pos>=0){checkPort(raw.substring(pos));raw=raw.substring(0,pos);}
        raw=raw.replaceFirst("^\\*\\.","").replaceFirst("\\.$","");
        if(ip(raw))return publicIP(raw);
        String ascii;
        try{ascii=IDN.toASCII(raw,IDN.USE_STD3_ASCII_RULES).toLowerCase(Locale.ROOT);}
        catch(Exception e){throw invalid();}
        if(ascii.length()>253||!ascii.contains(".")||ascii.matches(".*\\.[0-9]+$"))throw invalid();
        for(String label:ascii.split("\\.",-1))if(!label.matches("[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"))throw invalid();
        for(int i=0;i<5;i++)if(in(ascii,FIXED[i]))throw invalid();
        return ascii;
    }
    static void checkPort(String value){
        if(!value.isEmpty()&&(!value.matches(":[0-9]{1,5}")||Integer.parseInt(value.substring(1))<1||Integer.parseInt(value.substring(1))>65535))throw invalid();
    }
    static byte[] read(InputStream in,int max)throws IOException{
        try(InputStream source=in;ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;
            while((n=source.read(buf))!=-1){if(out.size()+n>max)throw new IOException("size");out.write(buf,0,n);}
            return out.toByteArray();
        }
    }
    private static JSONObject request(String address)throws Exception{
        HttpsURLConnection conn=(HttpsURLConnection)new URL(address).openConnection();
        conn.setInstanceFollowRedirects(false);
        conn.setConnectTimeout(5100);conn.setReadTimeout(5100);
        conn.setUseCaches(false);conn.setRequestProperty("User-Agent","SakuraRoute/1.0 (domain diagnostics)");
        conn.setRequestProperty("Accept","application/json");
        try{
            if(conn.getResponseCode()!=200)throw new IOException("HTTP");
            return new JSONObject(new String(read(conn.getInputStream(),100000),StandardCharsets.UTF_8));
        }finally{conn.disconnect();}
    }
    private static void accept(List<String> out,String candidate){
        try{String a=publicIP(candidate);if(!out.contains(a)&&out.size()<16)out.add(a);}
        catch(IllegalArgumentException ignored){}
    }
    static List<String> resolve(String value,boolean system)throws Exception{
        String host=parse(value);
        List<String> list=new ArrayList<>();
        if(ip(host))list.add(publicIP(host));
        else if(system){
            for(InetAddress a:InetAddress.getAllByName(host))accept(list,a.getHostAddress());
        }else{
            for(String type:new String[]{"A","AAAA"}){
                try{
                    JSONObject obj=request("https://dns.alidns.com/resolve?name="+host+"&type="+type);
                    JSONArray records=obj.optJSONArray("Answer");
                    if(records!=null)for(int n=0;n<records.length();n++){
                        JSONObject r=records.getJSONObject(n);int t=r.optInt("type");
                        if(t==1||t==28)accept(list,r.optString("data"));
                    }
                }catch(Exception ignored){}
                if(!list.isEmpty())break;
            }
        }
        if(list.isEmpty())throw new IllegalArgumentException("没有解析到可用公网 IP，请切换 DNS 或检查网络");
        return list;
    }
    static String locate(String ip){
        ip=publicIP(ip);
        for(int n=0;n<2;n++){
            try{
                JSONObject j=request(n==0?"https://ipwho.is/"+ip+"?lang=zh-CN":"https://api.ip.sb/geoip/"+ip);
                if(!j.optBoolean("success",true)||!publicIP(j.optString("ip")).equals(ip)||j.optString("country").isEmpty())continue;
                Set<String> fields=new LinkedHashSet<>();
                for(String key:new String[]{"country","region","city"})if(!j.optString(key).isEmpty()&&!j.isNull(key))fields.add(j.optString(key));
                JSONObject c=j.optJSONObject("connection");if(c==null)c=j;
                String org=c.optString("isp",c.optString("org",c.optString("organization","")));
                return String.join(" · ",fields)+"\n"+org+(org.isEmpty()?"":"   ·   ")+(n==0?"ipwho.is":"IP.SB");
            }catch(Exception ignored){}
        }
        return "属地服务暂不可用，已保留 DNS 结果";
    }
}
