package harbor;

import java.io.*;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import org.mp4parser.Container;
import org.mp4parser.muxer.*;
import org.mp4parser.muxer.builder.DefaultMp4Builder;
import org.mp4parser.muxer.container.mp4.MovieCreator;

public final class DesktopMux implements Harbor.Mux {
    private static Track find(Movie movie,String type) throws IOException {
        for (Track t:movie.getTracks()) if (type.equals(t.getHandler()) && !t.getSamples().isEmpty()) return t;
        throw new IOException("Missing "+type+" track");
    }
    private static void close(Movie movie) {
        if (movie!=null) for (Track t:movie.getTracks()) try {t.close();} catch (IOException ignored) {}
    }
    @Override public void combine(File picture,File sound,File out,Harbor.Control token) throws Exception {
        Movie video=null,audio=null;
        try (RandomAccessFile v=new RandomAccessFile(picture,"r");
             RandomAccessFile a=new RandomAccessFile(sound,"r");
             FileInputStream pv=new FileInputStream(picture); FileInputStream pa=new FileInputStream(sound)) {
            video=MovieCreator.build(pv.getChannel(),new FileRandomAccessSourceImpl(v),picture.getName());
            token.check();
            audio=MovieCreator.build(pa.getChannel(),new FileRandomAccessSourceImpl(a),sound.getName());
            Movie result=new Movie();
            result.addTrack(find(video,"vide")); result.addTrack(find(audio,"soun"));
            token.check();
            Container combined=new DefaultMp4Builder().build(result);
            try (FileOutputStream os=new FileOutputStream(out); FileChannel channel=os.getChannel()) {
                combined.writeContainer(new WritableByteChannel() {
                    public int write(ByteBuffer src) throws IOException {
                        token.check(); int total=0;
                        while (src.hasRemaining()) total+=channel.write(src);
                        return total;
                    }
                    public boolean isOpen() { return channel.isOpen(); }
                    public void close() {}
                });
            }
        } finally { close(video); close(audio); }
    }
}
