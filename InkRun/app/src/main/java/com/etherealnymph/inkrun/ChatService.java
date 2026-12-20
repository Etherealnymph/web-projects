package com.etherealnymph.inkrun;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.IOException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

/** Used only by the editor after the user selects a destination and presses Send.
 * Running code has no Android bridge or network route to this service. */
final class ChatService {
    final int id;
    ChatService(int id){this.id=id;}
    private volatile HttpsURLConnection request;
    private volatile boolean stopped;
    void cancel(){
        stopped=true;
        HttpsURLConnection c=request;
        if(c!=null)c.disconnect();
    }
    String ask(JSONObject options)throws Exception {
        URL url=new URL(options.getString("url"));
        if(!url.getProtocol().equals("https")||url.getUserInfo()!=null||url.getHost().isEmpty()||url.getRef()!=null)
            throw new IOException("请使用完整的 HTTPS 接口地址。");
        String key=options.optString("key").trim();
        if(key.contains("\r")||key.contains("\n"))throw new IOException("密钥格式错误。");
        String model=options.getString("model").trim();
        if(model.isEmpty())throw new IOException("请填写模型名称。");
        JSONArray messages=options.getJSONArray("messages");
        JSONObject payload=new JSONObject().put("model",model).put("messages",messages).put("stream",false);
        byte[] data=payload.toString().getBytes(StandardCharsets.UTF_8);
        if(data.length>640*1024)throw new IOException("对话过长，请清空上下文或缩短代码。");
        HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
        try{
            request=c;
            if(stopped)throw new IOException("已取消。");
            c.setConnectTimeout(18000);c.setReadTimeout(100000);c.setUseCaches(false);
            c.setRequestProperty("Cache-Control","no-store");
            c.setDoOutput(true);c.setInstanceFollowRedirects(false);
            c.setRequestMethod("POST");c.setRequestProperty("Content-Type","application/json; charset=UTF-8");
            if(!key.isEmpty())c.setRequestProperty("Authorization","Bearer "+key);
            c.setFixedLengthStreamingMode(data.length);
            try(OutputStream os=c.getOutputStream()){os.write(data);}
            int status=c.getResponseCode();
            if(status<200||status>299)throw new IOException("服务返回 HTTP "+status+"，请检查地址和鉴权。");
            ByteArrayOutputStream buffer=new ByteArrayOutputStream();
            try(InputStream is=c.getInputStream()){
                byte[] b=new byte[8192];int n;
                while((n=is.read(b))!=-1){
                    if(stopped)throw new IOException("已取消。");
                    if(buffer.size()+n>1048576)throw new IOException("答复过长，请缩小任务。");
                    buffer.write(b,0,n);
                }
            }
            JSONObject obj=new JSONObject(buffer.toString("UTF-8"));
            String result=obj.getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content");
            if(result.trim().isEmpty())throw new IOException("服务没有返回有效内容。");
            return result;
        }finally{request=null;c.disconnect();}
    }
}
