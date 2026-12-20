package com.etherealnymph.taskharbor;

import android.os.Binder;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.regex.*;

/**
 * Non-daemon Shizuku UserService. Only two fixed operations are exposed.
 * No caller-supplied command, path, options, other Android profile, arbitrary PID
 * killing, wake-up on boot, or network I/O.
 */
public final class Inspector extends IInspector.Stub {
    private static final String OWN="com.etherealnymph.taskharbor", SHIZUKU="moe.shizuku.privileged.api";
    private static final Pattern VALID=Pattern.compile("[a-zA-Z][a-zA-Z0-9_]*(?:\\.[a-zA-Z][a-zA-Z0-9_]*)+");
    private static final Pattern ENTRY=Pattern.compile("^package:([^\\s]+)\\s+uid:(\\d+)$");
    private int approvedUid=-1;
    private String execute(String... args)throws Exception{
        Process child=new ProcessBuilder(args).redirectErrorStream(true).start();
        StringBuilder out=new StringBuilder();
        Thread guard=new Thread(()->{try{if(!child.waitFor(8,TimeUnit.SECONDS))child.destroyForcibly();}catch(InterruptedException ignored){}});
        guard.setDaemon(true);guard.start();
        try(BufferedReader r=new BufferedReader(new InputStreamReader(child.getInputStream(),StandardCharsets.UTF_8))){
            for(String line;(line=r.readLine())!=null;){
                if(out.length()+line.length()>1800000)throw new IOException("size");
                out.append(line).append('\n');
            }
            if(child.waitFor()!=0)throw new IOException("command");
            return out.toString();
        }finally{if(child.isAlive())child.destroyForcibly();guard.interrupt();}
    }
    private int check()throws Exception{
        int uid=Binder.getCallingUid(),user=uid/100000;
        if(uid%100000<10000)throw new SecurityException();
        if(uid!=approvedUid){
            String list=execute("/system/bin/cmd","package","list","packages","-U","--user",""+user,OWN);
            if(!Arrays.asList(list.split("\n")).contains("package:"+OWN+" uid:"+uid))throw new SecurityException();
            approvedUid=uid;
        }
        return user;
    }
    private Map<Integer,String> states(){
        Map<Integer,String> result=new HashMap<>();
        try{
            String report=execute("/system/bin/dumpsys","activity","oom");
            Pattern idPattern=Pattern.compile("\\s(\\d+):[^ /]+/u\\d+");
            for(String line:report.split("\n")){
                if(!line.trim().startsWith("Proc #"))continue;
                Matcher id=idPattern.matcher(line);
                if(!id.find())continue;
                String kind=line.contains("/TOP")||line.contains("(top-activity)")?"top":
                    line.contains("/FGS")||line.contains("fg-service")?"service":
                    line.contains("/C")||line.contains("cch")?"cache":
                    line.contains("/LAST")||line.contains("previous")?"previous":
                    line.contains("service")?"background":"resident";
                result.put(Integer.parseInt(id.group(1)),kind);
            }
        }catch(Exception ignored){}
        return result;
    }
    private String read(int user)throws Exception{
        Map<Integer,String> status=states();
        String ps=execute("/system/bin/ps","-A","-o","PID,UID,RSS,ELAPSED,NAME");
        StringBuilder b=new StringBuilder();
        for(String s:ps.split("\n")){
            String[] f=s.trim().split("\\s+",5);
            if(f.length!=5||!f[1].matches("[0-9]+"))continue;
            int uid=Integer.parseInt(f[1]);
            if(uid/100000!=user||uid%100000<10000||uid%100000>=99000)continue;
            String name=f[4].split(":",2)[0];
            if(!VALID.matcher(name).matches())continue;
            b.append(f[0]).append(' ').append(uid).append(' ').append(f[2]).append(' ').append(f[3]).append(' ').append(name).append(' ').append(status.getOrDefault(Integer.parseInt(f[0]),"resident")).append('\n');
            if(b.length()>240000)break;
        }
        return b.toString();
    }
    @Override public String snapshot(){
        try{return read(check());}
        catch(Exception e){return "!无法读取进程，请检查 Shizuku 是否已授权并运行。";}
    }
    @Override public String stopOne(String pkg,int pid,int uid){
        try{
            int user=check();
            if(pkg==null||pkg.length()>240||!VALID.matcher(pkg).matches()||OWN.equals(pkg)||SHIZUKU.equals(pkg)
                ||pid<=1||uid/100000!=user||uid%100000<10000||uid%100000>=99000)return "拒绝操作";
            boolean allowed=false;
            String installed=execute("/system/bin/cmd","package","list","packages","-3","-U","--user",""+user);
            for(String s:installed.split("\n")){
                Matcher m=ENTRY.matcher(s);
                if(m.matches()&&Integer.parseInt(m.group(2))==uid){
                    if(!pkg.equals(m.group(1)))return "共享身份的应用需前往系统设置处理";
                    allowed=true;
                }
            }
            if(!allowed)return "只允许结束当前用户自行安装的应用";
            boolean found=false;
            for(String line:read(user).split("\n")){
                String[] f=line.split(" ");
                if(f.length==6&&f[0].equals(""+pid)&&f[1].equals(""+uid)&&f[4].equals(pkg)){
                    if(f[5].equals("top"))return "已切到前台，请先返回管家刷新";
                    found=true;
                }
            }
            if(!found)return "进程已变化，请先刷新";
            String result=execute("/system/bin/am","force-stop","--user",""+user,pkg);
            if(!result.trim().isEmpty())return "系统未允许结束，请在应用详情中操作";
            Thread.sleep(320);
            for(String s:read(user).split("\n"))if(s.contains(" "+pkg+" "))return "应用仍在运行，请在系统设置中检查";
            return "";
        }catch(Exception e){return "操作未完成，请检查权限或使用系统应用详情";}
    }
    @Override public void destroy(){System.exit(0);}
}
