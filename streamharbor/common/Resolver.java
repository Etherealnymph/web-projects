package harbor;

import java.io.*;
import java.net.*;
import java.util.*;
import java.util.regex.*;
import org.jsoup.Jsoup;
import org.jsoup.nodes.*;
import com.eclipsesource.json.*;
import static harbor.Harbor.*;

/** Finds published media only. No page scripts, cookies, login or player keys. */
final class Resolver {
    static String ext(String url,String type) throws IOException {
        String path=checked(url).getPath().toLowerCase(Locale.ROOT);
        if (type.contains("mpegurl") || path.endsWith(".m3u8")) return "m3u8";
        if (type.equals("video/webm") || path.endsWith(".webm")) return "webm";
        if (type.equals("video/quicktime") || path.endsWith(".mov")) return "mov";
        if (type.equals("video/mp2t") || path.endsWith(".ts")) return "ts";
        if (type.equals("video/mp4") || type.equals("video/x-m4v") || path.matches(".*\\.(mp4|m4v)$")) return "mp4";
        return "";
    }
    // Convert an official player embed to its normal public watch page.
    static String watchPage(String url) throws IOException {
        URL player=checked(url);
        if (!"player.bilibili.com".equalsIgnoreCase(player.getHost()) || player.getQuery()==null) return url;
        String query="&"+player.getQuery();
        Matcher bv=Pattern.compile("(?i)&bvid=BV([A-Za-z0-9]{10})(?:&|$)").matcher(query);
        Matcher av=Pattern.compile("(?i)&aid=([0-9]{1,16})(?:&|$)").matcher(query);
        Matcher p=Pattern.compile("(?i)&(?:page|p)=([0-9]{1,5})(?:&|$)").matcher(query);
        String id;
        if (bv.find()) id="BV"+bv.group(1);
        else if (av.find()) id="av"+av.group(1);
        else return url;
        return "https://www.bilibili.com/video/"+id+"/"+(p.find()?"?p="+p.group(1):"");
    }
    static Video resolve(String url,Control token) throws IOException {
        return resolve(url,token,true);
    }
    private static Video resolve(String url,Control token,boolean followEmbed) throws IOException {
        url=watchPage(url);
        URL u=checked(url);
        if (domain(u.getHost(),"m.bilibili.com")) url="https://www.bilibili.com"+u.getFile();
        try (Response r=get(url,null,token)) {
            u=checked(r.url);
            String name=u.getPath().substring(u.getPath().lastIndexOf('/')+1);
            try { name=URLDecoder.decode(name,"UTF-8"); } catch (IllegalArgumentException ignored) {}
            Video direct=new Video(name,u.getHost(),r.url);
            String kind=ext(r.url,r.type);
            if (kind.equals("m3u8")) {
                hls(direct,r.url,r.text(),token,"原始画质",0);
                return direct;
            }
            if (!kind.isEmpty() && !r.type.contains("html")) {
                direct.options.add(new Format("原始画质",kind,Collections.singletonList(r.url),null,r.length));
                return direct;
            }
            if (r.type.equals("application/octet-stream")) {
                DataInputStream in=new DataInputStream(r.stream());
                byte[] header=new byte[16]; in.readFully(header);
                for (String f:new String[]{"mp4","webm","ts"}) if (mediaHeader(header,header.length,f)) {
                    direct.options.add(new Format("原始画质",f,Collections.singletonList(r.url),null,r.length));
                    return direct;
                }
                throw new Problem("这个地址未提供可识别的视频文件。");
            }
            String body=r.text();
            if (body.trim().startsWith("#EXTM3U")) {
                hls(direct,r.url,body,token,"原始画质",0); return direct;
            }
            Document doc=Jsoup.parse(body,r.url);
            String title=doc.title();
            Element meta=doc.selectFirst("meta[property=og:title]");
            if (meta!=null && !meta.attr("content").isEmpty()) title=meta.attr("content");
            if (title.trim().isEmpty()) title=name.isEmpty()?u.getHost():name;
            if (bili(u.getHost())) return bilibili(r.url,title,body,token);
            return page(r.url,title,doc,token,followEmbed);
        }
    }
    private static void sources(Document doc,Map<String,String> items) {
        for (Element e:doc.select("video[src],video source[src], video[data-src],video source[data-src],meta[property=og:video],meta[property=og:video:url],meta[property=og:video:secure_url],meta[itemprop=contentUrl]")) {
            if (items.size()>=24) break;
            String path=e.hasAttr("content")?e.attr("content"):e.attr("src");
            if (path.isEmpty()) path=e.attr("data-src");
            if (path.isEmpty() || path.startsWith("blob:") || path.startsWith("data:")) continue;
            try { items.put(join(e.baseUri(),path),e.attr("type")); } catch (IOException ignored) {}
        }
    }
    static Video page(String page,String title,Document doc,Control token,boolean followEmbed) throws IOException {
        Video video=new Video(title,checked(page).getHost(),page);
        Map<String,String> items=new LinkedHashMap<>();
        sources(doc,items);
        // srcdoc and interactive HTML examples can carry media as escaped markup.
        // Read static markup only. No scripts are executed and no remote iframe is opened here.
        int fragments=0;
        for (Element embedded:doc.select("iframe[srcdoc],pre.interactive-example > code")) {
            if (items.size()>=24 || ++fragments>12) break;
            String fragment=embedded.hasAttr("srcdoc")?embedded.attr("srcdoc"):embedded.wholeText();
            if (fragment.length()<=262144 && fragment.toLowerCase(Locale.ROOT).contains("<video"))
                sources(Jsoup.parseBodyFragment(fragment,embedded.baseUri()),items);
        }
        for (Element e:doc.select("script[type=application/ld+json]")) {
            if (items.size()>=24) break;
            try { findVideo(Json.parse(e.data()),page,items,0); }
            catch (RuntimeException ignored) {}
        }
        for (Element e:doc.select("a[href]")) {
            if (items.size()>=24) break;
            String src=e.absUrl("href");
            if (src.matches("(?i)https?://.+\\.(mp4|m4v|mov|webm|m3u8)(?:\\?.*)?")) items.putIfAbsent(src,"");
        }
        Problem last=null;
        for (Map.Entry<String,String> item:items.entrySet()) {
            token.check();
            if (video.options.size()>=24) break;
            String src=item.getKey();
            try {
                String f=ext(src,item.getValue());
                if (f.equals("m3u8") || f.isEmpty()) {
                    try (Response response=get(src,page,token)) {
                        f=ext(response.url,response.type);
                        if (f.equals("m3u8")) {
                            hls(video,response.url,response.text(),token,"原始画质",0); continue;
                        }
                        if (f.isEmpty() || response.type.contains("html")) continue;
                        src=response.url;
                    }
                }
                video.options.add(new Format("视频 "+(video.options.size()+1),f,Collections.singletonList(src),null,-1));
            } catch (Problem p) { last=p; }
            catch (IOException ignored) { token.check(); }
        }
        token.check();
        if (video.options.isEmpty()) {
            if (followEmbed) for (Element e:doc.select("iframe[src]")) {
                String frame=e.absUrl("src"),watch;
                try { watch=watchPage(frame); } catch (IOException ignored) { continue; }
                if (!watch.equals(frame)) return resolve(watch,token,false);
            }
            if (last!=null) throw last;
            throw new Problem("未找到公开的视频源。可尝试直接粘贴 MP4、WebM 或未加密的点播链接。");
        }
        return video;
    }
    static void findVideo(JsonValue item,String base,Map<String,String> found,int depth) {
        if (depth>16 || found.size()>=24) return;
        if (item.isArray()) for (JsonValue v:item.asArray()) findVideo(v,base,found,depth+1);
        if (!item.isObject()) return;
        JsonObject o=item.asObject();
        String url=str(o,"contentUrl");
        if (!url.isEmpty() && (str(o,"@type").contains("VideoObject") || url.matches("(?i).*\\.(mp4|m3u8|mov|webm).*"))) {
            try { found.putIfAbsent(join(base,url),""); } catch (IOException ignored) {}
        }
        for (JsonObject.Member m:o) findVideo(m.getValue(),base,found,depth+1);
    }
    static JsonObject object(JsonObject o,String key) {
        JsonValue val=o.get(key);
        return val!=null && val.isObject()?val.asObject():new JsonObject();
    }
    static JsonArray array(JsonObject o,String key) {
        JsonValue val=o.get(key);
        return val!=null && val.isArray()?val.asArray():new JsonArray();
    }
    static String str(JsonObject o,String key) {
        JsonValue v=o.get(key);
        return v==null || v.isNull()?"":v.isString()?v.asString():v.toString();
    }
    static int num(JsonObject o,String key) {
        try { return Integer.parseInt(str(o,key)); } catch (NumberFormatException e) { return 0; }
    }
    // Find the balanced object without evaluating, or trusting, any JavaScript.
    static JsonObject embedded(String body,String key) {
        Matcher m=Pattern.compile("(?:window\\s*\\.\\s*)?"+Pattern.quote(key)+"\\s*=\\s*(?=\\{)").matcher(body);
        if (!m.find()) return new JsonObject();
        boolean quote=false,slash=false; int depth=0;
        for (int n=m.end();n<body.length();n++) {
            char ch=body.charAt(n);
            if (slash) { slash=false; continue; }
            if (quote && ch=='\\') { slash=true; continue; }
            if (ch=='"') quote=!quote;
            if (quote) continue;
            if (ch=='{') depth++;
            if (ch=='}' && --depth==0) {
                try { return Json.parse(body.substring(m.end(),n+1)).asObject(); }
                catch (RuntimeException badJson) { break; }
            }
        }
        return new JsonObject();
    }
    static JsonObject publicInfo(String request,String page,Control t) throws IOException {
        try (Response r=get(request,page,t)) {
            JsonObject root=Json.parse(r.text()).asObject();
            if (num(root,"code")!=0) throw new Problem("B 站未提供公开播放信息，请确认视频可以免登录播放。");
            return object(root,"data");
        } catch (RuntimeException ex) { throw new Problem("未能读取 B 站公开播放信息。"); }
    }
    static Video bilibili(String page,String title,String html,Control token) throws IOException {
        JsonObject initial=embedded(html,"__INITIAL_STATE__");
        JsonObject meta=object(initial,"videoData");
        JsonObject data=object(embedded(html,"__playinfo__"),"data");
        URL u=checked(page);
        Matcher id=Pattern.compile("(?i)/video/(BV[0-9A-Za-z]{10}|av\\d+)").matcher(u.getPath());
        int part=1;
        Matcher p=Pattern.compile("(?:[?&])p=(\\d{1,5})(?:&|$)").matcher(u.getFile());
        if (p.find()) part=Math.max(1,Integer.parseInt(p.group(1)));
        boolean hasId=id.find();
        String query=hasId?(id.group(1).toLowerCase(Locale.ROOT).startsWith("av")?"aid="+id.group(1).substring(2):"bvid="+id.group(1)):"";
        if (hasId && meta.isEmpty() && (data.isEmpty() || part>1)) meta=publicInfo("https://api.bilibili.com/x/web-interface/view?"+query,page,token);
        if (!str(meta,"title").isEmpty()) title=str(meta,"title");
        title=title.replaceFirst("(?i)[_\\s-]+哔哩哔哩.*$","");
        JsonArray pages=array(meta,"pages");
        String cid=str(meta,"cid");
        if (pages.size()>0) {
            if (part>pages.size()) throw new Problem("该视频没有指定的分 P，请检查链接。");
            JsonObject selected=pages.get(part-1).asObject();
            cid=str(selected,"cid");
            if (pages.size()>1) title="P"+part+" "+title+" · "+str(selected,"part");
        }
        if (part>1 && pages.size()==0) throw new Problem("无法核对分 P，请使用对应分 P 的完整视频链接。");
        // Some pages contain the first part's playback data when another part was requested.
        if (!str(data,"cid").isEmpty() && !cid.isEmpty() && !str(data,"cid").equals(cid)) data=new JsonObject();
        if (hasId && data.isEmpty() && cid.matches("\\d+")) {
            data=publicInfo("https://api.bilibili.com/x/player/playurl?"+query+"&cid="+cid+"&qn=32&fnval=0&platform=html5",page,token);
        }
        Video video=new Video(title,"哔哩哔哩",page);
        addBiliFormats(video,data);
        if (video.options.isEmpty()) throw new Problem("B 站未返回可下载的公开视频。请使用普通投稿的完整链接并确认可免登录播放。");
        return video;
    }
    static String biliMedia(String page,String value) throws IOException {
        String link=join(page,value);
        URL source=checked(link);
        // Older public metadata uses HTTP even for HTTPS-enabled media endpoints.
        if (source.getProtocol().equals("http") && source.getPort()==-1 &&
                (domain(source.getHost(),"bilivideo.com") || domain(source.getHost(),"bilivideo.cn")))
            return "https://"+source.getHost()+source.getFile();
        return link;
    }
    static String trackUrl(JsonObject track) {
        String url=str(track,"baseUrl");
        return url.isEmpty()?str(track,"base_url"):url;
    }
    static void addBiliFormats(Video video,JsonObject data) throws IOException {
        if (num(data,"is_preview")!=0 || "true".equals(str(data,"is_preview")) || num(data,"is_drm")!=0 || "true".equals(str(data,"is_drm")))
            throw new Problem("该视频为受限预览或受到保护，不支持下载。");
        JsonArray direct=array(data,"durl");
        if (direct.size()==1) {
            JsonObject d=direct.get(0).asObject();
            String src=biliMedia(video.page,str(d,"url"));
            if (!src.toLowerCase(Locale.ROOT).contains(".flv"))
                video.options.add(new Format("原始画质", "mp4", Collections.singletonList(src),null,num(d,"size")));
        }
        JsonObject dash=object(data,"dash");
        JsonObject bestAudio=null;
        for (JsonValue a:array(dash,"audio")) if (a.isObject()) {
            JsonObject audio=a.asObject();
            if (trackUrl(audio).isEmpty() || !str(audio,"codecs").startsWith("mp4a")) continue;
            if (bestAudio==null || num(audio,"bandwidth")>num(bestAudio,"bandwidth")) bestAudio=audio;
        }
        String audio=bestAudio==null?null:biliMedia(video.page,trackUrl(bestAudio));
        if (audio==null && array(dash,"audio").size()>0) return;
        TreeMap<Integer,JsonObject> tracks=new TreeMap<>(Collections.reverseOrder());
        for (JsonValue v:array(dash,"video")) if (v.isObject()) {
            JsonObject track=v.asObject();
            String codec=str(track,"codecs");
            if (trackUrl(track).isEmpty() || !(codec.startsWith("avc") || codec.startsWith("hev") || codec.startsWith("hvc"))) continue;
            int key=num(track,"id");
            if (key==0) key=num(track,"height");
            if (!tracks.containsKey(key) || codec.startsWith("avc")) tracks.put(key,track);
        }
        for (JsonObject v:tracks.values()) {
            String name=num(v,"width")+" × "+num(v,"height")+"  ·  "+(str(v,"codecs").startsWith("avc")?"H.264":"H.265");
            if (audio==null) name+="  ·  无音轨";
            video.options.add(new Format(name,"mp4",Collections.singletonList(biliMedia(video.page,trackUrl(v))),audio,-1));
        }
    }
    static void hls(Video dest,String base,String body,Control token,String title,int depth) throws IOException {
        if (depth>1 || !body.trim().startsWith("#EXTM3U")) throw new Problem("无法识别播放列表。");
        List<String> parts=new ArrayList<>();
        String variant=null;
        boolean master=false,finished=false,init=false;
        int variantsTried=0,initialOptions=dest.options.size();
        boolean otherAudio=Pattern.compile("(?m)^\\s*#EXT-X-MEDIA:(?=.*TYPE=AUDIO)(?=.*URI=)").matcher(body).find();
        Problem failed=null;
        for (String raw:body.split("\\r?\\n")) {
            token.check();
            String line=raw.trim();
            if (line.isEmpty()) continue;
            if (line.startsWith("#EXT-X-KEY:") || line.startsWith("#EXT-X-SESSION-KEY:")) {
                if (!line.matches(".*METHOD=NONE(?:,.*)?$")) throw new Problem("此播放列表已加密，无法下载。");
            }
            if (line.startsWith("#EXT-X-BYTERANGE") || line.contains("BYTERANGE=") || line.equals("#EXT-X-DISCONTINUITY"))
                throw new Problem("暂不支持字节范围或跨时间线的播放列表。");
            if (line.startsWith("#EXT-X-STREAM-INF:")) {
                master=true;
                Matcher res=Pattern.compile("RESOLUTION=(\\d+)x(\\d+)").matcher(line);
                variant=res.find()?res.group(1)+" × "+res.group(2):"画质 "+(dest.options.size()+1);
            } else if (line.startsWith("#EXT-X-MAP:")) {
                Matcher m=Pattern.compile("URI=\"([^\"]+)\"").matcher(line);
                if (!m.find() || init || !parts.isEmpty()) throw new Problem("暂不支持该分段格式。");
                parts.add(join(base,m.group(1))); init=true;
            } else if (line.equals("#EXT-X-ENDLIST")) finished=true;
            else if (!line.startsWith("#")) {
                String url=join(base,line);
                if (variant!=null) {
                    if (otherAudio) throw new Problem("此播放列表包含独立音轨，请改用完整音视频的点播链接。");
                    if (depth>0) throw new Problem("播放列表嵌套过多。");
                    if (++variantsTried>12) break;
                    try (Response stream=get(url,dest.page,token)) {
                        hls(dest,stream.url,stream.text(),token,variant,depth+1);
                    } catch (Problem p) { failed=p; }
                    catch(IOException e) { failed=new Problem("无法访问该画质的播放列表。"); }
                    token.check();
                    if (dest.options.size()-initialOptions>=10 || dest.options.size()>=24) break;
                    variant=null;
                } else {
                    parts.add(url);
                    if (parts.size()>20000) throw new Problem("播放列表分段过多。");
                }
            }
        }
        if (master) {
            if (dest.options.size()==initialOptions) throw failed!=null?failed:new Problem("没有可用的点播分辨率。");
        } else {
            if (!finished) throw new Problem("仅支持已结束的点播列表，不支持直播。");
            if (parts.size()<=(init?1:0)) throw new Problem("播放列表为空。");
            dest.options.add(new Format(title+"  ·  HLS",init?"mp4":"ts",parts,null,-1));
        }
    }
}
