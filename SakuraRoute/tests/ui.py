import runpy,sys,os,time
from pathlib import Path
base=Path(__file__).resolve().parents[1]
qa=base/'.work'/'ui'
qa.mkdir(parents=True,exist_ok=True)
os.environ['QT_QPA_PLATFORM']='windows'
appdefs=runpy.run_path(str(base/'windows'/'SakuraRoute.pyw'))
appdefs['sites'].STATE=qa
app=appdefs['QApplication']([])
Main=appdefs['Window']
Main.reload=lambda *args:None
Main.synchronize=lambda *args:None
theme=appdefs['Appearance'](app)
theme.prefs.update(theme=1,font=1)
theme.apply()
main=Main(theme)
main.setAttribute(appdefs['Qt'].WidgetAttribute.WA_DontShowOnScreen,True)
main.show()
main.poll.stop()
app.processEvents()
main.grab().save(str(qa/'night.png'))
diag=appdefs['GeoDialog'](main)
main.geo=diag
diag.address.editor.setText("https://example.com/my?secret")
diag.setAttribute(appdefs['Qt'].WidgetAttribute.WA_DontShowOnScreen,True)
diag.show()
diag.go.click()
def wait():
    end=time.time()+32
    while diag.busy:
        assert time.time()<end
        app.processEvents()
        time.sleep(.02)
    app.processEvents()
wait()
diag.grab().save(str(qa/'result.png'))
assert diag.record and diag.record['host']=='example.com' and diag.record['source'], diag.area.text()
first=diag.record['ip']
if len(diag.record['ips'])>1:
    diag.more.click();wait()
    assert diag.record['ip']!=first
theme.prefs.update(theme=0,font=2)
theme.apply()
main.resize(810,566)
app.processEvents()
diag.grab().save(str(qa/'light.png'))
diag.use.click()
app.processEvents()
assert main.url.editor.text()=='example.com'
main.grab().save(str(qa/'tiny.png'))
assert main.url.editor.width()>=128 and main.test_ip.width()>=55
fit=appdefs["fitted"]
for l,t,w,h in [(-1920,-30,1920,1020),(0,-900,1280,860),(0,0,640,470)]:
    for center in ((l,t),(l+w,t),(l+w,t+h),(l,t+h)):
        x,y,a,b=fit((l,t,w,h),center,(698,536),(16,40))
        assert x>=l+12 and x+a+16<=l+w-12 and y>=t+12 and y+b+40<=t+h-12
for owner_pos in ((0,0),(1280,700)):
    main.move(*owner_pos)
    settings=appdefs["Settings"](main)
    settings.setAttribute(appdefs["Qt"].WidgetAttribute.WA_DontShowOnScreen,True)
    assert "版本号  1.0.2" in settings.release_info.text()
    assert "2026-12-26" in settings.release_info.text()
    settings.show()
    app.processEvents()
    settings.preview('font',2)
    from unittest.mock import patch
    with patch.object(appdefs['suite_update'],"open_updates") as check:
        settings.check_updates.click()
        check.assert_called_once_with("SakuraRoute", "1.0.2")
    assert settings.check_updates.isVisible()
    assert not settings.check_updates.geometry().intersects(settings.release_info.geometry())
    settings.grab().save(str(qa/'settings.png'))
    print('settings',settings.frameGeometry().getRect(),settings.scroller.verticalScrollBar().maximum())
    assert main.screen().availableGeometry().contains(settings.frameGeometry())
    settings.reject()
print('UI ok',main.width(),main.url.editor.width(),diag.record['source'])
main.close()
