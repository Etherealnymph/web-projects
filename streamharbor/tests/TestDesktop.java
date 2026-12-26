package harbor;
import javax.swing.*;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import javax.imageio.ImageIO;

public class TestDesktop {
    static DesktopApp app;
    static Path testHome;
    static void image(String name) {
        capture(app.window,app.window.getContentPane(),name);
    }
    static void capture(Window f,Container content,String name) {
        f.addNotify(); f.validate();
        BufferedImage snap=new BufferedImage(content.getWidth(),content.getHeight(),BufferedImage.TYPE_INT_RGB);
        Graphics g=snap.getGraphics();
        content.printAll(g); g.dispose();
        try {ImageIO.write(snap,"png",testHome.resolve(name+".png").toFile());}
        catch(IOException e) {throw new RuntimeException(e);}
    }
    static void visit(Container parent,java.util.List<Component> controls) {
        for (Component child:parent.getComponents()) {
            if (child instanceof JTextField || child instanceof JComboBox || child instanceof JButton) controls.add(child);
            else if (child instanceof Container) visit((Container)child,controls);
        }
    }
    static boolean hasRelease(Container root) {
        for (Component child:root.getComponents()) {
            if (child instanceof JLabel label && label.getText()!=null
                && label.getText().contains("版本号  1.0.3")
                && label.getText().contains("更新日期  2026-12-26")) return true;
            if (child instanceof Container && hasRelease((Container)child)) return true;
        }
        return false;
    }
    static void changeSettings() {
        JDialog d=app.createSettings();
        capture(d,d.getContentPane(),"settings");
        if (!hasRelease(d)) throw new AssertionError("release label");
        java.util.List<Component> controls=new java.util.ArrayList<>();
        visit(d,controls);
        int count=0;
        for(Component child:controls) {
            if (child instanceof JTextField) ((JTextField)child).setText(testHome.resolve("测试下载目录").toString());
            if (child instanceof JComboBox) ((JComboBox<?>)child).setSelectedItem(new Object[]{"日间",15,"1000 × 760"}[count++]);
        }
        for (Component child:controls) if (child instanceof JButton && "保存设置".equals(((JButton)child).getText())) {
            ((JButton)child).doClick();break;
        }
        Settings read=new Settings();
        if (d.isDisplayable() || count!=3 || !read.folder.endsWith("测试下载目录") || read.font!=15 || !read.theme.equals("日间")
                || !read.size.equals("1000 × 760")) throw new AssertionError("settings persistence");
    }
    static void await(boolean parsing) throws Exception {
        for(int i=0;i<100;i++) {
            Thread.sleep(80);
            final boolean[] complete={false};
            SwingUtilities.invokeAndWait(()->complete[0]=parsing?app.save.isEnabled():app.progress.getValue()==100);
            if (complete[0]) return;
        }
        throw new AssertionError("timeout");
    }
    public static void main(String[] args) throws Exception {
        try {
            testHome=Paths.get(".work","desktop-test").toAbsolutePath();
            Files.createDirectories(testHome);
            System.setProperty("harbor.home",testHome.toString());
            SwingUtilities.invokeAndWait(()->{
                app=new DesktopApp();
                app.config.size="1000 × 760";app.config.theme="日间";
                app.config.font=15;app.config.folder=testHome.resolve("默认目录");
                app.config.history.clear();
                app.start(false);
                changeSettings();image("main");
                app.input.setText(args[0]);app.analyze.doClick();
            });
            await(true);
            SwingUtilities.invokeAndWait(()->{image("resolved");app.save.doClick();});
            await(false);
            SwingUtilities.invokeAndWait(()-> { image("complete"); app.save.doClick(); });
            await(false);
            SwingUtilities.invokeAndWait(()->{
                if (app.config.history.size()!=2 || app.config.history.get(0).equals(app.config.history.get(1))) throw new AssertionError();
                app.exit();
                app=new DesktopApp();
                if(app.config.history.size()!=2 || !app.config.folder.endsWith("测试下载目录")) throw new AssertionError();
                app.config.size="880 × 670";app.config.font=19;app.config.theme="夜间";
                app.start(false);
                image("night");
                JDialog large=app.createSettings();capture(large,large.getContentPane(),"settings-night");
                java.util.List<Component> items=new java.util.ArrayList<>();
                visit(large,items);
                for (Component child:items) {
                    if (child instanceof JButton b && ("保存设置".equals(b.getText()) || b.getText().contains("Etherealnymph"))) {
                        Rectangle area=new Rectangle(child.getParent().getSize());
                        if(!area.contains(child.getBounds())) throw new AssertionError("clipped action "+b.getText());
                    }
                }
                large.dispose();
                app.exit();
            });
            System.out.println("Desktop integration passed");
        } finally {if (app!=null) SwingUtilities.invokeAndWait(app::exit);}
    }
}
