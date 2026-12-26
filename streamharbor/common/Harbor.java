package harbor;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import java.util.regex.*;
import java.util.zip.GZIPInputStream;

/** The network and transfer core is shared by both clients. */
public final class Harbor {
    private Harbor() {}
    public static final String VERSION = "1.0.3";
    public static final String RELEASE_DATE = "2026-12-26";
    public static final String AUTHOR_URL = "https://etherealnymph.github.io/web-projects/index.html";
    static final String UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
    public static class Problem extends IOException {
        public Problem(String message) { super(message); }
    }
    public static class Cancelled extends Problem {
        public Cancelled() { super("任务已取消"); }
    }
    public static final class Control {
        private volatile boolean cancelled;
        private volatile HttpURLConnection active;
        public void cancel() {
            cancelled=true;
            final HttpURLConnection c=active;
            if (c!=null) new Thread(() -> c.disconnect(),"harbor-cancel").start();
        }
        public boolean cancelled() { return cancelled; }
        public void check() throws Cancelled {
            if (cancelled || Thread.currentThread().isInterrupted()) throw new Cancelled();
        }
    }
    public interface Reporter { void update(String phase,int percent,long bytes); }
    public interface Mux { void combine(File video,File audio,File output,Control control) throws Exception; }
    public static final class Video {
        public final String title,site,page;
        public final ArrayList<Format> options=new ArrayList<>();
        Video(String title,String site,String page) {
            this.title=clean(title); this.site=site; this.page=page;
        }
    }
    public static final class Format {
        public final String name,extension;
        public final List<String> parts;
        public final String audio;
        public final long size;
        public Format(String name,String ext,List<String> media,String audio,long size) {
            this.name=name; this.extension=ext; this.parts=Collections.unmodifiableList(new ArrayList<>(media));
            this.audio=audio; this.size=size;
        }
        public String toString() { return name+"  ·  "+extension.toUpperCase(Locale.ROOT)+(size>0?"  ·  "+units(size):""); }
    }
    public static String units(long bytes) {
        if (bytes<1024) return bytes+" B";
        if (bytes<1048576) return String.format(Locale.ROOT,"%.1f KB",bytes/1024d);
        if (bytes<1073741824) return String.format(Locale.ROOT,"%.1f MB",bytes/1048576d);
        return String.format(Locale.ROOT,"%.2f GB",bytes/1073741824d);
    }
    public static String clean(String name) {
        if (name==null) name="";
        // Bound work before sanitizing a title from a large, untrusted page.
        if (name.length()>256) name=name.substring(0,Character.isHighSurrogate(name.charAt(255))?255:256);
        String s=name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}\\p{Cf}]"," ").replaceAll("\\s+"," ").trim();
        s=s.replaceFirst("(?i)\\.(mp4|m4v|mov|ts|m3u8|webm)$","").replaceAll("^[. ]+|[. ]+$","");
        if (s.isEmpty()) s="网页视频";
        if (s.matches("(?i)(con|prn|aux|nul|com[0-9]|lpt[0-9])(\\..*)?")) s="_"+s;
        while (s.getBytes(StandardCharsets.UTF_8).length>206 || s.length()>110)
            s=s.substring(0,s.offsetByCodePoints(s.length(),-1));
        s=s.replaceFirst("[. ]+$","");
        return s.isEmpty()?"网页视频":s;
    }
    public static String link(String text) throws Problem {
        text=text==null?"":text.trim();
        Matcher m=Pattern.compile("(?i)https?://[^\\s<>\"'，。；！、【】（）]+").matcher(text);
        if (m.find()) return checked(m.group().replaceFirst("[.,;!?）)]+$","")).toExternalForm();
        if (text.matches("(?i)(?:www\\.|m\\.)?(?:bilibili\\.com|b23\\.tv)/\\S+")) return link("https://"+text);
        m=Pattern.compile("(?i)\\b(BV[0-9a-z]{10}|av[0-9]{1,16})\\b").matcher(text);
        if (m.find()) {
            String code=m.group(1);
            return "https://www.bilibili.com/video/"+(code.regionMatches(true,0,"BV",0,2)?"BV":"av")+code.substring(2)+"/";
        }
        throw new Problem("请粘贴以 https:// 或 http:// 开头的网页链接，也可以输入 BV 号。");
    }
    static URL checked(String value) throws Problem {
        try {
            URL u=new URL(value);
            String protocol=u.getProtocol();
            if (("http".equals(protocol)||"https".equals(protocol)) && !u.getHost().isEmpty()
                    && u.getUserInfo()==null && value.length()<=16384 && !value.contains("\\")
                    && !Pattern.compile("[\\r\\n\\x00]").matcher(value).find()) return u;
        } catch (MalformedURLException ignored) {}
        throw new Problem("链接格式有误，仅支持 HTTP 和 HTTPS。");
    }
    static String join(String base,String relative) throws IOException {
        if (relative==null || relative.trim().isEmpty()) throw new Problem("没有找到媒体链接。");
        return checked(new URL(checked(base),relative.trim().replace(" ","%20")).toExternalForm()).toExternalForm();
    }
    static boolean domain(String host,String parent) {
        host=host.toLowerCase(Locale.ROOT);
        return host.equals(parent) || host.endsWith("."+parent);
    }
    static boolean bili(String host) {
        return domain(host,"bilibili.com") || domain(host,"b23.tv") || domain(host,"bilibili.tv");
    }
    static void checkDestination(URL to,String source) throws IOException {
        if (source==null) return;
        URL from=checked(source);
        if (from.getProtocol().equalsIgnoreCase("https") && to.getProtocol().equalsIgnoreCase("http"))
            throw new Problem("网页提供了不安全的降级链接，已停止。");
        if (from.getHost().equalsIgnoreCase(to.getHost())) return;
        for (InetAddress addr:InetAddress.getAllByName(to.getHost())) {
            if (addr.isAnyLocalAddress() || addr.isLoopbackAddress() || addr.isSiteLocalAddress()
                    || addr.isLinkLocalAddress() || addr.isMulticastAddress()
                    || (addr instanceof Inet6Address && (addr.getAddress()[0]&0xfe)==0xfc))
                throw new Problem("网页指向其他本地网络地址，已停止。");
        }
    }
    static class Response implements AutoCloseable {
        final HttpURLConnection conn;
        final String url,type;
        final long length;
        final Control control;
        private InputStream input;
        Response(HttpURLConnection c,Control token) {
            conn=c; control=token; url=c.getURL().toString();
            String mime=c.getContentType();
            type=mime==null?"":mime.toLowerCase(Locale.ROOT).split(";")[0].trim();
            length="gzip".equalsIgnoreCase(c.getContentEncoding())?-1:c.getContentLengthLong();
        }
        InputStream stream() throws IOException {
            if (input==null) {
                input=conn.getInputStream();
                if ("gzip".equalsIgnoreCase(conn.getContentEncoding())) input=new GZIPInputStream(input);
            }
            return input;
        }
        String text() throws IOException {
            ByteArrayOutputStream b=new ByteArrayOutputStream();
            byte[] buf=new byte[32768];
            for (int n;(n=stream().read(buf))!=-1;) {
                control.check();
                if (b.size()+n>8*1024*1024) throw new Problem("页面过大，请直接粘贴视频或播放列表链接。");
                b.write(buf,0,n);
            }
            return b.toString("UTF-8").replaceFirst("^\uFEFF","");
        }
        public void close() {
            if (input!=null) try { input.close(); } catch (IOException ignored) {}
            conn.disconnect();
            if (control.active==conn) control.active=null;
        }
    }
    static Response get(String value,String referer,Control control) throws IOException {
        URL next=checked(value);
        String source=referer;
        for (int redirect=0;redirect<7;redirect++) {
            control.check();
            checkDestination(next,source);
            HttpURLConnection c=(HttpURLConnection)next.openConnection();
            control.active=c;
            try {
                c.setConnectTimeout(15000); c.setReadTimeout(26000);
                c.setRequestProperty("User-Agent",UA);
                c.setRequestProperty("Accept","*/*");
                c.setRequestProperty("Accept-Encoding","identity");
                c.setRequestProperty("Accept-Language","zh-CN,zh;q=0.9");
                if (bili(next.getHost()) || domain(next.getHost(),"bilivideo.com") || domain(next.getHost(),"bilivideo.cn"))
                    c.setRequestProperty("Referer","https://www.bilibili.com/");
                else if (referer!=null) {
                    URL ref=checked(referer);
                    String origin=ref.getProtocol()+"://"+ref.getAuthority()+"/";
                    c.setRequestProperty("Referer",origin);
                }
                c.setInstanceFollowRedirects(false);
                control.check();
                int status=c.getResponseCode();
                if (status==301 || status==302 || status==303 || status==307 || status==308) {
                    String loc=c.getHeaderField("Location");
                    source=next.toString();
                    next=checked(join(source,loc));
                    if (domain(c.getURL().getHost(),"b23.tv") && "m.bilibili.com".equalsIgnoreCase(next.getHost())
                            && next.getPath().startsWith("/video/"))
                        next=checked("https://www.bilibili.com"+next.getFile());
                    c.disconnect(); continue;
                }
                if (status!=200 && status!=206) {
                    if (status==403 || status==412 || status==401 || status==429)
                        throw new Problem("网站拒绝了访问（HTTP "+status+"）。请确认视频可公开访问，稍后再试。");
                    throw new Problem("网络请求失败（HTTP "+status+"）。请检查链接是否有效。");
                }
                return new Response(c,control);
            } catch (IOException | RuntimeException ex) { c.disconnect(); throw ex; }
        }
        throw new Problem("链接重定向次数过多。");
    }
    public static String error(Throwable error) {
        if (error instanceof Problem) return error.getMessage();
        if (error instanceof InterruptedIOException) return "连接超时，请检查网络后重试。";
        if (error instanceof UnknownHostException || error instanceof ConnectException) return "无法连接网站，请检查网络或网址。";
        if (error instanceof javax.net.ssl.SSLException) return "安全连接失败，请检查设备时间或网络。";
        if (error instanceof SecurityException || error instanceof FileNotFoundException
                || error instanceof java.nio.file.AccessDeniedException) return "文件夹不可写或权限已失效，请在设置中重新选择。";
        if (error instanceof NoRouteToHostException) return "网络不可达，请检查设备连接。";
        if (error instanceof IOException) return "读取或保存失败，请检查可用空间、网络与下载目录。";
        return "无法处理该视频，请重新解析或改用其他清晰度。";
    }
    public static Video resolve(String text,Control control) throws IOException {
        return Resolver.resolve(link(text),control);
    }
    static boolean mediaHeader(byte[] data,int n,String ext) {
        if (n<8) return false;
        if (ext.equals("webm")) return (data[0]&255)==26 && (data[1]&255)==69 && (data[2]&255)==223 && (data[3]&255)==163;
        if (ext.equals("ts")) return (data[0]&255)==71 || new String(data,0,3,StandardCharsets.US_ASCII).equals("ID3");
        String tag=new String(data,4,4,StandardCharsets.US_ASCII);
        return Arrays.asList("ftyp","moov","moof","styp","wide","free","mdat","sidx","skip").contains(tag);
    }
    private static long transfer(String url,String page,String ext,OutputStream out,Control token,
                                 String phase,int start,int end,long base,Reporter report) throws IOException {
        long count=0;
        try (Response r=get(url,page,token)) {
            if (r.type.startsWith("text/") || r.type.contains("json") || r.type.contains("xml"))
                throw new Problem("服务器返回了网页或错误信息，未保存为视频。");
            if (r.conn.getResponseCode()==206) {
                String range=r.conn.getHeaderField("Content-Range");
                if (range==null || !range.equals("bytes 0-"+(r.length-1)+"/"+r.length))
                    throw new Problem("网站只返回了部分视频，请重新解析。");
            }
            InputStream in=r.stream();
            byte[] head=new byte[16];
            int read=0;
            while (read<head.length) {
                int n=in.read(head,read,head.length-read);
                if (n<0) break;
                read+=n;
            }
            if (!mediaHeader(head,read,ext)) throw new Problem("返回内容不符合视频格式，未保存文件。");
            out.write(head,0,read); count=read;
            byte[] buf=new byte[131072];
            long last=0;
            for (int n;(n=in.read(buf))!=-1;) {
                token.check(); out.write(buf,0,n); count+=n;
                long now=System.nanoTime();
                if (now-last>150000000L) {
                    int pct=r.length>0 ? start+(int)((end-start)*(count/(double)r.length)) : (start==0?-1:start);
                    report.update(phase,pct,base+count); last=now;
                }
            }
            if (r.length>=0 && r.length!=count) throw new Problem("视频传输不完整，请重新下载。");
            token.check();
        }
        return count;
    }
    /** Output is an exclusively-owned temporary file. The caller publishes it only after success. */
    public static void download(Video video,Format format,File file,Mux mux,Control token,Reporter report) throws Exception {
        token.check();
        long total=0;
        boolean split=format.audio!=null;
        File picture=split ? File.createTempFile("video-",".m4s",file.getParentFile()):file;
        File sound=null;
        try {
            report.update("正在连接",0,0);
            try (OutputStream out=new BufferedOutputStream(new FileOutputStream(picture))) {
                int count=format.parts.size(), end=split?75:98;
                for (int i=0;i<count;i++) {
                    token.check();
                    String name=count==1?"下载视频":"下载分段 "+(i+1)+" / "+count;
                    total+=transfer(format.parts.get(i),video.page,format.extension,out,token,name,
                        i*end/count,(i+1)*end/count,total,report);
                    if (count==1 || i%5==4) report.update(name,(i+1)*end/count,total);
                }
            }
            if (split) {
                sound=File.createTempFile("audio-",".m4s",file.getParentFile());
                try (OutputStream out=new BufferedOutputStream(new FileOutputStream(sound))) {
                    total+=transfer(format.audio,video.page,"mp4",out,token,"下载音频",75,91,total,report);
                }
                token.check(); report.update("合并音视频",92,total);
                try { mux.combine(picture,sound,file,token); }
                catch (Exception err) {
                    token.check();
                    Problem problem=new Problem("音视频合并失败，请尝试其他清晰度或格式。");
                    problem.initCause(err); throw problem;
                }
            }
            token.check();
            if (file.length()<16) throw new Problem("未收到完整视频。");
            report.update("正在保存",99,file.length());
        } finally {
            if (split) Files.deleteIfExists(picture.toPath());
            if (sound!=null) Files.deleteIfExists(sound.toPath());
        }
    }
}
