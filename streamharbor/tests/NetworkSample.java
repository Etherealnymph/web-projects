package harbor;
import java.io.File;
import static harbor.Harbor.*;
/** Optional external smoke test. It reads only the published MDN flower demo. */
public final class NetworkSample {
    public static void main(String[] args) throws Exception {
        final String page="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video";
        final String sample="https://developer.mozilla.org/shared-assets/videos/flower.mp4";
        Control token=new Control();
        Video item;
        Format option=null;
        try {
            item=resolve(page,token);
            System.out.println("MDN HTML choices "+item.options);
            for (Format f:item.options) if (f.parts.get(0).equals(sample)) option=f;
        } catch (Problem p) {
            System.out.println("MDN page: "+p.getMessage());
            item=null;
        }
        if (option==null) {
            item=resolve(sample,token);
            option=item.options.get(0);
            System.out.println("Direct demo "+option);
        }
        File dest=new File(".work/fixtures/flower-test.mp4");
        download(item,option,dest,new DesktopMux(),token,(phase,pct,bytes)->{});
        System.out.println("Downloaded "+dest.length()+" bytes");
    }
}
