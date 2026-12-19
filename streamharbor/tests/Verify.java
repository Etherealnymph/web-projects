package harbor;

import java.io.*;
import java.util.*;
import java.nio.file.Files;
import static harbor.Harbor.*;

public final class Verify {
    static void check(boolean test,String text) { if (!test) throw new AssertionError(text); }
    static void expected(String url,String message) throws Exception {
        try { resolve(url,new Control()); throw new AssertionError(url); }
        catch(Problem p) { check(p.getMessage().contains(message),p.getMessage()); }
    }
    static void testBili(String base,File target,Control ctrl) throws Exception {
        String html="<script>window.__INITIAL_STATE__={\"videoData\":{\"title\":\"镜头 } 一\",\"pages\":[{\"cid\":1,\"part\":\"前\"},{\"cid\":2,\"part\":\"后\"}]}};</script>"+
            "<script>window.__playinfo__={\"data\":{\"dash\":{\"audio\":[{\"base_url\":\""+base+"sound.m4s\",\"codecs\":\"mp4a.40.2\"}],"+
            "\"video\":[{\"id\":32,\"height\":360,\"width\":640,\"codecs\":\"avc1.4d001e\",\"baseUrl\":\""+base+"picture.m4s\"}]}}}</script>";
        Video demo=Resolver.bilibili(base+"video/BV1xx411c7mD/?p=2","示例",html,ctrl);
        check(demo.title.contains("P2")&&demo.title.contains("后"),"P2");
        check(demo.options.size()==1 && demo.options.get(0).audio!=null,"dash");
        download(demo,demo.options.get(0),target,new DesktopMux(),ctrl,(p,n,b)->{});
        System.out.println("Bilibili fixture "+demo.title+" "+target.length()+" bytes");
    }
    public static void main(String[] args) throws Exception {
        if (args.length>1 && args[0].equals("online")) {
            Video info=resolve(args[1],new Control());
            System.out.println(info.site+" · "+info.options+" (embedded tracks: "+info.options.size()+")");
            if (args.length>2) {
                Format f=info.options.get(0);
                for(String link:Arrays.asList(f.parts.get(0),f.audio)) if (link!=null) {
                    try (Response r=get(link,info.page,new Control())) {
                        byte[] head=new byte[16]; new DataInputStream(r.stream()).readFully(head);
                        check(mediaHeader(head,16,"mp4"),"Media header mismatch");
                        System.out.println("Media header validated: "+r.type+", length "+r.length);
                    }
                }
            }
            return;
        }
        String base=args[0];
        File dir=new File(".work/fixtures");
        Control ctrl=new Control();
        check(link("【分享】 https://b23.tv/abc，点击").equals("https://b23.tv/abc"),"share");
        check(link("BV1xx411c7mD").endsWith("BV1xx411c7mD/"),"BV");
        check(link("bv1xx411c7mD").endsWith("BV1xx411c7mD/"),"BV case");
        check(Resolver.watchPage("https://player.bilibili.com/player.html?bvid=BV1xx411c7mD&page=2")
            .equals("https://www.bilibili.com/video/BV1xx411c7mD/?p=2"),"BV embed");
        check(Resolver.watchPage("https://player.bilibili.com/player.html?aid=146&page=3")
            .equals("https://www.bilibili.com/video/av146/?p=3"),"AV embed");
        check(Resolver.watchPage("https://player.bilibili.com.example.org/?aid=146").contains("example.org"),"domain");
        check(Resolver.biliMedia("https://www.bilibili.com/","http://demo.bilivideo.com/video.m4s?x=1")
            .equals("https://demo.bilivideo.com/video.m4s?x=1"),"HTTPS media");
        check(clean("🎞".repeat(4000)).getBytes("UTF-8").length<=206,"long unicode title");
        check(Resolver.page(base,"demo",org.jsoup.Jsoup.parse("<iframe srcdoc=\"&lt;video src='clip.mp4'&gt;\"></iframe>",base),ctrl,true)
            .options.get(0).parts.get(0).equals(base+"clip.mp4"),"iframe");
        check(Resolver.page(base,"demo",org.jsoup.Jsoup.parse("<pre class=interactive-example><code>&lt;video src='clip.mp4'&gt;</code></pre>",base),ctrl,true)
            .options.get(0).parts.get(0).equals(base+"clip.mp4"),"interactive HTML");
        for(String blocked:new String[]{"\"is_preview\":true","\"is_drm\":1","\"is_drm\":true"}) {
            String html="<script>window.__playinfo__={\"data\":{"+blocked+",\"durl\":[{\"url\":\"clip.mp4\"}]}}</script>";
            try {Resolver.bilibili(base,"test",html,ctrl); throw new AssertionError("restricted");}
            catch(Problem denied) {check(denied.getMessage().contains("受限"),"protected playback");}
        }
        String directHtml="<script>window.__playinfo__={\"data\":{\"durl\":[{\"url\":\"clip.mp4\",\"size\":128}]}}</script>";
        Video single=Resolver.bilibili(base,"test",directHtml,ctrl);
        check(single.options.size()==1 && single.options.get(0).size==128 && single.options.get(0).audio==null,"single MP4");
        check(clean("CON").equals("_CON")&&!clean("../a:b").contains("/"),"name");
        expected("file:bad","请粘贴");
        expected(base+"live.m3u8","直播");expected(base+"protected.m3u8","加密");
        Video a=resolve(base,ctrl);
        check(a.title.equals("城市 · 色彩测试"),a.title);
        check(resolve(base+"list.html",ctrl).options.size()==2,"schema");
        File straight=new File(dir,"download.mp4");
        download(a,a.options.get(0),straight,null,ctrl,(p,n,b)->{});
        check(Arrays.equals(Files.readAllBytes(straight.toPath()),Files.readAllBytes(new File(dir,"clip.mp4").toPath())),"identity");
        for (String type:new String[]{"master","fmp4"}) {
            Video playlist=resolve(base+type+".m3u8",ctrl);
            Format opt=playlist.options.get(0);
            download(playlist,opt,new File(dir,"combined."+opt.extension),null,ctrl,(p,n,b)->{});
        }
        Video bad=resolve(base+"garbage.mp4",ctrl);
        try { download(bad,bad.options.get(0),new File(dir,"bad.tmp"),null,ctrl,(p,n,b)->{});throw new AssertionError("garbage"); }
        catch (Problem err) { check(err.getMessage().contains("视频格式"),err.getMessage()); }
        testBili(base,new File(dir,"muxed.mp4"),ctrl);
        ctrl.cancel();
        try { resolve(base,ctrl); throw new AssertionError("cancel"); } catch (Cancelled ok) {}
        System.out.println("Core checks passed");
    }
}
