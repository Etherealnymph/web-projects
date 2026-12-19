from runtime import java_test
from fixtures import *
import threading
source=server(0)
threading.Thread(target=source.serve_forever,daemon=True).start()
try:
    java_test("Verify",f"http://127.0.0.1:{source.server_port}/")
    for path in ('download.mp4','combined.ts','combined.mp4','muxed.mp4'):
        ffmpeg('-xerror','-i',path,'-map','0:v:0','-map','0:a:0','-f','null','-')
        print(path,'decoded video and audio')
finally:
    source.shutdown()

