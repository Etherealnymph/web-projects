package com.etherealnymph.sakuraroute;
import java.util.*;
public class RuleTest {
    static void check(boolean a){if(!a)throw new AssertionError();}
    public static void main(String[] args)throws Exception{
        List<Rules> rules=Arrays.asList(new Rules("*.example.com",false,true,true),new Rules("www.example.com",false,false,true),new Rules("8.8.8.8",true,true,true),new Rules("skip.example.org",false,true,false));
        String original="proxies:\r\n  - name: demo\r\nrules: # Rules\r\n  - MATCH,DIRECT\r\nother: 1\r\n";
        String once=Rules.merge(original,rules,"Alpha");
        String twice=Rules.merge(once,rules,"Alpha");
        check(once.equals(twice));
        check(once.endsWith("  - MATCH,DIRECT\r\nother: 1\r\n"));
        check(!once.contains("skip")&&once.contains("8.8.8.8/32,Alpha,no-resolve"));
        check(Rules.match("https://www.example.com/abc?x=1",rules,"Alpha").startsWith("直连"));
        check(Rules.match("https://user.example.com",rules,"Alpha").contains("Alpha"));
        check(Rules.match("weixin.qq.com",rules,"Alpha").equals("固定直连"));
        check(Host.parse("https://例子.测试:8000/a").equals("xn--fsqu00a.xn--0zwm56d"));
        check(Host.parse("[2606:4700:4700::1111]").contains(":"));
        for(String s:new String[]{"file:///etc", "10.0.0.4","http://127.0.0.1","abc","192.168.0.21","http://user:secret@example.com","fe80::1","example.com:99999","198.18.0.9","localhost","http://test.home.arpa"}){
            try{Host.parse(s);throw new AssertionError(s);}catch(IllegalArgumentException expected){}
        }
        for(String s:new String[]{"rules: [MATCH,DIRECT]","rules:\n  rules: - aa","rules:\n - test\nrules:\n - again","rules:\n # SakuraRoute begin\n - broken\n"}){
            try{Rules.merge(s,rules,"A");throw new AssertionError(s);}catch(IllegalArgumentException expected){}
        }
        System.out.println("Domain parsing, priorities, CIDR, CRLF, safe merge, idempotency OK");
    }
}
