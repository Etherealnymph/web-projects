package harbor;

import com.formdev.flatlaf.*;
import java.awt.*;
import java.awt.datatransfer.DataFlavor;
import java.awt.event.*;
import java.awt.geom.*;
import java.io.*;
import java.nio.file.*;
import java.util.concurrent.*;
import javax.swing.*;
import javax.swing.border.EmptyBorder;
import javax.swing.event.*;
import static harbor.Harbor.*;

public final class DesktopApp {
    final Settings config=new Settings();
    JFrame window;
    private final ImageIcon logo=new ImageIcon(DesktopApp.class.getResource("/mark.png"));
    private final ScheduledExecutorService watcher=Executors.newSingleThreadScheduledExecutor(r->{
        Thread t=new Thread(r,"appearance"); t.setDaemon(true); return t;
    });
    private final ExecutorService work=Executors.newSingleThreadExecutor(r->{
        Thread t=new Thread(r,"transfer"); t.setDaemon(true);return t;
    });
    private Color surface,base,ink,muted,line,blue,tint,good,bad;
    boolean dark;
    private int fontSize=15;
    private String message="粘贴公开的视频链接，解析后可选择清晰度。";
    private int status=0,pct=0;
    private Control control;
    private boolean busy=false;
    private boolean parsing=false;
    private Video current;
    private Path finished;
    private String submitted="";
    JTextField input=new JTextField(),name=new JTextField();
    JComboBox<Format> quality=new JComboBox<>();
    JButton analyze,save,cancel;
    private JLabel notice,site,destination;
    private JPanel body,metadata,log;
    JProgressBar progress=new JProgressBar(0,100);
    JDialog options;
    private boolean closing;

