package harbor;

import android.app.*;
import android.os.*;
import android.media.*;
import java.io.*;
import static harbor.Harbor.*;

/** Separate instrumentation APK. Nothing from tests/ is linked into the release. */
public final class DeviceTest extends Instrumentation {
    private String base;
    public void onCreate(Bundle args) {
        super.onCreate(args);
        base=args.getString("base","http://127.0.0.1:18742/");
        start();
    }
    private void inspect(File f) throws Exception {
        MediaExtractor in=new MediaExtractor();
        try {
            in.setDataSource(f.getAbsolutePath());
            boolean hasVideo=false,hasAudio=false;
            for (int i=0;i<in.getTrackCount();i++) {
                String mime=in.getTrackFormat(i).getString(MediaFormat.KEY_MIME);
                in.selectTrack(i);
                if (mime.startsWith("video/")) hasVideo=true;
                if (mime.startsWith("audio/")) hasAudio=true;
            }
            if (!hasVideo || !hasAudio) throw new IOException("Missing media track");
            if (in.getSampleSize()<=0) throw new IOException("Empty media");
        } finally { in.release(); }
    }
    public void onStart() {
        Bundle outcome=new Bundle();
        try {
            Control ctrl=new Control();
            File tmp=getTargetContext().getExternalFilesDir(null);
            String page="<script>window.__INITIAL_STATE__={"+ 
              "\"videoData\":{\"title\":\"合成片段\",\"pages\":[{\"part\":\"一\",\"cid\":1},{\"part\":\"二\",\"cid\":2}]}};</script>"+
              "<script>window.__playinfo__={\"data\":{\"dash\":{\"audio\":[{\"base_url\":\""+base+"sound.m4s\",\"codecs\":\"mp4a.40.2\"}],"+
              "\"video\":[{\"id\":32,\"width\":640,\"height\":360,\"codecs\":\"avc1.4d001e\",\"baseUrl\":\""+base+"picture.m4s\"}]}}}</script>";
            Video v=Resolver.bilibili(base+"video/BV1xx411c7mD/?p=2","title",page,ctrl);
            if (!v.title.startsWith("P2") || v.options.get(0).audio==null) throw new IOException("Incorrect playback metadata");
            File file=new File(tmp,"android-dash.mp4");
            download(v,v.options.get(0),file,new AndroidMux(),ctrl,(phase,progress,size)->{});
            inspect(file);
            outcome.putLong("dash_bytes",file.length());
            for (String src:new String[]{"master.m3u8","fmp4.m3u8"}) {
                Video playlist=resolve(base+src,ctrl);
                Format fmt=playlist.options.get(0);
                File output=new File(tmp,"android-hls."+fmt.extension);
                download(playlist,fmt,output,new AndroidMux(),ctrl,(p,n,b)->{});
                inspect(output);
                outcome.putLong("hls_"+fmt.extension,output.length());
            }
            outcome.putString("result","ok");
            finish(Activity.RESULT_OK,outcome);
        } catch (Throwable err) {
            outcome.putString("result",android.util.Log.getStackTraceString(err));
            finish(Activity.RESULT_CANCELED,outcome);
        }
    }
}
