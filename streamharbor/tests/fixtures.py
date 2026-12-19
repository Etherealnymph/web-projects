"""Create original synthetic media and serve it only on loopback."""
from pathlib import Path
import subprocess,os,sys,shutil
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial

root=Path(__file__).resolve().parents[1]
work=root/'.work'
media=work/'fixtures'
media.mkdir(parents=True,exist_ok=True)
os.environ['TMP']=os.environ['TEMP']=str(work)
def ffmpeg(*args):
    exe=next((work/'media').rglob('ffmpeg*.exe'),None) or shutil.which('ffmpeg')
    if not exe: raise RuntimeError('FFmpeg is needed to generate test media')
    return subprocess.run([str(exe),'-nostdin','-hide_banner','-loglevel','error','-y',*args],cwd=media,check=True)

def generate():
    ffmpeg('-f','lavfi','-i','testsrc2=size=640x360:rate=24:duration=4','-f','lavfi','-i',
           'sine=frequency=520:duration=4','-c:v','libx264','-threads','2','-g','24','-preset','fast',
           '-pix_fmt','yuv420p','-c:a','aac','-movflags','faststart','clip.mp4')
    for t,sel in [('picture','0:v'),('sound','0:a')]:
        ffmpeg('-i','clip.mp4','-map',sel,'-c','copy','-movflags','frag_keyframe+empty_moov+default_base_moof+dash',
               '-f','mp4',t+'.m4s')
    for ext in ['mpegts','fmp4']:
        ffmpeg('-i','clip.mp4','-c','copy','-hls_time','1','-hls_playlist_type','vod','-hls_segment_type',ext,ext+'.m3u8')
    (media/'index.html').write_text('<meta charset="utf-8"><title>城市 · 色彩测试</title><video><source src="clip.mp4" type="video/mp4"></video>',encoding='utf8')
    (media/'list.html').write_text('<title>电影片段</title><script type="application/ld+json">{"@type":"VideoObject","contentUrl":"clip.mp4"}</script><video src="master.m3u8"></video>',encoding='utf8')
    (media/'master.m3u8').write_text('#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=900000,RESOLUTION=640x360\nmpegts.m3u8\n')
    (media/'protected.m3u8').write_text('#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="unused"\nsegment.ts\n#EXT-X-ENDLIST\n')
    (media/'live.m3u8').write_text('#EXTM3U\n#EXTINF:10,\nmpegts0.ts\n')
    (media/'garbage.mp4').write_text('<html>this is not a video</html>')

def server(port=18742):
    return ThreadingHTTPServer(('127.0.0.1',port),partial(SimpleHTTPRequestHandler,directory=str(media)))
if __name__=='__main__':
    generate()
    if '--serve' in sys.argv: server().serve_forever()