    public static void main(String[] args) {
        System.setProperty("java.net.useSystemProxies","true");
        SwingUtilities.invokeLater(()->new DesktopApp().start(true));
    }
    void start(boolean visible) {
        applyLook();
        input.updateUI(); name.updateUI(); quality.updateUI(); progress.updateUI();
        window=new JFrame("StreamHarbor · 网页视频下载");
        window.setDefaultCloseOperation(WindowConstants.DO_NOTHING_ON_CLOSE);
        window.addWindowListener(new WindowAdapter() {
            public void windowClosing(WindowEvent e) {
                if (busy) {
                    if (JOptionPane.showConfirmDialog(window,"任务仍在运行，确认取消并退出？","退出",
                        JOptionPane.YES_NO_OPTION)!=JOptionPane.YES_OPTION) return;
                    closing=true; cancelJob(); return;
                }
                exit();
            }
        });
        window.setIconImage(logo.getImage());
        window.setMinimumSize(new Dimension(820,600));
        input.addActionListener(e -> resolveLink());
        input.getDocument().addDocumentListener(new DocumentListener(){
            public void insertUpdate(DocumentEvent e){invalidateResult();}
            public void removeUpdate(DocumentEvent e){invalidateResult();}
            public void changedUpdate(DocumentEvent e){invalidateResult();}
        });
        build();
        String[] wh=config.size.split(" × ");
        Rectangle max=GraphicsEnvironment.getLocalGraphicsEnvironment().getMaximumWindowBounds();
        int w=1000,h=760;
        try {w=Integer.parseInt(wh[0]); h=Integer.parseInt(wh[1]);} catch(RuntimeException ignore){}
        window.setSize(Math.min(max.width,w),Math.min(max.height,h));
        window.setLocationRelativeTo(null);
        window.validate();
        if (visible) {
            window.setVisible(true);
            input.requestFocusInWindow();
            watcher.scheduleWithFixedDelay(()->{
                if (!"跟随系统".equals(config.theme)) return;
                final boolean system=Settings.systemDark();
                SwingUtilities.invokeLater(()->{
                    if ("跟随系统".equals(config.theme) && dark!=system && window.isDisplayable()) refreshLook();
                });
            },3,4,TimeUnit.SECONDS);
        }
    }
    void exit() {
        watcher.shutdownNow(); work.shutdown();
        if (window!=null) window.dispose();
    }
    private void applyLook() {
        dark=config.theme.equals("夜间") || (config.theme.equals("跟随系统")&&Settings.systemDark());
        if (dark) FlatDarkLaf.setup(); else FlatLightLaf.setup();
        fontSize=config.font;
        surface=rgb(0xffffff,0x1b2132); base=rgb(0xf2f5fb,0x101522); ink=rgb(0x182443,0xeaf0ff);
        muted=rgb(0x62718e,0xabb8d1); line=rgb(0xdde4f2,0x313a50);
        blue=rgb(0x425fd4,0x9fafff); tint=rgb(0xeef2ff,0x293354);
        good=rgb(0x097d68,0x57dfbe); bad=rgb(0xbc3955,0xff97a7);
        UIManager.put("defaultFont",font(0,false));
        UIManager.put("Button.arc",17); UIManager.put("Component.arc",17);
        UIManager.put("TextComponent.arc",17); UIManager.put("ProgressBar.arc",10);
        UIManager.put("Component.focusWidth",1); UIManager.put("Component.focusColor",blue);
        UIManager.put("Component.borderColor",line);
        UIManager.put("Button.background",surface);
        UIManager.put("ComboBox.background",surface);
        UIManager.put("ComboBox.disabledBackground",base);
        UIManager.put("TextField.inactiveBackground",base);
        UIManager.put("FileChooser.openButtonText","打开");
        UIManager.put("FileChooser.cancelButtonText","取消");
        UIManager.put("TextField.background",surface);
        UIManager.put("OptionPane.yesButtonText","确定"); UIManager.put("OptionPane.noButtonText","取消");
        UIManager.put("OptionPane.okButtonText","确定"); UIManager.put("OptionPane.cancelButtonText","取消");
    }
    private void refreshLook() {
        applyLook();
        for (Window w:Window.getWindows()) if (w.isDisplayable()) SwingUtilities.updateComponentTreeUI(w);
        build();
        if (options!=null && options.isShowing()) { options.dispose(); settings(); }
    }
    private Color rgb(int light,int night){ return new Color(dark?night:light); }
    Font font(int delta,boolean bold) { return new Font("Microsoft YaHei UI",bold?Font.BOLD:Font.PLAIN,fontSize+delta); }
    private JPanel transparent(LayoutManager layout) { JPanel p=new JPanel(layout);p.setOpaque(false);return p; }
    private JPanel row(int gap) {return transparent(new FlowLayout(FlowLayout.LEFT,gap,0));}
    private JPanel column() {JPanel p=transparent(null);p.setLayout(new BoxLayout(p,BoxLayout.Y_AXIS));return p;}
    private JLabel label(String text,int delta,boolean bold,Color fg) {
        JLabel l=new JLabel(); l.putClientProperty("html.disable",true);
        l.setText(text);l.setFont(font(delta,bold));l.setForeground(fg);return l;
    }
    private JButton button(String text,boolean primary,Runnable run) {
        JButton b=new JButton(text);
        b.setFont(font(0,true));b.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        b.setForeground(primary?Color.WHITE:blue); b.setBackground(primary?new Color(0x506ae6):tint);
        b.setMargin(new Insets(8,15,8,15));
        b.putClientProperty("JButton.buttonType",primary?"roundRect":null);
        b.addActionListener(e->run.run()); return b;
    }
    private class Card extends JPanel {
        boolean hero;
        Card(boolean hero,int pad) {
            super(new BorderLayout(14,14));this.hero=hero;setOpaque(false);
            setBorder(new EmptyBorder(pad,pad,pad,pad));
        }
        protected void paintComponent(Graphics raw) {
            super.paintComponent(raw);
            Graphics2D g=(Graphics2D)raw.create();
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);
            int w=getWidth(),h=getHeight();
            Shape border=new RoundRectangle2D.Double(.5,.5,w-1,h-1,28,28);
            if (hero) g.setPaint(new LinearGradientPaint(0,0,w,h,new float[]{0,.52f,1},
                new Color[]{new Color(0x155fb5),new Color(0x475ed1),new Color(0x7255bf)}));
            else g.setPaint(surface);
            g.fill(border);
            if (hero) {
                g.clip(border);g.setColor(new Color(255,255,255,43));
                for (int j=0;j<15;j++) {
                    Path2D wave=new Path2D.Double();
                    wave.moveTo(w*.38,h+30+j*2);
                    wave.curveTo(w*.64,h*.07+j*10,w*.78,-70+j*5,w+40,h*.56+j*4);
                    g.draw(wave);
                }
            } else {g.setColor(line);g.draw(border);}
            g.dispose();
        }
    }
    private static void block(JPanel parent,JComponent comp,int top,int height) {
        parent.add(Box.createVerticalStrut(top)); comp.setAlignmentX(0);
        comp.setMaximumSize(new Dimension(Integer.MAX_VALUE,height));comp.setPreferredSize(new Dimension(0,height));
        comp.setMinimumSize(new Dimension(0,height));parent.add(comp);
    }
    private void field(JTextField f,String hint) {
        f.setFont(font(0,false)); f.setMargin(new Insets(7,12,7,12));
        f.putClientProperty("JTextField.placeholderText",hint);
        f.setForeground(ink);f.setBackground(surface);
    }
    private void build() {
        window.setBackground(base);window.getRootPane().setBackground(base);
        JPanel page=new JPanel(new BorderLayout());page.setBackground(base);
        JPanel head=new JPanel(new BorderLayout());
        head.setBackground(surface);head.setBorder(new EmptyBorder(14,30,14,30));
        JPanel brand=row(9);
        brand.add(new JLabel(new ImageIcon(logo.getImage().getScaledInstance(37,37,Image.SCALE_SMOOTH))));
        JLabel product=label("StreamHarbor",7,true,ink);product.setFont(new Font("Segoe UI",Font.BOLD,fontSize+8));
        brand.add(product);brand.add(label("  /  网页视频下载",-1,false,muted));
        head.add(brand,BorderLayout.WEST);
        JPanel tasks=row(8);
        tasks.add(button("打开下载目录",false,()->folder(config.folder)));
        tasks.add(button("设置",false,this::settings));
        head.add(tasks,BorderLayout.EAST);page.add(head,BorderLayout.NORTH);
        body=column();body.setBorder(new EmptyBorder(0,30,12,30));
        JPanel starter=new Card(true,24);
        JPanel caption=transparent(new BorderLayout());
        caption.add(label("新建下载",6,true,Color.WHITE),BorderLayout.WEST);
        caption.add(label("哔哩哔哩    /    网页视频    /    直链    /    HLS 点播",-1,false,new Color(0xe4efff)),BorderLayout.EAST);
        starter.add(caption,BorderLayout.NORTH);
        JPanel line1=transparent(new BorderLayout(8,0));
        field(input,"粘贴视频网址、分享文字或 BV 号");
        line1.add(input,BorderLayout.CENTER);
        JPanel act=row(7);
        act.add(button("粘贴",false,this::paste));
        analyze=button("解析链接",false,this::resolveLink);
        analyze.setBackground(Color.WHITE);analyze.setForeground(new Color(0x4055bf));
        act.add(analyze);
        line1.add(act,BorderLayout.EAST);
        starter.add(line1,BorderLayout.CENTER);
        block(body,starter,22,138+(fontSize-15)*3);
        JPanel detail=new Card(false,21);
        JPanel bar=transparent(new BorderLayout());
        bar.add(label("视频信息",2,true,ink),BorderLayout.WEST);
        site=label("",-1,false,blue);bar.add(site,BorderLayout.EAST);detail.add(bar,BorderLayout.NORTH);
        metadata=column();
        field(name,"解析成功后可更改文件名");
        JPanel form=transparent(new BorderLayout(14,0));
        JPanel f1=transparent(new BorderLayout(6,5));
        f1.add(label("文件名",-2,false,muted),BorderLayout.NORTH);f1.add(name);
        JPanel f2=transparent(new BorderLayout(6,5));
        f2.add(label("画质和格式",-2,false,muted),BorderLayout.NORTH);
        quality.setFont(font(-1,false));quality.setForeground(ink);quality.setBackground(surface);
        quality.setPreferredSize(new Dimension(283,38)); f2.add(quality);
        form.add(f1);form.add(f2,BorderLayout.EAST);
        block(metadata,form,0,67+(fontSize-15)*2);
        JPanel path=transparent(new BorderLayout(12,0));
        path.add(label("保存位置",-1,false,muted),BorderLayout.WEST);
        destination=label(config.folder.toString(),-1,false,ink);destination.setToolTipText(config.folder.toString());
        path.add(destination);path.add(button("更改",false,this::settings),BorderLayout.EAST);
        block(metadata,path,10,38);
        progress.setForeground(new Color(0x6179ef));progress.setBackground(line);
        progress.setBorder(null);
        block(metadata,progress,9,6);
        detail.add(metadata);
        JPanel bottom=transparent(new BorderLayout(10,0));notice=label("",-1,false,muted);bottom.add(notice);
        JPanel right=row(6);
        cancel=button("取消",false,this::cancelJob);right.add(cancel);
        save=button("开始下载",true,this::downloadNow); right.add(save);
        bottom.add(right,BorderLayout.EAST);detail.add(bottom,BorderLayout.SOUTH);
        block(body,detail,16,274+(fontSize-15)*4);
        log=column();history();
        body.add(Box.createVerticalStrut(16));log.setAlignmentX(0);body.add(log);
        JPanel footer=transparent(new BorderLayout());
        footer.add(label("请仅下载你拥有或获准保存的内容。",-2,false,muted));
        footer.add(label("StreamHarbor  "+VERSION,-2,false,muted),BorderLayout.EAST);
        block(body,footer,13,24);
        JPanel inner=transparent(new BorderLayout()); inner.add(body,BorderLayout.NORTH);
        JScrollPane scroll=new JScrollPane(inner,ScrollPaneConstants.VERTICAL_SCROLLBAR_AS_NEEDED,ScrollPaneConstants.HORIZONTAL_SCROLLBAR_NEVER);
        scroll.setBorder(null);scroll.getViewport().setBackground(base);scroll.getVerticalScrollBar().setUnitIncrement(21);
        page.add(scroll);window.setContentPane(page);
        state(); page.revalidate();page.repaint();
    }
    private void history() {
        log.removeAll();
        JPanel recent=new Card(false,20);
        JPanel heading=transparent(new BorderLayout());
        heading.add(label("最近下载",2,true,ink),BorderLayout.WEST);
        if (!config.history.isEmpty()) heading.add(button("清空记录",false,()->{
            if (JOptionPane.showConfirmDialog(window,"清空列表后，已下载的文件仍会保留。","清空记录",JOptionPane.YES_NO_OPTION)==JOptionPane.YES_OPTION) {
                config.history.clear(); config.save();history();
            }
        }),BorderLayout.EAST);
        recent.add(heading,BorderLayout.NORTH);
        JPanel entries=column();
        int h=82;
        if (config.history.isEmpty()) {
            JPanel empty=transparent(new BorderLayout(16,0));
            empty.setBorder(new EmptyBorder(0,4,0,4));
            empty.add(label("还没有下载记录。完成后可在这里打开文件或所在目录。",-1,false,muted));
            block(entries,empty,0,43);h+=38;
        } else {
            for (Path file:config.history) {
                JPanel record=transparent(new BorderLayout(10,0));
                JLabel item=label(file.getFileName().toString(),-1,true,ink);item.setToolTipText(file.toString());
                record.add(item);
                JPanel actions=row(5);
                actions.add(button("打开文件",false,()->open(file)));
                actions.add(button("所在目录",false,()->open(file.getParent())));
                record.add(actions,BorderLayout.EAST);block(entries,record,4,46);h+=50;
            }
            h+=18;
        }
        recent.add(entries);
        block(log,recent,0,h);log.revalidate();log.repaint();
    }
    private void paste() {
        if (busy) return;
        try {
            String text=(String)Toolkit.getDefaultToolkit().getSystemClipboard().getData(DataFlavor.stringFlavor);
            input.setText(text.trim()); input.setCaretPosition(0);input.requestFocusInWindow();
        } catch(Exception e) {info("剪贴板中没有可粘贴的文字。",2,0);}
    }
    private void open(Path path) {
        try { Desktop.getDesktop().open(path.toFile()); }
        catch (Exception e) { JOptionPane.showMessageDialog(window,"无法打开，请确认文件仍然存在并已安装对应的播放器。","打开失败",JOptionPane.WARNING_MESSAGE); }
    }
    private void folder(Path dir) {
        try { Files.createDirectories(dir); open(dir); }
        catch(IOException e){info("无法创建下载目录，请在设置中重新选择。",2,0);}
    }
    private void invalidateResult() {
        if (busy || input.getText().trim().equals(submitted)) return;
        current=null;finished=null;name.setText(""); quality.removeAllItems();
        info("粘贴公开的视频链接，解析后可选择清晰度。",0,0);
    }
    private void state() {
        if (notice==null) return;
        notice.setText(message);notice.setToolTipText(message);
        notice.setForeground(status==1?good:status==2?bad:muted);
        site.setText(current!=null?current.site:"等待解析");
        input.setEnabled(!busy); analyze.setEnabled(!busy);analyze.setText(parsing?"解析中…":"解析链接");
        name.setEnabled(!busy && current!=null); quality.setEnabled(!busy && current!=null);
        save.setEnabled(!busy && current!=null);
        cancel.setVisible(busy);cancel.setEnabled(busy && !control.cancelled());
        save.setText(busy&&!parsing?"下载中…":"开始下载");
        progress.setIndeterminate(busy&&pct<0);progress.setValue(Math.max(0,pct));
    }
    void info(String msg,int mode,int percent){ message=msg;status=mode;pct=percent;state(); }
    void cancelJob() {
        if (!busy) return;
        control.cancel();info("正在取消…",0,0);
    }
    private void fail(Throwable err) {
        busy=false;parsing=false;
        info(control.cancelled()?"已取消任务。":Harbor.error(err),control.cancelled()?0:2,0);
        if (closing) exit();
    }
    void resolveLink() {
        if (busy) return;
        submitted=input.getText().trim();
        current=null;finished=null;
        name.setText("");quality.removeAllItems();
        control=new Control();busy=true;parsing=true;info("正在获取公开播放信息…",0,-1);
        work.submit(()->{
            try {
                Video result=resolve(submitted,control);
                SwingUtilities.invokeLater(()->{
                    if (control.cancelled()){fail(new Cancelled());return;}
                    current=result;busy=false;parsing=false;
                    name.setText(result.title);name.setCaretPosition(0);
                    for (Format f:result.options) quality.addItem(f);
                    info("已找到 "+result.options.size()+" 个可用选项。",1,0);
                });
            } catch(Exception e){ SwingUtilities.invokeLater(()->fail(e)); }
        });
    }
    void downloadNow() {
        if (busy || current==null || quality.getSelectedIndex()<0) return;
        finished=null;
        final String filename=clean(name.getText().isBlank()?current.title:name.getText());
        final Format f=(Format)quality.getSelectedItem();
        final Path dir=config.folder;
        final Video video=current;
        control=new Control();busy=true;info("准备下载…",0,-1);
        work.submit(()->{
            try {
                Files.createDirectories(dir);
                Path tmp=Files.createTempFile(dir,".streamharbor-",".part");
                final Path saved;
                try {
                    Harbor.download(video,f,tmp.toFile(),new DesktopMux(),control,(s,n,b)->SwingUtilities.invokeLater(()->{
                        if (!control.cancelled()) info(s+"  ·  "+units(b)+(n>=0?"  ·  "+n+"%":""),0,n);
                    }));
                    control.check();
                    saved=Settings.publish(tmp,dir,filename,f.extension);
                } finally { Files.deleteIfExists(tmp); }
                SwingUtilities.invokeLater(()->{
                    busy=false; finished=saved;
                    config.history.add(0,saved);while (config.history.size()>30) config.history.remove(30);
                    boolean stored=config.save();history();
                    info(stored?"已保存  ·  "+saved.getFileName():"文件已保存，但记录写入失败。",1,100);
                    if (closing) exit();
                });
            } catch(Exception e){ SwingUtilities.invokeLater(()->fail(e)); }
        });
    }

    private JPanel settingRow(String text,JComponent field) {
        JPanel p=transparent(new BorderLayout(18,0));
        p.add(label(text,0,true,ink),BorderLayout.WEST);field.setPreferredSize(new Dimension(230,42));
        p.add(field,BorderLayout.EAST);return p;
    }
    void settings() { createSettings().setVisible(true); }
    JDialog createSettings() {
        options=new JDialog(window,"设置",Dialog.ModalityType.APPLICATION_MODAL);
        JDialog dlg=options;
        dlg.setIconImage(logo.getImage());dlg.setDefaultCloseOperation(WindowConstants.DISPOSE_ON_CLOSE);
        JPanel panel=column();panel.setBackground(surface);panel.setOpaque(true);
        panel.setBorder(new EmptyBorder(22,26,24,26));
        block(panel,label("下载设置",5,true,ink),0,36);
        block(panel,label("视频保存位置",0,true,ink),18,28);
        JTextField location=new JTextField(config.folder.toString());
        field(location,"选择下载文件夹");
        location.setCaretPosition(0);
        JPanel pick=transparent(new BorderLayout(8,0));
        pick.add(location);
        pick.add(button("选择文件夹",false,()->{
            JFileChooser dialog=new JFileChooser(location.getText());
            dialog.setFileSelectionMode(JFileChooser.DIRECTORIES_ONLY);
            dialog.setAcceptAllFileFilterUsed(false);
            dialog.setDialogTitle("选择视频保存位置");
            if (dialog.showDialog(dlg,"选择文件夹")==JFileChooser.APPROVE_OPTION)
                location.setText(dialog.getSelectedFile().getAbsolutePath());
        }),BorderLayout.EAST);
        block(panel,pick,6,44);
        block(panel,label("更改后对新任务生效，遇到同名文件会自动编号。",-2,false,muted),8,25);
        JComboBox<String> theme=new JComboBox<>(new String[]{"跟随系统","日间","夜间"});
        theme.setSelectedItem(config.theme);
        JComboBox<Integer> font=new JComboBox<>(new Integer[]{13,14,15,16,17,18,19});font.setSelectedItem(config.font);
        JComboBox<String> size=new JComboBox<>(new String[]{"880 × 670","1000 × 760","1160 × 820","1280 × 900","1440 × 960"});
        size.setSelectedItem(config.size);
        block(panel,settingRow("外观主题",theme),20,40);
        block(panel,settingRow("字体大小",font),12,40);
        block(panel,settingRow("默认窗口大小",size),12,40);
        block(panel,label("窗口大小将在下次启动时生效。",-2,false,muted),7,25);
        JPanel release=transparent(new BorderLayout(12,0));
        release.add(label("版本号  "+VERSION+"      更新日期  "+RELEASE_DATE,-1,false,ink));
        release.add(button("检查更新",false,()->{
            Path launcher=Paths.get(System.getProperty("java.home")).getParent().resolve("StreamHarbor.exe");
            try {
                if (!Files.isRegularFile(launcher)) throw new IOException();
                new ProcessBuilder(launcher.toString(),"--check-updates",Long.toString(ProcessHandle.current().pid()))
                    .directory(launcher.getParent().toFile()).start();
            } catch (IOException | SecurityException ex) {
                JOptionPane.showMessageDialog(dlg,"无法打开更新窗口，请先完整解压 Windows 安装包。");
            }
        }),BorderLayout.EAST);
        block(panel,release,8,Math.max(42,release.getPreferredSize().height+4));
        JPanel actions=transparent(new FlowLayout(FlowLayout.RIGHT,6,0));
        actions.add(button("作者 Etherealnymph ↗",false,()->{
            try { Desktop.getDesktop().browse(java.net.URI.create(AUTHOR_URL)); }
            catch (IOException | UnsupportedOperationException | SecurityException e) {
                JOptionPane.showMessageDialog(dlg,"无法打开浏览器，请访问 "+AUTHOR_URL);
            }
        }));
        actions.add(button("取消",false,dlg::dispose));
        actions.add(button("保存设置",true,()->{
            try {
                if (location.getText().trim().isEmpty()) throw new IOException();
                Path path=Paths.get(location.getText().trim()).toAbsolutePath().normalize();
                Files.createDirectories(path);
                Path probe=Files.createTempFile(path,".harbor-test-",".tmp"); Files.delete(probe);
                config.folder=path;
            } catch(IOException | InvalidPathException | SecurityException err) {
                JOptionPane.showMessageDialog(dlg,"该文件夹不可写，请检查路径或选择其他位置。","目录不可用",JOptionPane.WARNING_MESSAGE);return;
            }
            config.theme=String.valueOf(theme.getSelectedItem());
            config.font=(Integer)font.getSelectedItem();
            config.size=String.valueOf(size.getSelectedItem());
            boolean stored=config.save();
            dlg.dispose();refreshLook();
            if (!busy) info(stored?"设置已保存。":"设置仅在本次运行中有效，请检查配置目录权限。",stored?1:2,pct);
        }));
        block(panel,actions,22,Math.max(48,actions.getPreferredSize().height+6));
        // Size against the monitor containing the owner, including negative monitor coordinates.
        GraphicsConfiguration monitor=window.getGraphicsConfiguration();
        Rectangle work=new Rectangle(monitor.getBounds());
        Insets safe=Toolkit.getDefaultToolkit().getScreenInsets(monitor);
        work.x+=safe.left+10;work.y+=safe.top+10;
        work.width-=safe.left+safe.right+20;work.height-=safe.top+safe.bottom+20;
        Dimension bodySize=new Dimension(Math.max(566,config.font*34),panel.getPreferredSize().height);
        panel.setPreferredSize(bodySize);
        JScrollPane scroll=new JScrollPane(panel);
        scroll.setBorder(null);scroll.getViewport().setBackground(surface);
        scroll.getVerticalScrollBar().setUnitIncrement(18);
        dlg.setContentPane(scroll);dlg.pack();
        int width=Math.min(work.width,dlg.getWidth()+16),height=Math.min(work.height,dlg.getHeight()+6);
        Rectangle anchor=window.getBounds();
        int x=Math.max(work.x,Math.min(work.x+work.width-width,anchor.x+(anchor.width-width)/2));
        int y=Math.max(work.y,Math.min(work.y+work.height-height,anchor.y+(anchor.height-height)/2));
        dlg.setBounds(x,y,width,height);
        dlg.getRootPane().registerKeyboardAction(e->dlg.dispose(),KeyStroke.getKeyStroke(KeyEvent.VK_ESCAPE,0),JComponent.WHEN_IN_FOCUSED_WINDOW);
        return dlg;
    }
}
