package com.etherealnymph.inkrun;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;

/** A worker can only receive input from the current run. Short polls keep
 * shouldInterceptRequest available for other local WebView resources. */
final class Terminal {
    private volatile ArrayBlockingQueue<String> input=new ArrayBlockingQueue<>(8);
    private volatile String session="";
    void begin(String id) {
        input=new ArrayBlockingQueue<>(8);
        session=id.matches("[a-f0-9]{24}")?id:"";
    }
    void close(){session="";input.clear();}
    void line(String id,String line,boolean eof){
        if(session.isEmpty()||!session.equals(id)||line.length()>16384)return;
        input.offer(eof?"end":"line"+line);
    }
    WebResourceResponse read(String id) {
        String value="end";
        ArrayBlockingQueue<String> queue=input;
        if(!id.isEmpty()&&session.equals(id)){
            try{
                String entry=queue.poll(220,TimeUnit.MILLISECONDS);
                value=!session.equals(id)?"end":entry==null?"wait":entry;
            }catch(InterruptedException ex){Thread.currentThread().interrupt();}
        }
        byte[] bytes=value.getBytes(StandardCharsets.UTF_8);
        return new WebResourceResponse("text/plain","UTF-8",200,"OK",
            Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(bytes));
    }
}
