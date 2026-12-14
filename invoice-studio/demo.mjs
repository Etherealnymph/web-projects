// Small, marked examples exercise the same PDF reader as user files.
const hex = s => '<' + [...s].map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('') + '>'
function example(title,price,n) {
  const draw = (x,y,size,s)=>'BT /F1 '+size+' Tf '+x+' '+y+' Td '+hex(s)+' Tj ET\n'
  const text = draw(42,325,20,'票匣演示数据 · 非真实发票') +
    draw(42,275,13,'示例编号 '+n) + draw(42,226,13,'项目名称') + draw(185,226,13,'规格型号') +
    draw(42,189,14,'*示例*'+title) + draw(42,118,15,'价税合计（小写）￥'+price) +
    draw(42,45,11,'仅供功能测试，不可报销')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 400] /Resources << /Font << /F1 4 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /UniGB-UCS2-H /DescendantFonts [5 0 R] >>',
    '<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light /FontDescriptor 7 0 R /CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 4 >> >>',
    '<< /Length '+text.length+' >>\nstream\n'+text+'endstream',
    '<< /Type /FontDescriptor /FontName /STSong-Light /Flags 4 /FontBBox [0 -200 1000 900] /ItalicAngle 0 /Ascent 880 /Descent -120 /CapHeight 700 /StemV 80 >>'
  ]
  let body='%PDF-1.4\n', table='xref\n0 8\n0000000000 65535 f \n'
  objects.forEach((obj,i)=>{
    table+=String(body.length).padStart(10,'0')+' 00000 n \n'
    body+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'
  })
  body+=table+'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n'+body.length+'\n%%EOF\n'
  return new File([body],'示例_'+String(n).padStart(2,'0')+'.pdf',{type:'application/pdf'})
}
export function examples() {
  return [['电源模块','12.50'],['打印耗材','40.00'],['温度传感器','20.00'],['连接线','7.50'],
    ['电容','5.00'],['电容','5.00'],['实验板','30.00']].map(([title,price],i)=>example(title,price,i+1))
}
