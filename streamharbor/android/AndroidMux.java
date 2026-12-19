package harbor;

import android.media.*;
import java.io.*;
import java.nio.ByteBuffer;

final class AndroidMux implements Harbor.Mux {
    private static MediaFormat firstTrack(MediaExtractor reader,File file,String prefix) throws IOException {
        reader.setDataSource(file.getAbsolutePath());
        for (int i=0;i<reader.getTrackCount();i++) {
            MediaFormat f=reader.getTrackFormat(i);
            String type=f.getString(MediaFormat.KEY_MIME);
            if (type!=null && type.startsWith(prefix)) {
                reader.selectTrack(i);
                return f;
            }
        }
        throw new IOException("Missing "+prefix+" track");
    }
    public void combine(File picture,File sound,File out,Harbor.Control token) throws Exception {
        MediaExtractor v=new MediaExtractor(), a=new MediaExtractor();
        MediaMuxer mux=null;
        try {
            MediaFormat vf=firstTrack(v,picture,"video/");
            MediaFormat af=firstTrack(a,sound,"audio/");
            mux=new MediaMuxer(out.getAbsolutePath(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            int vi=mux.addTrack(vf),ai=mux.addTrack(af);
            mux.start();
            MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
            ByteBuffer buffer=ByteBuffer.allocateDirect(2*1024*1024);
            boolean hasVideo=false,hasAudio=false;
            while (v.getSampleTrackIndex()>=0 || a.getSampleTrackIndex()>=0) {
                token.check();
                boolean pickVideo=a.getSampleTrackIndex()<0 || (v.getSampleTrackIndex()>=0 && v.getSampleTime()<=a.getSampleTime());
                MediaExtractor in=pickVideo?v:a;
                long size=in.getSampleSize();
                if (size<0 || size>64L*1024*1024 || (in.getSampleFlags()&MediaExtractor.SAMPLE_FLAG_ENCRYPTED)!=0)
                    throw new IOException("Invalid or protected sample");
                if (size>buffer.capacity()) buffer=ByteBuffer.allocateDirect((int)size);
                buffer.clear();
                int n=in.readSampleData(buffer,0);
                if (n<0) throw new EOFException();
                int flags=(in.getSampleFlags() & MediaExtractor.SAMPLE_FLAG_SYNC)!=0?MediaCodec.BUFFER_FLAG_KEY_FRAME:0;
                info.set(0,n,Math.max(0,in.getSampleTime()),flags);
                mux.writeSampleData(pickVideo?vi:ai,buffer,info);
                if (pickVideo) hasVideo=true; else hasAudio=true;
                in.advance();
            }
            mux.stop();
            if (!hasVideo || !hasAudio) throw new IOException("Incomplete tracks");
        } finally {
            v.release();a.release();
            if (mux!=null) mux.release();
        }
    }
}
