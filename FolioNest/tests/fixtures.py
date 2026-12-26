"""Generate disposable, original documents. Never open files from a user's library."""
from pathlib import Path
import zipfile,sys
import pymupdf as pdf
from docx import Document
from pptx import Presentation
from pptx.util import Inches,Pt
from PIL import Image,ImageDraw
out=Path(__file__).resolve().parents[1]/'build'/'fixtures';out.mkdir(parents=True,exist_ok=True)
pic=Image.new('RGB',(640,387),'#f0c981')
d=ImageDraw.Draw(pic); d.ellipse((210,29,413,232),fill='#fff1d4')
for i,col in enumerate(['#bc6455','#34797a','#203f50']):d.polygon([(0,170+i*44),(136,110+i*54),(204,176+i*38),(438,116+i*56),(552,180+i*34),(640,131+i*47),(640,387),(0,387)],fill=col)
pic.save(out/'mountains.png')
book=Document();book.core_properties.title='Hello mountains';book.core_properties.author='FolioNest'
book.add_heading('风的笔记',1)
p=book.add_paragraph('这是一个双重循环，');p.add_run('松针与松塔').bold=True
book.add_picture(str(out/'mountains.png'),width=Inches(3.4))
row=book.add_table(2,2)
for i,name in enumerate(['方向','公里','西北','14']):row.rows[i//2].cells[i%2].text=name
book.add_heading('测距',1);book.add_paragraph('我们使用回声测距的方法定位岩石和峡谷。')
book.save(out/'notes.docx')
slides=Presentation();slides.core_properties.title='山间讲义';slides.core_properties.author='FolioNest'
for i,t in enumerate(['山间讲义','薄暮的松林','云层之上']):
    slide=slides.slides.add_slide(slides.slide_layouts[6])
    title=slide.shapes.add_textbox(Inches(.65), Inches(.54), Inches(9), Inches(1.1))
    p=title.text_frame.paragraphs[0];p.text=t;p.font.size=Pt(38);p.font.bold=True
    body=slide.shapes.add_textbox(Inches(.65), Inches(2), Inches(4.2), Inches(4))
    p=body.text_frame.paragraphs[0];p.text='山谷的风向与温度互相影响。' if i<2 else '积雨云，层积云和高积云。';p.font.size=Pt(20)
    slide.shapes.add_picture(str(out/'mountains.png'),Inches(5), Inches(2), width=Inches(4.2))
    slide.notes_slide.notes_text_frame.text='讲义备注 '+str(i+1)
slides.save(out/'class.pptx')
for scanned in (False,True):
    doc=pdf.open()
    doc.set_metadata({'title':'Study on winds' if not scanned else 'Mountain image','author':'FolioNest'})
    for i in range(1,2 if scanned else 7):
        p=doc.new_page(width=557,height=762);p.insert_image(pdf.Rect(45,170,511,480),filename=str(out/'mountains.png'))
        if not scanned:
            p.insert_text((50,83),'Rivers and forests    /   '+str(i),fontsize=24)
            p.insert_text((50,120),'Night falls over the fields.' if i!=4 else 'The treasure sits on the fourth page, by a wild red oak.',fontsize=14)
            p.insert_text((50,542),'白鹭飞过山谷，风吹向东南。' if i!=4 else '林里的秘密是针孔成像，树冠会把光线投在水面。',fontname='china-s',fontsize=17)
    if not scanned:doc.set_toc([[1,'Prologue',1],[1,'A secret',4]])
    doc.save(out/('scan.pdf' if scanned else 'science.pdf'));doc.close()
with zipfile.ZipFile(out/'walk.epub','w') as z:
    z.writestr('mimetype','application/epub+zip')
    z.writestr('META-INF/container.xml','<container><rootfiles><rootfile full-path="OEBPS/book.opf"/></rootfiles></container>')
    z.writestr('OEBPS/book.opf','''<package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>沿海漫步</dc:title><dc:creator>路遥遥</dc:creator></metadata><manifest><item id="a" href="texts/a.xhtml"/><item id="b" href="texts/b.xhtml"/><item id="cover" href="mountain.png" properties="cover-image"/></manifest><spine><itemref idref="a"/><itemref idref="b"/></spine></package>''')
    z.writestr('OEBPS/texts/a.xhtml','<html xmlns="http://www.w3.org/1999/xhtml"><body><h1>第一章 石头海岸</h1><p>我们在<span>贝壳滩</span>寻找海胆。</p><img src="../mountain.png"/><script>window.owned=true</script></body></html>')
    z.writestr('OEBPS/texts/b.xhtml','<html xmlns="http://www.w3.org/1999/xhtml"><body><h1>第二章 灯塔</h1><p>雾号吹过浅滩。两个孩子给渡海的信天翁取名为八月。</p></body></html>')
    z.write(out/'mountains.png','OEBPS/mountain.png')
a='第一章 漫游\n天和水在远处慢慢相遇。\n\n第二章 消息\n有一艘渔船离港已经十二天了。'
(out/'sort-2.txt').write_text(a,encoding='gb18030')
(out/'sort-10.txt').write_text(a+'\n\n约定带回海星。',encoding='utf-16')
(out/'poems.md').write_text('# 大地\n\n**满是蝴蝶的山谷**里，有一处低矮的木屋。\n\n# 风向\n\n> 搜索与天空\n\n<script>window.owned = true</script>',encoding='utf-8')
(out/'corrupt.docx').write_bytes(b'not a valid package')
(out/'large.txt').write_text(''.join('第%d章 松与海\n%s\n'%(i,('\n'.join('山风在晨雾中越过沙丘，沿途的鸟儿在小河边歌唱。这里是第%d片林地的第%d站，记录连续观测。'%(i,j) for j in range(58)))+('\n蓝铜矿的晶体生长在方解石上。' if i==780 else '')) for i in range(1,1001)),encoding='utf-8')
print('Prepared',len(list(out.iterdir())),'documents in',out)

# Two image-only pages and one page with a text layer. No external images.
scan=pdf.open()
for i,topic in enumerate(('Night Garden','Silent Harbor','Glass Field')):
    sheet=pdf.open()
    pg=sheet.new_page(width=520,height=400)
    pg.insert_text((42,92),'图书馆开放时间',fontname='china-s',fontsize=30)
    pg.insert_text((42,157),topic,fontsize=30)
    pg.insert_text((42,222),'READING 2026  '+str(381+i),fontsize=24)
    pg.insert_text((42,285),'Monday to Friday',fontsize=24)
    if i==1:scan.insert_pdf(sheet)
    else:
        leaf=scan.new_page(width=520,height=400)
        leaf.insert_image(leaf.rect,pixmap=pg.get_pixmap(matrix=pdf.Matrix(3,3),alpha=False))
    sheet.close()
scan.save(out/'scan-library.pdf',deflate=True)
scan.close()
