package harbor;

import java.nio.file.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.TimeUnit;

/** Persists completed file locations only. No page URL, cookie, or playlist is stored. */
final class Settings {
    final Path home;
    final ArrayList<Path> history=new ArrayList<>();
    String theme="跟随系统",size="1000 × 760";
    int font=15;
    Path folder;
    Settings() {
        String local=System.getenv("LOCALAPPDATA");
        if (local==null) local=System.getProperty("user.home");
        home=Paths.get(System.getProperty("harbor.home",Paths.get(local,"StreamHarbor").toString()));
        folder=Paths.get(System.getProperty("user.home"),"Downloads","StreamHarbor");
        Properties p=new Properties();
        try (InputStream in=Files.newInputStream(home.resolve("settings.properties"))) {
            p.load(in);
            folder=Paths.get(p.getProperty("output",folder.toString()));
            theme=p.getProperty("theme",theme); size=p.getProperty("size",size);
            font=Math.max(13,Math.min(19,Integer.parseInt(p.getProperty("font","15"))));
            for (int i=0;i<30;i++) {
                String entry=p.getProperty("item."+i);
                if (entry!=null) history.add(Paths.get(entry));
            }
        } catch (IOException | IllegalArgumentException ignored) {}
    }
    boolean save() {
        Properties p=new Properties();
        p.setProperty("theme",theme); p.setProperty("size",size); p.setProperty("output",folder.toString());
        p.setProperty("font",""+font);
        for(int i=0;i<Math.min(30,history.size());i++) p.setProperty("item."+i,history.get(i).toString());
        try {
            Files.createDirectories(home);
            Path staging=Files.createTempFile(home,"conf",".tmp");
            try (OutputStream out=Files.newOutputStream(staging)) { p.store(out,"StreamHarbor"); }
            Files.move(staging,home.resolve("settings.properties"),StandardCopyOption.REPLACE_EXISTING);
            return true;
        } catch(IOException err) {return false;}
    }
    static boolean systemDark() {
        if (!System.getProperty("os.name","").startsWith("Windows")) return false;
        try {
            String exe=Paths.get(System.getenv("SystemRoot"),"System32","reg.exe").toString();
            Process proc=new ProcessBuilder(exe,"query",
                "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize","/v","AppsUseLightTheme")
                .redirectErrorStream(true).start();
            if (!proc.waitFor(2,TimeUnit.SECONDS)) {proc.destroy(); return false;}
            try (BufferedReader in=new BufferedReader(new InputStreamReader(proc.getInputStream()))) {
                String s;
                while ((s=in.readLine())!=null) if (s.trim().endsWith("0x0")) return true;
            }
        } catch(Exception ignored) {}
        return false;
    }
    static Path publish(Path staging,Path dir,String title,String extension) throws IOException {
        String name=Harbor.clean(title);
        for(int i=0;i<10000;i++) {
            Path dest=dir.resolve(name+(i==0?"":" ("+i+")")+"."+extension);
            try {return Files.move(staging,dest);}
            catch (FileAlreadyExistsException duplicate) { /* Never overwrite an existing download. */ }
        }
        throw new Harbor.Problem("同名文件过多，请更改文件名。");
    }
}
