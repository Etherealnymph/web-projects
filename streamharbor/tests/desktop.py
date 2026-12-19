from runtime import java_test
from fixtures import *
import threading
s=server(0)
threading.Thread(target=s.serve_forever,daemon=True).start()
try:
    java_test("TestDesktop",f"http://127.0.0.1:{s.server_port}/")
    downloads=list((work/'desktop-test'/'测试下载目录').glob('*.mp4'))
    assert len(downloads)>=2
    assert all(file.read_bytes()==(media/'clip.mp4').read_bytes() for file in downloads)
    assert not list((work/'desktop-test'/'测试下载目录').glob('*.part'))
finally:
    s.shutdown()
