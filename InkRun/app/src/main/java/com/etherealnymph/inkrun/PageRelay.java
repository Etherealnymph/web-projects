package com.etherealnymph.inkrun;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.SystemClock;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

/** A browser receives only one immutable snapshot via its own loopback
 * origin. No path dispatch, directory access, or bridge to the editor. */
final class PageRelay implements Runnable {
    private final ServerSocket server;
    private final File html;
    private final String path="/"+UUID.randomUUID().toString()+"/page.html";
    private final String authority;
    private final long expires=SystemClock.elapsedRealtime()+10*60*1000;
    private PageRelay(File file)throws IOException {
        html=file;
        server=new ServerSocket(0,4,InetAddress.getByName("127.0.0.1"));
        server.setSoTimeout(4000);
        authority="127.0.0.1:"+server.getLocalPort();
    }
    static boolean open(Activity activity,Uri uri){
        PageRelay page=null;
        try {
            page=new PageRelay(PageProvider.resolve(activity,uri));
            Intent i=new Intent(Intent.ACTION_VIEW,Uri.parse("http://"+page.authority+page.path))
                .addCategory(Intent.CATEGORY_BROWSABLE);
            activity.startActivity(i);
            Thread t=new Thread(page,"InkRun-Browser");t.setDaemon(true);t.start();
            return true;
        } catch(IOException|RuntimeException e){
            if(page!=null)try{page.server.close();}catch(IOException ignored){}
            return false;
        }
    }
    private static String line(InputStream in)throws IOException {
        StringBuilder s=new StringBuilder();
        while(s.length()<8192){
            int c=in.read();if(c<0)throw new EOFException();
            if(c=='\n')return s.toString();
            if(c!='\r')s.append((char)c);
        }
        throw new IOException();
    }
    private void serve(Socket client)throws IOException{
        client.setSoTimeout(2200);
        BufferedInputStream in=new BufferedInputStream(client.getInputStream());
        String request=line(in);
        String host="";
        for(int i=0;i<75;i++){
            String h=line(in);
            if(h.length()==0)break;
            if(h.regionMatches(true,0,"Host:",0,5))host=h.substring(5).trim();
        }
        OutputStream out=client.getOutputStream();
        boolean head=request.startsWith("HEAD ");
        if(!host.equals(authority)||!request.startsWith((head?"HEAD ":"GET ")+path+" HTTP/1.")){
            out.write("HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n".getBytes(StandardCharsets.US_ASCII));
            return;
        }
        String headers="HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: "+html.length()+
            "\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n";
        out.write(headers.getBytes(StandardCharsets.US_ASCII));
        if(!head)try(FileInputStream src=new FileInputStream(html)){
            byte[] buffer=new byte[32768];int n;
            while((n=src.read(buffer))>0)out.write(buffer,0,n);
        }
        out.flush();
    }
    @Override public void run(){
        try{
            while(SystemClock.elapsedRealtime()<expires&&!server.isClosed()){
                try(Socket client=server.accept()){serve(client);}catch(IOException ignored){}
            }
        }finally{try{server.close();}catch(IOException ignored){}}
    }
}
