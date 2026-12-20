package io.orbitpix.studio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.Image;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.MediaFormat;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.ByteBuffer;

/**
 * AVC fallback for Android WebViews without an H.264 VideoEncoder. Receives
 * only frames painted by the bundled document. No files or network access.
 * Audio and container timestamps are kept in the shared renderer.
 */
final class FrameEncoder {
    private MediaCodec encoder;
    private int width, height;
    private int[] pixels;
    private byte[] yPlane, uPlane, vPlane, header;
    private boolean first;
    private final MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
    private static final String AVC = MediaFormat.MIMETYPE_VIDEO_AVC;
    private static final int FLEX = MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible;

    synchronized boolean start(int w,int h,int fps,int bitrate) {
        close();
        if (w<64 || h<64 || w>4096 || h>4096 || w*h>9437184 || ((w|h)&1)!=0 ||
                fps<1 || fps>60 || bitrate<64000 || bitrate>80000000) return false;
        width=w; height=h;
        for (MediaCodecInfo ci : new MediaCodecList(MediaCodecList.REGULAR_CODECS).getCodecInfos()) {
            if (!ci.isEncoder()) continue;
            try {
                MediaCodecInfo.CodecCapabilities caps = ci.getCapabilitiesForType(AVC);
                boolean flexible = false;
                for (int fmt : caps.colorFormats) if (fmt==FLEX) flexible=true;
                if (!flexible || !caps.getVideoCapabilities().isSizeSupported(w,h)) continue;
                MediaFormat fmt = MediaFormat.createVideoFormat(AVC,w,h);
                fmt.setInteger(MediaFormat.KEY_COLOR_FORMAT,FLEX);
                fmt.setInteger(MediaFormat.KEY_BIT_RATE,bitrate);
                fmt.setInteger(MediaFormat.KEY_FRAME_RATE,fps);
                fmt.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL,2);
                fmt.setInteger(MediaFormat.KEY_PROFILE,MediaCodecInfo.CodecProfileLevel.AVCProfileBaseline);
                encoder=MediaCodec.createByCodecName(ci.getName());
                encoder.configure(fmt,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);
                encoder.start();
                pixels=new int[w*h]; yPlane=new byte[w*h]; uPlane=new byte[w*h/4]; vPlane=new byte[w*h/4];
                first=true;
                return true;
            } catch (Exception e) { close(); }
        }
        return false;
    }
    private void fill(Image.Plane plane,byte[] data,int w,int h) {
        ByteBuffer buf=plane.getBuffer();
        int row=plane.getRowStride(),stride=plane.getPixelStride(),base=buf.position();
        for (int y=0;y<h;y++) {
            int offset=base+y*row;
            if (stride==1) { buf.position(offset); buf.put(data,y*w,w); }
            else for (int x=0;x<w;x++) buf.put(offset+x*stride,data[y*w+x]);
        }
    }
    private void convert(String jpeg,int index) {
        if (jpeg.length()>24*1024*1024) throw new IllegalArgumentException();
        byte[] bytes=Base64.decode(jpeg,Base64.NO_WRAP);
        BitmapFactory.Options o=new BitmapFactory.Options();
        o.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);
        if (o.outWidth!=width || o.outHeight!=height) throw new IllegalArgumentException();
        o.inJustDecodeBounds=false;
        Bitmap bitmap=BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);
        if (bitmap==null) throw new IllegalArgumentException();
        bitmap.getPixels(pixels,0,width,0,0,width,height);
        bitmap.recycle();
        int uv=0;
        for (int y=0;y<height;y++) {
            for (int x=0;x<width;x++) {
                int i=y*width+x,color=pixels[i];
                int r=(color>>16)&255,g=(color>>8)&255,b=color&255;
                yPlane[i]=(byte)(((66*r+129*g+25*b+128)>>8)+16);
                if (((x|y)&1)==0) {
                    uPlane[uv]=(byte)(((-38*r-74*g+112*b+128)>>8)+128);
                    vPlane[uv++]=(byte)(((112*r-94*g-18*b+128)>>8)+128);
                }
            }
        }
        Image image=encoder.getInputImage(index);
        if (image==null) throw new IllegalStateException();
        Image.Plane[] planes=image.getPlanes();
        fill(planes[0],yPlane,width,height);
        fill(planes[1],uPlane,width/2,height/2);
        fill(planes[2],vPlane,width/2,height/2);
    }
    private static byte[] copy(ByteBuffer buf) {
        byte[] bytes=new byte[buf.remaining()]; buf.get(bytes); return bytes;
    }
    private static byte[] concat(byte[] a,byte[] b) {
        byte[] data=new byte[a.length+b.length];
        System.arraycopy(a,0,data,0,a.length);
        System.arraycopy(b,0,data,a.length,b.length);
        return data;
    }
    private boolean drain(JSONArray out,boolean flush) throws Exception {
        for(int i=0;i<128;i++){
            int index=encoder.dequeueOutputBuffer(info,flush?40000:0);
            if(index==MediaCodec.INFO_TRY_AGAIN_LATER){
                if(!flush)return false;
                continue;
            }
            if(index==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){
                MediaFormat format=encoder.getOutputFormat();
                ByteBuffer sps=format.getByteBuffer("csd-0"),pps=format.getByteBuffer("csd-1");
                if(sps!=null&&pps!=null)header=concat(copy(sps),copy(pps));
                continue;
            }
            if(index<0)continue;
            try {
                if(info.size>0){
                    ByteBuffer buf=encoder.getOutputBuffer(index);
                    buf.position(info.offset);buf.limit(info.offset+info.size);
                    byte[] bytes=copy(buf);
                    if((info.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)!=0)header=bytes;
                    else{
                        if(first&&header!=null)bytes=concat(header,bytes);
                        boolean key=(info.flags&MediaCodec.BUFFER_FLAG_KEY_FRAME)!=0;
                        out.put(new JSONObject().put("key",key).put("ts",info.presentationTimeUs)
                                .put("data",Base64.encodeToString(bytes,Base64.NO_WRAP)));
                        first=false;
                    }
                }
            } finally {encoder.releaseOutputBuffer(index,false);}
            if((info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)return true;
        }
        return false;
    }
    synchronized String frame(String jpeg,double timestamp) {
        if(encoder==null || jpeg==null || !(timestamp>=0 && timestamp<1e15))return "";
        boolean flush=jpeg.isEmpty();
        try {
            JSONArray out=new JSONArray();
            int index=-1;
            for(int i=0;i<125&&index<0;i++){
                drain(out,false);
                index=encoder.dequeueInputBuffer(20000);
            }
            if(index<0)throw new IllegalStateException();
            if(!flush)convert(jpeg,index);
            encoder.queueInputBuffer(index,0,flush?0:width*height*3/2,(long)timestamp,
                    flush?MediaCodec.BUFFER_FLAG_END_OF_STREAM:0);
            if(!drain(out,flush)&&flush)throw new IllegalStateException();
            return out.toString();
        }catch(Exception e){close();return "";}
    }
    synchronized void close(){
        if(encoder!=null){
            try{encoder.stop();}catch(RuntimeException ignored){}
            try{encoder.release();}catch(RuntimeException ignored){}
            encoder=null;
        }
        pixels=null;yPlane=uPlane=vPlane=header=null;
    }
}
