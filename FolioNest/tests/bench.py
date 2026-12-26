from stage import *
w=qa
with browser() as (b,url):
    p=page(b)
    p.set_default_timeout(40000)
    p.goto(url+'FolioNest/build/bench.html')
    p.wait_for_function("!!window.loadFixture")
    for name in ['notes.docx','class.pptx','walk.epub','poems.md','sort-2.txt','sort-10.txt','science.pdf','scan.pdf','spectrum.doc','leaf.ppt','large.txt','sort-2.txt','corrupt.docx']:
        try:
            meta=p.evaluate('name=>loadFixture(name)',name);print(meta,flush=True)
            assert name!='corrupt.docx'
        except Exception as e:
            print('Rejected',name,str(e)[:310],flush=True)
            assert name=='corrupt.docx'
    for q in ['蓝铜矿的晶体','我记得有本书讲的是浅滩的雾号和信天翁','针孔成像','treasure','松针与松塔','积雨云','离港','木屋']:
        print(q,p.evaluate('q=>timeSearch(q,9)',q),flush=True)
    print('PDF text',p.evaluate('''async()=>{const b=(await all('books')).find(b=>b.name==='science.pdf');return (await readPage(b.id,3)).text;}'''))
    print('Scan comparison',p.evaluate("compareSearch('蓝铜矿的晶体',9)"))
    print('Books and notes on startup',p.evaluate('timeShelf(2000)'))
    assert not p.errors,p.errors
